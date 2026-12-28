import express from 'express';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Notification from '../models/Notification.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { emitDataUpdate } from '../utils/realtime.js';

const router = express.Router();

router.post('/create-razorpay-order', protect, async (req, res) => {
  try {
    const { amount } = req.body;
    res.json({
      id: `order_rzp_${Date.now()}`,
      amount: Math.round(Number(amount) * 100),
      currency: 'INR',
      key: process.env.RAZORPAY_KEY_ID || 'rzp_test_stemkrit2026',
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress, razorpayOrderId, razorpayPaymentId, paymentMethod = 'Razorpay', couponCode = '' } = req.body;
    if (!items || !items.length) {
      return res.status(400).json({ message: 'No items in order' });
    }

    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity || 1), 0);
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: String(couponCode).trim().toUpperCase(), isActive: true });
      if (coupon && subtotal >= coupon.minAmount) {
        discountAmount = Math.min(Math.round((subtotal * coupon.discountPercent) / 100), coupon.maxDiscount || subtotal);
        coupon.usedCount += 1;
        await coupon.save();
      }
    }
    const hasPhysical = items.some((i) => i.itemType === 'product');
    const shippingCharge = hasPhysical && subtotal - discountAmount < 1000 ? 79 : 0;
    const taxable = Math.max(0, subtotal - discountAmount);
    const gstAmount = Math.round(taxable * 0.18);
    const totalAmount = taxable + shippingCharge;
    const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      items,
      totalAmount,
      couponCode: couponCode ? String(couponCode).trim().toUpperCase() : '',
      discountAmount,
      shippingCharge,
      gstAmount,
      paymentMethod: paymentMethod === 'COD' ? 'COD' : 'Razorpay',
      razorpayOrderId: paymentMethod === 'COD' ? '' : razorpayOrderId || `order_rzp_${Date.now()}`,
      razorpayPaymentId: paymentMethod === 'COD' ? '' : razorpayPaymentId || `pay_rzp_${Date.now()}`,
      paymentStatus: paymentMethod === 'COD' ? 'pending' : 'paid',
      orderStatus: items.every((i) => i.itemType === 'course') ? 'completed' : 'processing',
      shippingAddress: shippingAddress || `${req.user.center || 'Noida'} Center / Digital Delivery`,
    });

    await Notification.create({
      recipient: req.user._id,
      roleScope: 'user',
      title: `Order Confirmed: ${orderNumber}`,
      message: `₹${totalAmount.toLocaleString('en-IN')} via ${order.paymentMethod}. ${items.length} item(s).`,
      type: 'payment',
      link: '/student/orders',
    });

    const user = await User.findById(req.user._id);
    for (const item of items) {
      if (item.itemType === 'course') {
        const alreadyEnrolled = user.enrolledCourses.some(
          (e) => e.course.toString() === item.itemId.toString()
        );
        if (!alreadyEnrolled) {
          user.enrolledCourses.push({ course: item.itemId, completedLessons: [], progress: 0 });
          await Course.findByIdAndUpdate(item.itemId, { $inc: { enrollmentsCount: 1 } });
        }
      } else if (item.itemType === 'product') {
        await Product.findByIdAndUpdate(item.itemId, { $inc: { stock: -(item.quantity || 1) } });
      }
    }
    await user.save();
    emitDataUpdate(req, 'orders');
    emitDataUpdate(req, 'courses');
    emitDataUpdate(req, 'products');

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: req.body.orderStatus },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    emitDataUpdate(req, 'orders');
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
