const db = require('../config/db');

// READ ALL Orders
exports.getOrders = async (req, res) => {
    try {
        const [orders] = await db.execute(
            `SELECT o.order_id, o.order_date, o.total_amount, o.status, u.name AS kasir_name
             FROM orders o
             JOIN users u ON o.kasir_id = u.user_id
             ORDER BY o.order_date DESC`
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
        const [order] = await db.execute('SELECT * FROM orders WHERE order_id = ?', [orderId]);
        if (!order.length) return res.status(404).json({ message: 'Order not found' });

        const [items] = await db.execute(
            `SELECT oi.quantity, oi.price, p.name AS product_name 
             FROM order_items oi
             JOIN products p ON oi.product_id = p.product_id
             WHERE oi.order_id = ?`, 
            [orderId]
        );
        
        res.status(200).json({ ...order[0], items });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching order details', error });
    }
};

// CREATE Order (Menggunakan DB Transaction)
exports.createOrder = async (req, res) => {
    const { items } = req.body;
    const kasirId = req.user.user_id;

    if (!items || items.length === 0) {
        return res.status(400).json({ message: 'Order must contain at least one item' });
    }

    let connection;
    try {
        connection = await db.getConnection();
        await connection.beginTransaction(); // *** Kritis: Mulai Transaksi ACID ***

        let totalAmount = 0;

        // 1. Validasi Stok dan Hitung Total
        for (const item of items) {
            const [rows] = await connection.execute('SELECT price, stock FROM products WHERE product_id = ?', [item.product_id]);
            const product = rows[0];

            if (!product || product.stock < item.quantity) {
                await connection.rollback();
                return res.status(400).json({ message: `Insufficient stock for product ID ${item.product_id}` });
            }

            totalAmount += parseFloat(product.price) * item.quantity;
        }

        // 2. Buat Pesanan Utama (orders)
        const [orderResult] = await connection.execute(
            'INSERT INTO orders (kasir_id, total_amount, status) VALUES (?, ?, "pending")',
            [kasirId, totalAmount.toFixed(2)]
        );
        const orderId = orderResult.insertId;

        // 3. Masukkan Detail Pesanan (order_items) & Kurangi Stok
        for (const item of items) {
            // Ambil harga dari DB lagi untuk keamanan
            const [productRows] = await connection.execute('SELECT price FROM products WHERE product_id = ?', [item.product_id]);
            const itemPrice = productRows[0].price; 

            // Insert order_item
            await connection.execute(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderId, item.product_id, item.quantity, itemPrice]
            );

            // Kurangi Stok
            await connection.execute(
                'UPDATE products SET stock = stock - ? WHERE product_id = ?',
                [item.quantity, item.product_id]
            );
            // (Logging ke stock_movements diabaikan untuk fokus CRUD cepat)
        }

        await connection.commit(); // Commit semua perubahan
        res.status(201).json({ message: 'Order created successfully. Pending payment.', orderId, totalAmount: totalAmount.toFixed(2) });

    } catch (error) {
        if (connection) await connection.rollback(); // Rollback jika ada error
        res.status(500).json({ message: 'Server error during order creation', error });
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
        const [orderRows] = await connection.execute('SELECT status FROM orders WHERE order_id = ?', [orderId]);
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
        const [items] = await connection.execute('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [orderId]);

        // 3. Kembalikan Stok
        for (const item of items) {
            await connection.execute(
                'UPDATE products SET stock = stock + ? WHERE product_id = ?',
                [item.quantity, item.product_id]
            );
        }

        // 4. Update status order menjadi 'cancelled'
        await connection.execute(
            'UPDATE orders SET status = "cancelled" WHERE order_id = ?',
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