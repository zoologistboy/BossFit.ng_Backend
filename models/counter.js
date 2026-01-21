const mongoose = require('mongoose');
const { Schema } = mongoose;

const counterSchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  value: {
    type: Number,
    default: 0
  }
});

const Counter = mongoose.model('Counter', counterSchema);

module.exports = Counter;
