// routes/userRoutes.js
const express = require('express');
const {
  registerUser,
  loginUser,
  adminLogin,
  kolLogin,
  getUser,
  updateUser,
  changePassword,
  registerInfluencer,
  assignRole,
  checkUserRole,
} = require('../controllers/userController');

// ✅ dùng middleware hợp nhất
const { auth, adminOnly, kolOnly } = require('../middlewares/auth');

const router = express.Router();

// -------- Public --------
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/admin', adminLogin);       // đăng nhập admin (DB + role)
router.post('/kol/login', kolLogin);

// -------- Authenticated user --------
router.get('/me', auth, getUser);
router.put('/profile', auth, updateUser);
router.put('/change-password', auth, changePassword);

// -------- KOL-only (đã đăng nhập + có role influencer) --------
router.post('/registerinfluencer', auth, registerInfluencer); // hoặc auth + kolOnly nếu bạn muốn chỉ KOL gọi
// router.post('/registerinfluencer', auth, kolOnly, registerInfluencer);

// -------- Admin-only --------
router.post('/assignrole', auth, adminOnly, assignRole);

// -------- Optional: cần đăng nhập để tự kiểm role của chính mình --------
router.get('/check-role', auth, checkUserRole);

module.exports = router;
