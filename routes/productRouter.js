const express = require('express');
const productRouter = express.Router();
const { protect, admin } = require('../middleware/auth');
const upload = require('../config/multer');
const {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  deleteProductImage
} = require('../controllers/productController');

// Public routes
productRouter.route('/')
  .get(getProducts);

productRouter.route('/:id')
  .get(getProduct);

// Admin routes
productRouter.route('/')
  .post(protect, admin, upload.array('images', 5), createProduct);

productRouter.route('/:id')
  .put(protect, admin, upload.array('images', 5), updateProduct)
  .delete(protect, admin, deleteProduct);

productRouter.route('/:id/images/:imageId')
  .delete(protect, admin, deleteProductImage);

module.exports = productRouter;