const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, html) => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, html });
};

// @desc    Place order from cart
// @route   POST /api/orders
const placeOrder = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0)
      return res.status(400).json({ success: false, message: 'Cart is empty' });

    const orders = [];
    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);
      if (product.availableQuantity < 1) continue;

      const order = await Order.create({
        user: req.user._id,
        product: item.product._id,
        startDate: item.startDate,
        endDate: item.endDate,
        days: item.days,
        rentPerDay: item.rentPerDay,
        totalRent: item.totalRent,
        securityDeposit: item.securityDeposit,
        totalAmount: item.totalRent + item.securityDeposit,
        status: 'Active',
      });

      product.availableQuantity -= 1;
      await product.save();
      orders.push(order);
    }

    // Clear cart
    await Cart.findOneAndDelete({ user: req.user._id });

    // Send confirmation email
    try {
      const html = `
        <h2>🎉 Booking Confirmed – Rentify</h2>
        <p>Hi ${req.user.name}, your rental has been confirmed!</p>
        <p>Total orders placed: <strong>${orders.length}</strong></p>
        <p>Thank you for choosing Rentify 🚀</p>
      `;
      await sendEmail(req.user.email, '✅ Rental Booking Confirmed – Rentify', html);
    } catch (_) {}

    res.status(201).json({ success: true, message: 'Orders placed successfully', orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/my
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('product', 'name image category rentPerDay')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Unauthorized' });

    order.status = 'Cancelled';
    await order.save();

    // Restore product quantity
    await Product.findByIdAndUpdate(order.product, { $inc: { availableQuantity: 1 } });

    res.json({ success: true, message: 'Order cancelled', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders (admin)
// @route   GET /api/orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('product', 'name image')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status (admin)
// @route   PUT /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
  try {
    const { status, depositRefunded } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, depositRefunded },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Restore quantity on return
    if (status === 'Returned') {
      await Product.findByIdAndUpdate(order.product, { $inc: { availableQuantity: 1 } });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { placeOrder, getMyOrders, cancelOrder, getAllOrders, updateOrderStatus };