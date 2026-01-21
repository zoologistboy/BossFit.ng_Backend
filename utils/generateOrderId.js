const Counter = require('../models/counter');

const generateOrderId = async () => {
  const counter = await Counter.findOneAndUpdate(
    { name: 'order' },
    { $inc: { value: 1 } },
    { new: true, upsert: true }
  );

  return `BOSSFIT-${String(counter.value).padStart(6, '0')}`;
};

module.exports = generateOrderId;
