// src/routes/productRoutes.js
const express = require('express');
const router = express.Router();

const {
  listProducts,
  getProduct,
  addProduct,
  updateProduct,
  deleteProduct,
  deleteProductImage,
  listBestSellers,
  filterProducts,
  listAll,
} = require('../controllers/productController');

const upload = require('../middlewares/multer');
const { auth, adminOnly } = require('../middlewares/auth');

// --------- No-cache cho toàn bộ /api/products ---------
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
 * ===== PUBLIC (GET) =====
 * Đặt các route cụ thể TRƯỚC, route động `/:id` ĐỂ CUỐI.
 */

// Alias cũ & mới để tương thích FE
router.get('/best-sellers', listBestSellers);

// Canonical mới: /api/products/filter
router.get('/filter', filterProducts);
// Alias cũ: /api/products/filterProducts
router.get('/filterProducts', filterProducts);

// Canonical mới: /api/products/all
router.get('/all', listAll);
// Alias cũ: /api/products/listAll
router.get('/listAll', listAll);

// Alias cũ: /api/products/list
router.get('/list', listProducts);

// Canonical “list tất cả”: /api/products
router.get('/', listProducts);

// Alias cũ: /api/products/details/:id
router.get('/details/:id', getProduct);

// Route có literal phía trước cũng phải đặt TRƯỚC `/:id`
router.get('/edit/:id', auth, getProduct);

// ===== CUỐI CÙNG: dynamic param =====
router.get('/:id', getProduct);

/**
 * ===== ADMIN (POST/PUT/DELETE) =====
 * Lưu ý: đặt auth TRƯỚC adminOnly và TRƯỚC upload để chặn upload khi không có quyền
 */
router.post(
  '/',
  auth,
  adminOnly,
  upload.fields([
    { name: 'image1', maxCount: 1 },
    { name: 'image2', maxCount: 1 },
    { name: 'image3', maxCount: 1 },
    { name: 'image4', maxCount: 1 },
  ]),
  addProduct
);

// Alias cũ: POST /api/products/add
router.post(
  '/add',
  auth,
  adminOnly,
  upload.fields([
    { name: 'image1', maxCount: 1 },
    { name: 'image2', maxCount: 1 },
    { name: 'image3', maxCount: 1 },
    { name: 'image4', maxCount: 1 },
  ]),
  addProduct
);

// PUT canonical + alias cũ
router.put(
  '/:id',
  auth,
  adminOnly,
  upload.fields([
    { name: 'image1', maxCount: 1 },
    { name: 'image2', maxCount: 1 },
    { name: 'image3', maxCount: 1 },
    { name: 'image4', maxCount: 1 },
  ]),
  updateProduct
);

router.put(
  '/update/:id',
  auth,
  adminOnly,
  upload.fields([
    { name: 'image1', maxCount: 1 },
    { name: 'image2', maxCount: 1 },
    { name: 'image3', maxCount: 1 },
    { name: 'image4', maxCount: 1 },
  ]),
  updateProduct
);

// DELETE: đặt /image/:imageId TRƯỚC /:id để không bị nuốt
router.delete('/image/:imageId', auth, adminOnly, deleteProductImage);
router.delete('/:id', auth, adminOnly, deleteProduct);

module.exports = router;
