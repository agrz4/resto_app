const db = require('../config/db');

// READ ALL Orders
exports.getOrders = async (req, res) => {
    try {
        const [orders] = await db.execute(
            `SELECT o.orderid AS order_id, o.orderdate AS order_date, o.status, cu.name AS customer_name,
                    (SELECT SUM(oi.subtotal) FROM OrderItem oi WHERE oi.orderid = o.orderid) AS total_amount
             FROM \`Order\` o
             LEFT JOIN Customer cu ON o.customerid = cu.customerid
             ORDER BY o.orderdate DESC`
        );
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error });
    }
};

// READ SINGLE Order Details
exports.getOrderDetails = async (req, res) => {
    const orderId = req.params.id;
    try {
        const [order] = await db.execute('SELECT * FROM \`Order\` WHERE orderid = ?', [orderId]);
        if (!order.length) return res.status(404).json({ message: 'Order not found' });

        const [items] = await db.execute(
            `SELECT oi.quantity, oi.price, p.name AS product_name, oi.subtotal
             FROM OrderItem oi
             JOIN Product p ON oi.productid = p.productid
             WHERE oi.orderid = ?`,
            [orderId]
        );

        const total_amount = items.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);

        res.status(200).json({ ...order[0], items, total_amount });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching order details', error });
    }
};

// CREATE Order (Menggunakan DB Transaction)
exports.createOrder = async (req, res) => {
    const { items, customer } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ message: 'Order must contain at least one item' });
    }

    let connection;
    try {
        connection = await db.getConnection();
        await connection.beginTransaction(); // *** Kritis: Mulai Transaksi ACID ***

        // 1. Handle Customer
        let customerId = null;
        if (customer && customer.name) {
            // Check if customer exists by email or phone
            let customerQuery = 'SELECT customerid FROM Customer WHERE ';
            let customerParams = [];
            if (customer.email) {
                customerQuery += 'email = ?';
                customerParams = [customer.email];
            } else if (customer.phone) {
                customerQuery += 'phone = ?';
                customerParams = [customer.phone];
            } else {
                // Insert new customer
                const [custResult] = await connection.execute(
                    'INSERT INTO Customer (name, phone, email) VALUES (?, ?, ?)',
                    [customer.name, customer.phone || null, customer.email || null]
                );
                customerId = custResult.insertId;
            }

            if (!customerId && customerParams.length > 0) {
                const [existing] = await connection.execute(customerQuery, customerParams);
                if (existing.length > 0) {
                    customerId = existing[0].customerid;
                } else {
                    // Insert new
                    const [custResult] = await connection.execute(
                        'INSERT INTO Customer (name, phone, email) VALUES (?, ?, ?)',
                        [customer.name, customer.phone || null, customer.email || null]
                    );
                    customerId = custResult.insertId;
                }
            }
        }

        // 2. Validasi Stok
        for (const item of items) {
            const [rows] = await connection.execute('SELECT s.quantity FROM Stock s WHERE s.productid = ?', [item.product_id]);
            const stock = rows[0];

            if (!stock || stock.quantity < item.quantity) {
                await connection.rollback();
                return res.status(400).json({ message: `Insufficient stock for product ID ${item.product_id}` });
            }
        }

        // 3. Buat Pesanan Utama (Order)
        const [orderResult] = await connection.execute(
            'INSERT INTO `Order` (orderdate, status, customerid) VALUES (NOW(), "pending", ?)',
            [customerId]
        );
        const orderId = orderResult.insertId;

        // 3. Masukkan Detail Pesanan (OrderItem) & Kurangi Stok
        for (const item of items) {
            // Ambil harga dari DB
            const [productRows] = await connection.execute('SELECT price FROM Product WHERE productid = ?', [item.product_id]);
            const itemPrice = productRows[0].price;

            // Insert OrderItem
            await connection.execute(
                'INSERT INTO OrderItem (orderid, productid, quantity, price) VALUES (?, ?, ?, ?)',
                [orderId, item.product_id, item.quantity, itemPrice]
            );

            // Kurangi Stok
            await connection.execute(
                'UPDATE Stock SET quantity = quantity - ? WHERE productid = ?',
                [item.quantity, item.product_id]
            );
        }

        await connection.commit(); // Commit semua perubahan
        res.status(201).json({ message: 'Order created successfully. Pending payment.', orderId });

    } catch (error) {
        if (connection) await connection.rollback(); // Rollback jika ada error
        res.status(500).json({ message: 'Server error during order creation', error });
    } finally {
        if (connection) connection.release();
    }
};

