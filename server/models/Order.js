import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    itemType: { type: String, enum: ['course', 'product'], required: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, default: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    items: [orderItemSchema],
    totalAmount: { type: Number, required: true },
    couponCode: { type: String, default: '' },
    discountAmount: { type: Number, default: 0 },
    shippingCharge: { type: Number, default: 0 },
    gstAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ['Razorpay', 'COD'], default: 'Razorpay' },
    razorpayOrderId: { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'paid' },
    orderStatus: { type: String, enum: ['processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refunded'], default: 'completed' },
    shippingAddress: { type: String, default: 'Online Delivery / Noida Center' },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
