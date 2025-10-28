const express = require('express');
const {
  placeOrder,
  placeOrderStripe,
  placeOrderMomo,
  allOrders,
  userOrders,
  updateStatus,
  verifyStripe,
  verifyMomo,
  getOrderItems,
  cancelOrder,
} = require('../controllers/order1Controller.js');

const adminAuth = require('../middlewares/adminAuth.js');
const authUser  = require('../middlewares/customerAuth.js');

const router = express.Router();

/* ========= PUBLIC (khách hàng) ========= */
// Đặt hàng
router.post('/place', authUser, placeOrder);
// Thanh toán
router.post('/stripe', authUser, placeOrderStripe);
router.post('/momo',   authUser, placeOrderMomo);
// Xác minh thanh toán
router.post('/verifyStripe', authUser, verifyStripe);
router.post('/verifyMomo',   authUser, verifyMomo);
// Hủy đơn
router.post('/cancel-order', authUser, cancelOrder);

// Xem đơn của chính user
router.get('/userorders',  authUser, userOrders);   // RESTful
router.post('/userorders', authUser, userOrders);   // <-- Alias để FE POST vẫn chạy

// Items của 1 order
router.get('/items/:orderId(\\d+)', authUser, getOrderItems);

/* ========= ADMIN (quản trị) ========= */
router.get('/list', adminAuth, allOrders);
router.patch('/:orderId(\\d+)/status', adminAuth, updateStatus);

module.exports = router;