// PROCESS PAYMENT
exports.processPayment = async (req, res) => {
    const orderId = req.params.id;
    const { payment_method, amount_paid, non_cash_detail } = req.body;

    let connection;
    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // 1. Get order and total amount
        const [orderRows] = await connection.execute(
            'SELECT o.status, (SELECT SUM(oi.subtotal) FROM OrderItem oi WHERE oi.orderid = o.orderid) AS total_amount FROM `Order` o WHERE o.orderid = ?',
            [orderId]
        );
        const order = orderRows[0];

        if (!order) {
            await connection.rollback();
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.status !== 'pending') {
            await connection.rollback();
            return res.status(400).json({ message: `Order cannot be paid. Current status: ${order.status}` });
        }

        const totalAmount = parseFloat(order.total_amount);

        if (amount_paid < totalAmount) {
            await connection.rollback();
            return res.status(400).json({ message: 'Insufficient payment amount' });
        }

        const change = amount_paid - totalAmount;

        // 2. Insert payment
        await connection.execute(
            'INSERT INTO Payment (orderid, paymentmethod, amount, paymentdate, status) VALUES (?, ?, ?, NOW(), "completed")',
            [orderId, payment_method, amount_paid]
        );

        // 3. Update order status
        await connection.execute(
            'UPDATE `Order` SET status = "completed" WHERE orderid = ?',
            [orderId]
        );

        await connection.commit();

        res.status(200).json({
            message: 'Payment processed successfully',
            change: change.toFixed(2),
            total_amount: totalAmount.toFixed(2)
        });

    } catch (error) {
        if (connection) await connection.rollback();
        res.status(500).json({ message: 'Server error during payment processing', error });
    } finally {
        if (connection) connection.release();
    }
};

// CANCEL Order (Menggunakan DB Transaction)
exports.cancelOrder = async (req, res) => {
    const orderId = req.params.id;

    let connection;
    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // 1. Cek status order
        const [orderRows] = await connection.execute('SELECT status FROM `Order` WHERE orderid = ?', [orderId]);
        const order = orderRows[0];

        if (!order) {
            await connection.rollback();
            return res.status(404).json({ message: 'Order not found' });
        }
        if (order.status !== 'pending') {
            await connection.rollback();
            return res.status(400).json({ message: `Order cannot be cancelled. Current status: ${order.status}.` });
        }

        // 2. Ambil item-item pesanan untuk mengembalikan stok
        const [items] = await connection.execute('SELECT productid, quantity FROM OrderItem WHERE orderid = ?', [orderId]);

        // 3. Kembalikan Stok
        for (const item of items) {
            await connection.execute(
                'UPDATE Stock SET quantity = quantity + ? WHERE productid = ?',
                [item.quantity, item.productid]
            );
        }

        // 4. Update status order menjadi 'cancelled'
        await connection.execute(
            'UPDATE `Order` SET status = "cancelled" WHERE orderid = ?',
            [orderId]
        );

        await connection.commit();
        res.status(200).json({ message: 'Order successfully cancelled and stock restored.' });

    } catch (error) {
        if (connection) await connection.rollback();
        res.status(500).json({ message: 'Server error during order cancellation', error });
    } finally {
        if (connection) connection.release();
    }
};