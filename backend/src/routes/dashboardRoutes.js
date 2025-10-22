// routes/dashboardRoutes.js
const express = require('express');
const {
  getDashboardStats,
  getRevenueData,
  getTopProducts,
  getKOLPerformance,
  getCustomerStats
} = require('../controllers/dashboardController');


// ✅ Dùng JWT middleware mới
const { auth, adminOnly } = require('../middlewares/auth');

const router = express.Router();

// ⚙️ Mỗi route đều yêu cầu token hợp lệ và role 'admin'
router.get('/stats', auth, adminOnly, getDashboardStats);
router.get('/revenue', auth, adminOnly, getRevenueData);
router.get('/top-products', auth, adminOnly, getTopProducts);
router.get('/kol-performance', auth, adminOnly, getKOLPerformance);
router.get('/customer-stats', auth, adminOnly, getCustomerStats);

module.exports = router;
