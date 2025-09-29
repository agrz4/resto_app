const db = require('../config/db');

// READ ALL Products
exports.getProducts = async (req, res) => {
    try {
        const [products] = await db.execute(
            `SELECT 
                p.productid AS product_id,
                p.name,
                p.price,
                p.categoryid AS category_id,
                c.categoryname AS category_name,
                s.quantity AS stock
             FROM Product p
             JOIN Category c ON p.categoryid = c.categoryid
             JOIN Stock s ON p.productid = s.productid
             ORDER BY p.name`
        );
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products', error });
    }
};

// CREATE Product
exports.createProduct = async (req, res) => {
    const { name, categoryid, price, stock } = req.body;
    try {
        const [result] = await db.execute(
            'INSERT INTO Product (name, price, categoryid) VALUES (?, ?, ?)',
            [name, price, categoryid]
        );
        const productId = result.insertId;
        await db.execute(
            'INSERT INTO Stock (productid, quantity) VALUES (?, ?)',
            [productId, stock || 0]
        );
        res.status(201).json({ message: 'Product created successfully', productId });
    } catch (error) {
        res.status(500).json({ message: 'Error creating product', error });
    }
};

// UPDATE Product
exports.updateProduct = async (req, res) => {
    const productId = req.params.id;
    const { name, categoryid, price, stock } = req.body;

    try {
        const [result] = await db.execute(
            `UPDATE Product SET name=?, price=?, categoryid=?
             WHERE productid=?`,
            [name, price, categoryid, productId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        await db.execute(
            'UPDATE Stock SET quantity=? WHERE productid=?',
            [stock, productId]
        );

        res.status(200).json({ message: 'Product updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating product', error });
    }
};

// DELETE Product
exports.deleteProduct = async (req, res) => {
    const productId = req.params.id;
    try {
        // PERINGATAN: Hapus fisik. Gunakan soft delete jika ada FK.
        const [result] = await db.execute('DELETE FROM Product WHERE productid = ?', [productId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        // Menangkap Foreign Key error jika produk terikat dengan order
        res.status(400).json({ message: 'Cannot delete product; it is referenced in existing data.' });
    }
};