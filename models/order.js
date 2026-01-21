const mongoose = require('mongoose');
const { Schema } = mongoose;

const orderSchema = new Schema({
  orderId: {
    type: String,
    unique: true,
    required: true,
    index: true // BOSSFIT-00123
  },

  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },

  items: [
    {
      product: { type: Schema.Types.ObjectId, ref: 'Product' },
      name: String,
      price: { type: Number, min: 0 },
      quantity: { type: Number, min: 1 },
      image: String
    }
  ],

  shippingAddress: {
    firstName: String,
    lastName: String,
    phone: String,
    email: String,
    street: String,
    city: String,
    state: String,
    postalCode: String
  },

  subtotal: { type: Number, min: 0 },
  shippingFee: { type: Number, min: 0, default: 0 },
  tax: { type: Number, min: 0, default: 0 },
  total: { type: Number, min: 0 },

  payment: {
    method: {
      type: String,
      enum: ['flutterwave', 'whatsapp', 'pay_on_delivery'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending'
    },
    transactionId: String,
    flutterwaveRef: String
  },

  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },

  notes: String,

  whatsappOrder: {
    phone: String,
    chatLink: String,
    confirmed: { type: Boolean, default: false }
  }

}, {
  timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);
