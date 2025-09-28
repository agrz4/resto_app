const express = require('express');
const { protect } = require('../middleware/auth');
const { restrictTo } = require('../middleware/role');
const {
    createProduct,
    getProducts,
    updateProduct,
    deleteProduct
} = require('../controllers/productController');
const router = express.Router();

// GET produk dapat diakses oleh Admin dan Kasir (untuk POS)
router.get('/', protect, restrictTo(['admin', 'kasir']), getProducts);

// Rute lainnya hanya Admin
router.use(protect, restrictTo(['admin']));

router.route('/')
    .post(createProduct); // CREATE

router.route('/:id')
    .put(updateProduct)   // UPDATE
    .delete(deleteProduct); // DELETE (Atau Soft Delete)

module.exports = router;