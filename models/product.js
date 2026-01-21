const mongoose = require('mongoose');
const { Schema } = mongoose;

const productSchema = new Schema({
  name: { type: String, required: true },

  slug: { type: String, unique: true, required: true, index: true },

  description: String,

  price: { type: Number, required: true, min: 0 },
  comparePrice: { type: Number, min: 0 },
  costPrice: { type: Number, min: 0 },

  sku: { type: String, unique: true, sparse: true },

  category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
  subcategory: String,

  brand: String,

  images: [
    {
      url: String,
      publicId: String,
      isPrimary: { type: Boolean, default: false }
    }
  ],

  stock: {
    quantity: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 10 },
    manageStock: { type: Boolean, default: true }
  },

  specifications: {
    type: Map,
    of: String
  },

  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },

  tags: [String],
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
