// src/routes/orderRoutes.js
const express = require('express');
const orderController = require('../controllers/orderController');
const { adminAuth } = require('../middlewares/auth');

const {
  listOrders,
  getOrderDetails,
  updateOrderStatus,
  getOrdersByDate,
  getOrderStatistics,
} = orderController;

const notImplemented = (name) => (_req, res) =>
  res.status(501).json({ success: false, message: `${name} not implemented` });

const router = express.Router();

// GET /api/orders
router.get('/', adminAuth, listOrders || notImplemented('listOrders'));

// ⚠️ Static routes đặt TRƯỚC để không bị /:id “nuốt”:
router.get('/by-date', adminAuth, getOrdersByDate || notImplemented('getOrdersByDate'));
router.get('/statistics', adminAuth, getOrderStatistics || notImplemented('getOrderStatistics'));

// Param routes sau cùng, và giới hạn id là số:
router.get('/:id(\\d+)', adminAuth, getOrderDetails || notImplemented('getOrderDetails'));
router.patch('/:id(\\d+)/status', adminAuth, updateOrderStatus || notImplemented('updateOrderStatus'));

module.exports = router;
