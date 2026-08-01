import Razorpay from 'razorpay';
import crypto from 'crypto';
import Order from '../models/Order.js';

// Init Razorpay (safe check if credentials exist)
let razorpay = null;
try {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID !== 'rzp_test_placeholder_id') {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
  }
} catch (e) {
  console.log('Razorpay failed to initialize. Using mock payments in development.');
}

// @desc    Initiate online payment order via Razorpay or simulation
// @route   POST /api/payments/checkout
// @access  Private (Customer)
export const checkoutPayment = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    const amountInPaise = order.pricingBreakdown.finalTotal * 100;

    if (!razorpay) {
      // Simulate Razorpay Order ID for development
      const simulatedRazorpayId = 'order_sim_' + crypto.randomBytes(8).toString('hex');
      order.paymentGatewayDetails = { razorpayOrderId: simulatedRazorpayId };
      await order.save();

      return res.json({
        status: 'success',
        isMock: true,
        data: {
          id: simulatedRazorpayId,
          amount: amountInPaise,
          currency: 'INR',
          orderId: order._id
        }
      });
    }

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `receipt_order_${order._id}`
    };

    const razorpayOrder = await razorpay.orders.create(options);
    
    order.paymentGatewayDetails = { razorpayOrderId: razorpayOrder.id };
    await order.save();

    res.json({
      status: 'success',
      isMock: false,
      data: razorpayOrder
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Verify payment signature
// @route   POST /api/payments/verify
// @access  Private (Customer)
export const verifyPayment = async (req, res) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, isMock } = req.body;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    if (isMock) {
      order.paymentStatus = 'paid';
      order.paymentGatewayDetails = {
        razorpayOrderId,
        razorpayPaymentId: 'pay_sim_' + crypto.randomBytes(8).toString('hex'),
        razorpaySignature: 'sig_sim_' + crypto.randomBytes(16).toString('hex')
      };
      await order.save();

      return res.json({ status: 'success', message: 'Simulated payment verified successfully', data: order });
    }

    // Signature verification logic
    const body = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(body.toString())
      .digest('hex');

    const isSignatureValid = expectedSignature === razorpaySignature;

    if (isSignatureValid) {
      order.paymentStatus = 'paid';
      order.paymentGatewayDetails = {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
      };
      await order.save();

      res.json({ status: 'success', message: 'Payment verified and captured', data: order });
    } else {
      order.paymentStatus = 'failed';
      await order.save();
      res.status(400).json({ status: 'error', message: 'Invalid payment signature' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
