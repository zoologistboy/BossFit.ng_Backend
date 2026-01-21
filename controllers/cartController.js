const Cart = require('../models/cartModel');
const Product = require('../models/product');

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res) => {
  try {
    let cart;
    if (req.user) {
      cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    } else if (req.sessionID) {
      cart = await Cart.findOne({ sessionId: req.sessionID }).populate('items.product');
    }

    if (!cart) {
      return res.json({ success: true, data: { items: [], subtotal: 0, totalItems: 0 } });
    }

    res.json({ success: true, data: cart });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/items
// @access  Private
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, error: 'Product not found or unavailable' });
    }

    if (product.stock.manageStock && product.stock.quantity < quantity) {
      return res.status(400).json({ 
        success: false, 
        error: 'Insufficient stock available',
        availableStock: product.stock.quantity
      });
    }

    let cart;
    const query = req.user ? { user: req.user._id } : { sessionId: req.sessionID };
    
    cart = await Cart.findOne(query);

    if (!cart) {
      cart = new Cart({
        user: req.user?._id,
        sessionId: req.user ? undefined : req.sessionID,
        items: [],
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      });
    }

    // Check if item already exists
    const existingItemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (existingItemIndex > -1) {
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      
      if (product.stock.manageStock && product.stock.quantity < newQuantity) {
        return res.status(400).json({ 
          success: false, 
          error: 'Insufficient stock available',
          availableStock: product.stock.quantity
        });
      }
      
      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      cart.items.push({
        product: productId,
        quantity,
        addedAt: new Date()
      });
    }

    await cart.save();
    await cart.populate('items.product');

    res.json({ success: true, data: cart });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/items/:itemId
// @access  Private
exports.updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params;

    if (quantity < 1) {
      return res.status(400).json({ success: false, error: 'Quantity must be at least 1' });
    }

    const query = req.user ? { user: req.user._id } : { sessionId: req.sessionID };
    const cart = await Cart.findOne(query);
    
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(
      item => item._id.toString() === itemId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ success: false, error: 'Item not found in cart' });
    }

    const item = cart.items[itemIndex];
    const product = await Product.findById(item.product);
    
    if (product.stock.manageStock && product.stock.quantity < quantity) {
      return res.status(400).json({ 
        success: false, 
        error: 'Insufficient stock available',
        availableStock: product.stock.quantity
      });
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();
    await cart.populate('items.product');

    res.json({ success: true, data: cart });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:itemId
// @access  Private
exports.removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;

    const query = req.user ? { user: req.user._id } : { sessionId: req.sessionID };
    const cart = await Cart.findOne(query);
    
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    cart.items = cart.items.filter(item => item._id.toString() !== itemId);
    await cart.save();
    await cart.populate('items.product');

    res.json({ success: true, data: cart });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res) => {
  try {
    const query = req.user ? { user: req.user._id } : { sessionId: req.sessionID };
    const cart = await Cart.findOne(query);
    
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    cart.items = [];
    await cart.save();

    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};