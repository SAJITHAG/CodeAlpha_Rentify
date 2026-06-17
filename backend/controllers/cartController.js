const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Get user cart
// @route   GET /api/cart
const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart) return res.json({ success: true, items: [], total: 0 });

    const total = cart.items.reduce((acc, item) => acc + item.totalRent + item.securityDeposit, 0);
    res.json({ success: true, items: cart.items, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
const addToCart = async (req, res) => {
  try {
    const { productId, startDate, endDate } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    if (product.availableQuantity < 1)
      return res.status(400).json({ success: false, message: 'Product not available' });

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    if (days < 1)
      return res.status(400).json({ success: false, message: 'Invalid rental dates' });

    const totalRent = days * product.rentPerDay;

    const cartItem = {
      product: productId,
      startDate: start,
      endDate: end,
      days,
      rentPerDay: product.rentPerDay,
      securityDeposit: product.securityDeposit,
      totalRent,
    };

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [cartItem] });
    } else {
      const exists = cart.items.find((i) => i.product.toString() === productId);
      if (exists)
        return res.status(400).json({ success: false, message: 'Item already in cart' });
      cart.items.push(cartItem);
      await cart.save();
    }

    res.status(201).json({ success: true, message: 'Added to cart', cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
const removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
    await cart.save();
    res.json({ success: true, message: 'Item removed', cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndDelete({ user: req.user._id });
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getCart, addToCart, removeFromCart, clearCart };