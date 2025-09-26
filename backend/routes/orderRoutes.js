const express = require('express');
const { protect } = require('../middleware/auth');
const { restrictTo } = require('../middleware/role');
const { 
    getOrders, 
    createOrder, 
    cancelOrder, 
    getOrderDetails
} = require('../controllers/orderController');
const router = express.Router();

// Akses untuk Kasir dan Admin
router.use(protect, restrictTo(['admin', 'kasir']));

router.route('/')
    .get(getOrders)    // READ All Orders
    .post(createOrder); // CREATE New Order

router.route('/:id')
    .get(getOrderDetails); // READ Single Order

router.route('/:id/cancel')
    .put(cancelOrder); // UPDATE Status to Cancelled & Restore Stock

// Pembayaran (lanjutan, tapi disiapkan)
// router.route('/:id/pay').post(processPayment); 

module.exports = router;