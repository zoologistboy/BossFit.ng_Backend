const mongoose = require('mongoose');
const { Schema } = mongoose;

const paymentSchema = new Schema({
  order: {
    type: Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    index: true
  },

  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },

  method: {
    type: String,
    enum: ['whatsapp'],
    default: 'whatsapp'
  },

  amount: {
    type: Number,
    required: true,
    min: 0
  },

  status: {
    type: String,
    enum: ['pending', 'confirmed'],
    default: 'pending',
    index: true
  },

  whatsapp: {
    phone: String,
    chatLink: String,
    confirmed: { type: Boolean, default: false }
  },
  

  confirmedAt: Date

}, {
  timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);
