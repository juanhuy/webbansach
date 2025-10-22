// src/routes/categoryRoutes.js
const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { auth, adminOnly } = require('../middlewares/auth');

// (tuỳ chọn) No-cache cho các response động
router.use((req, res, next) => {
  res.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
    'Surrogate-Control': 'no-store',
    Vary: 'Authorization',
  });
  next();
});

/**
 * Public
 */
router.get('/', categoryController.getAllCategories);

/**
 * Admin-only
 * Lưu ý: đặt auth TRƯỚC adminOnly
 */
router.get('/subcategories', auth, adminOnly, categoryController.getAllSubCategories);
router.get('/:parentId/subcategories', auth, adminOnly, categoryController.getSubCategories);

router.post('/', auth, adminOnly, categoryController.createCategory);
router.post('/subcategory', auth, adminOnly, categoryController.createSubCategory);

router.delete('/:id', auth, adminOnly, categoryController.deleteCategory);
router.delete('/subcategory/:id', auth, adminOnly, categoryController.deleteSubCategory);

module.exports = router;
