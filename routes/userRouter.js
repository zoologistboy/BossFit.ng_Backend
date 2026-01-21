const express = require('express');
const userRouter = express.Router();
const { protect } = require('../middleware/auth');
const {
  register,
  login,
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress
} = require('../controllers/userController');

// Public routes
userRouter.post('/register', register);
userRouter.post('/login', login);

// Protected routes
userRouter.use(protect);

userRouter.route('/profile')
  .get(getProfile)
  .put(updateProfile);

userRouter.route('/addresses')
  .post(addAddress);

userRouter.route('/addresses/:addressId')
  .put(updateAddress)
  .delete(deleteAddress);

module.exports = userRouter;