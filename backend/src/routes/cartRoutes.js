// routes/cartRoutes.js
const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { customerAuth } = require('../middlewares/auth'); // 
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

router.post('/add',    customerAuth, cartController.addToCart);
router.get('/',        customerAuth, cartController.getCart);
router.put('/update',  customerAuth, cartController.updateCartItem);
router.delete('/:cart_item_id', customerAuth, cartController.removeCartItem);

module.exports = router;
