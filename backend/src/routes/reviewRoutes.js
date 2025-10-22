// src/routes/reviewRoutes.js
const express = require('express');
const {
  getReviews,
  getUserReviews,
  getReviewById,
  updateReviewStatus,
  getReviewStatistics,
  deleteReview,
  addReview,
  checkReviewExists,
} = require('../controllers/reviewController');
const { adminAuth, customerAuth } = require('../middlewares/auth'); // ✅ import đúng

const router = express.Router();

// Admin
router.get('/', adminAuth, getReviews);
router.get('/statistics', adminAuth, getReviewStatistics);
router.put('/:id(\\d+)/status', adminAuth, updateReviewStatus);
router.delete('/:id(\\d+)', adminAuth, deleteReview);

// Public (user-facing): danh sách review đã approved
router.get('/list', getUserReviews);

// Customer cần đăng nhập
router.post('/add', customerAuth, addReview);

// ⚠️ ĐẶT TRƯỚC /:id để không bị nuốt
router.get('/check-review/:orderItemId(\\d+)', customerAuth, checkReviewExists);

// Cuối cùng mới là param id
router.get('/:id(\\d+)', adminAuth, getReviewById);

module.exports = router;
