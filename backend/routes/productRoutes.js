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

// Semua rute produk diakses oleh Admin
router.use(protect, restrictTo(['admin']));

router.route('/')
    .get(getProducts)    // READ All
    .post(createProduct); // CREATE

router.route('/:id')
    .put(updateProduct)   // UPDATE
    .delete(deleteProduct); // DELETE (Atau Soft Delete)

module.exports = router;