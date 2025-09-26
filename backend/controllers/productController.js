const db = require('../config/db');

// READ ALL Products
exports.getProducts = async (req, res) => {
    try {
        const [products] = await db.execute(
            `SELECT p.*, c.name AS category_name
             FROM products p
             JOIN product_categories c ON p.category_id = c.category_id
             ORDER BY p.name`
        );
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products', error });
    }
};

// CREATE Product
exports.createProduct = async (req, res) => {
    const { name, category_id, price, stock, reorder_point, supplier_note } = req.body;
    try {
        const [result] = await db.execute(
            'INSERT INTO products (name, category_id, price, stock, reorder_point, supplier_note) VALUES (?, ?, ?, ?, ?, ?)',
            [name, category_id, price, stock || 0, price, reorder_point || 0, supplier_note || null]
        );
        res.status(201).json({ message: 'Product created successfully', productId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Error creating product', error });
    }
};

// UPDATE Product
exports.updateProduct = async (req, res) => {
    const productId = req.params.id;
    const { name, category_id, price, stock, reorder_point, supplier_note } = req.body;
    
    try {
        const [result] = await db.execute(
            `UPDATE products SET name=?, category_id=?, price=?, stock=?, reorder_point=?, supplier_note=? 
             WHERE product_id=?`,
            [name, category_id, price, stock, reorder_point, supplier_note, productId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }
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
        const [result] = await db.execute('DELETE FROM products WHERE product_id = ?', [productId]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        // Menangkap Foreign Key error jika produk terikat dengan order
        res.status(400).json({ message: 'Cannot delete product; it is referenced in existing data.' });
    }
};