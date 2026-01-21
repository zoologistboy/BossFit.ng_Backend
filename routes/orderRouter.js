const express = require('express');
const orderRouter = express.Router();
const { protect, admin } = require('../middleware/auth');
const {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  confirmWhatsAppPayment,
  getAllOrders
} = require('../controllers/orderController');

// User routes
orderRouter.route('/')
  .post(protect, createOrder)
  .get(protect, getOrders);

orderRouter.route('/:id')
  .get(protect, getOrder);

orderRouter.route('/:id/confirm-whatsapp')
  .post(protect, confirmWhatsAppPayment);

// Admin routes
orderRouter.route('/admin/all')
  .get(protect, admin, getAllOrders);

orderRouter.route('/admin/:id/status')
  .put(protect, admin, updateOrderStatus);

module.exports = orderRouter;