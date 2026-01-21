const Order = require('../models/order');
const Cart = require('../models/cartModel');
const Product = require('../models/product');
const Counter = require('../models/counter');

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => { 
  try {
    const {
      shippingAddress,
      paymentMethod,
      notes,
      whatsappPhone
    } = req.body;

    // Get user's cart
    const query = req.user ? { user: req.user._id } : { sessionId: req.sessionID };
    const cart = await Cart.findOne(query).populate('items.product');
    
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, error: 'Cart is empty' });
    }

    // Validate stock and prepare order items
    let subtotal = 0;
    const orderItems = [];

    for (const cartItem of cart.items) {
      const product = cartItem.product;
      
      if (!product.isActive) {
        return res.status(400).json({ 
          success: false, 
          error: `Product ${product.name} is no longer available` 
        });
      }

      if (product.stock.manageStock && product.stock.quantity < cartItem.quantity) {
        return res.status(400).json({ 
          success: false, 
          error: `Insufficient stock for ${product.name}`,
          product: product.name,
          available: product.stock.quantity,
          requested: cartItem.quantity
        });
      }

      const itemTotal = product.price * cartItem.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: cartItem.quantity,
        image: product.images.find(img => img.isPrimary)?.url || product.images[0]?.url
      });
    }

    // Calculate totals
    const shippingFee = 0; // You can implement shipping calculation logic
    const tax = subtotal * 0.05; // 5% tax, adjust as needed
    const total = subtotal + shippingFee + tax;

    // Generate order ID
    const counter = await Counter.findOneAndUpdate(
      { name: 'order' },
      { $inc: { value: 1 } },
      { new: true, upsert: true }
    );
    const orderId = `BOSSFIT-${String(counter.value).padStart(6, '0')}`;

    // Create order
    const order = new Order({
      orderId,
      user: req.user?._id,
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingFee,
      tax,
      total,
      payment: {
        method: paymentMethod,
        status: paymentMethod === 'pay_on_delivery' ? 'pending' : 'pending'
      },
      status: 'pending',
      notes,
      whatsappOrder: paymentMethod === 'whatsapp' ? {
        phone: whatsappPhone,
        chatLink: `https://wa.me/${whatsappPhone}?text=Order%20${orderId}`,
        confirmed: false
      } : undefined
    });

    // Update stock
    for (const cartItem of cart.items) {
      const product = cartItem.product;
      if (product.stock.manageStock) {
        product.stock.quantity -= cartItem.quantity;
        await product.save();
      }
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    await order.save();

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get user's orders
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { user: req.user._id };
    
    if (status) query.status = status;

    const orders = await Order.find(query)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Admin
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    order.status = status;
    
    // If delivered, mark payment as completed for COD
    if (status === 'delivered' && order.payment.method === 'pay_on_delivery') {
      order.payment.status = 'completed';
    }

    await order.save();
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Confirm WhatsApp payment
// @route   POST /api/orders/:id/confirm-whatsapp
// @access  Private
exports.confirmWhatsAppPayment = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (order.payment.method !== 'whatsapp') {
      return res.status(400).json({ success: false, error: 'Not a WhatsApp order' });
    }

    order.whatsappOrder.confirmed = true;
    order.payment.status = 'processing';
    await order.save();

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Admin
exports.getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, paymentMethod } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (paymentMethod) query['payment.method'] = paymentMethod;

    const orders = await Order.find(query)
      .populate('user', 'firstName lastName email')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};