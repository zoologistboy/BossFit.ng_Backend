const express = require('express');
const cartRouter = express.Router();
const { protect, guestSession } = require('../middleware/auth');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
} = require('../controllers/cartController');

// All cart routes require either authentication or guest session
cartRouter.use(protect, guestSession);

cartRouter.route('/')
  .get(getCart)
  .delete(clearCart);

cartRouter.route('/items')
  .post(addToCart);

cartRouter.route('/items/:itemId')
  .put(updateCartItem)
  .delete(removeFromCart);

module.exports = cartRouter;