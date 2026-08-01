import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: { type: String, required: true },
  variantName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true }
});

const OrderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  store: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store',
    required: true
  },
  rider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  items: [OrderItemSchema],
  deliveryAddress: {
    label: String,
    flatNo: String,
    landmark: String,
    area: String,
    latitude: Number,
    longitude: Number
  },
  paymentMethod: {
    type: String,
    enum: ['cod', 'online'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  paymentGatewayDetails: {
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String
  },
  orderStatus: {
    type: String,
    enum: ['placed', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'placed'
  },
  prescription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Prescription'
  },
  pricingBreakdown: {
    itemsTotal: { type: Number, required: true },
    deliveryCharges: { type: Number, default: 0 },
    platformFees: { type: Number, default: 2 }, // Nominal Rs. 2 platform fee
    couponDiscount: { type: Number, default: 0 },
    finalTotal: { type: Number, required: true }
  },
  commissionAmount: {
    type: Number,
    default: 0
  },
  ratings: {
    storeRating: { type: Number, min: 1, max: 5 },
    storeReview: { type: String },
    riderRating: { type: Number, min: 1, max: 5 },
    riderReview: { type: String }
  }
}, {
  timestamps: true
});

const Order = mongoose.model('Order', OrderSchema);
export default Order;
