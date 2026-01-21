const mongoose = require('mongoose');
const { Schema } = mongoose;

const cartSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },

  sessionId: {
    type: String,
    index: true // For guest users
  },

  items: [
    {
      product: { type: Schema.Types.ObjectId, ref: 'Product' },
      quantity: { type: Number, min: 1, default: 1 },
      addedAt: { type: Date, default: Date.now }
    }
  ],

  expiresAt: {
    type: Date,
    index: { expires: '30d' }
  }

}, {
  timestamps: true
});

module.exports = mongoose.model('Cart', cartSchema);
