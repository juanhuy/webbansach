// routes/cartRoutes.js
const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { customerAuth } = require('../middlewares/auth'); // ✅ dùng auth.js mới

// KHÔNG dùng router.use(...) để linh hoạt từng route
router.post('/add',    customerAuth, cartController.addToCart);
router.get('/',        customerAuth, cartController.getCart);
router.put('/update',  customerAuth, cartController.updateCartItem);
router.delete('/:cart_item_id', customerAuth, cartController.removeCartItem);

module.exports = router;
