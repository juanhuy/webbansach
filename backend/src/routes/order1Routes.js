// src/routes/orderRoutes.js
const express = require('express');
// Nếu bạn đã đổi tên controller, giữ nguyên line dưới:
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
} = require('../controllers/order1Controller.js'); // hoặc ../controllers/orderController.js

const adminAuth = require('../middlewares/adminAuth.js');
const authUser  = require('../middlewares/customerAuth.js');

const router = express.Router();

/* ========= PUBLIC (khách hàng) ========= */
// Đặt hàng
router.post('/place', authUser, placeOrder);
// Cổng thanh toán
router.post('/stripe', authUser, placeOrderStripe);
router.post('/momo',   authUser, placeOrderMomo);
// Xác minh thanh toán
router.post('/verifyStripe', authUser, verifyStripe);
router.post('/verifyMomo',   authUser, verifyMomo);
// Hủy đơn
router.post('/cancel-order', authUser, cancelOrder);

// Xem đơn của chính user
// (nên dùng GET, nhưng nếu FE của bạn đang POST thì giữ nguyên)
router.get('/userorders',  authUser, userOrders);
// Items của 1 order
router.get('/items/:orderId(\\d+)', authUser, getOrderItems);

/* ========= ADMIN (quản trị) ========= */
// Danh sách đơn (nên GET; nếu bạn cần filter body thì có thể POST)
router.get('/list', adminAuth, allOrders);
// Cập nhật trạng thái đơn
router.patch('/:orderId(\\d+)/status', adminAuth, updateStatus);

module.exports = router;
