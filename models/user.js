const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  password: {
    type: String,
    required: true,
    select: false,
  },

  firstName: String,
  lastName: String,

  phone: {
    type: String,
    unique: true,
    sparse: true,
  },

  addresses: [
    {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      isDefault: { type: Boolean, default: false },
    }
  ],

  role: {
    type: String,
    enum: ['customer', 'admin'],
    default: 'customer',
  },

  emailVerified: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
