import Order from '../models/Order.js';
import Store from '../models/Store.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';

// @desc    Place a new order
// @route   POST /api/orders
// @access  Private (Customer)
export const createOrder = async (req, res) => {
  try {
    const { storeId, items, deliveryAddress, paymentMethod, couponCode, prescriptionId } = req.body;

    const store = await Store.findById(storeId);
    if (!store) {
      return res.status(404).json({ status: 'error', message: 'Store not found' });
    }

    if (!store.isOpen) {
      return res.status(400).json({ status: 'error', message: 'Store is currently closed' });
    }

    let itemsTotal = 0;
    const orderItems = [];

    // Verify items pricing and stock
    for (let item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return res.status(400).json({ status: 'error', message: `Product not found: ${item.name}` });
      }

      // Find the specific variant
      const variant = product.variants.find(v => v.name === item.variantName);
      if (!variant) {
        return res.status(400).json({ status: 'error', message: `Variant ${item.variantName} not found for product ${product.name}` });
      }

      const itemPrice = variant.discountPrice > 0 ? variant.discountPrice : variant.price;
      itemsTotal += itemPrice * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        variantName: item.variantName,
        quantity: item.quantity,
        price: itemPrice
      });
    }

    // Minimum order validation
    if (store.minOrderSettings > 0 && itemsTotal < store.minOrderSettings) {
      return res.status(400).json({
        status: 'error',
        message: `Minimum order value for this store is Rs. ${store.minOrderSettings}`
      });
    }

    // Calculate delivery charges (standard: flat Rs. 30, or free above 500)
    const deliveryCharges = itemsTotal >= 500 ? 0 : 30;
    const platformFees = 2; // Rs. 2 standard platform fee

    // Coupon discount logic
    let couponDiscount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon && new Date() < coupon.expiryDate && itemsTotal >= coupon.minOrderAmount) {
        if (coupon.discountType === 'flat') {
          couponDiscount = coupon.value;
        } else {
          couponDiscount = (itemsTotal * coupon.value) / 100;
          if (coupon.maxDiscount > 0 && couponDiscount > coupon.maxDiscount) {
            couponDiscount = coupon.maxDiscount;
          }
        }
      }
    }

    const finalTotal = Math.max(0, (itemsTotal + deliveryCharges + platformFees) - couponDiscount);

    // Calculate commission for the store
    const commissionAmount = (itemsTotal * store.commissionPercentage) / 100;

    const order = await Order.create({
      customer: req.user._id,
      store: storeId,
      items: orderItems,
      deliveryAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
      prescription: prescriptionId || null,
      pricingBreakdown: {
        itemsTotal,
        deliveryCharges,
        platformFees,
        couponDiscount,
        finalTotal
      },
      commissionAmount
    });

    res.status(201).json({ status: 'success', data: order });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get order details
// @route   GET /api/orders/:id
// @access  Private (Customer/Merchant/Rider/Admin)
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name phone')
      .populate('store', 'name address phone type')
      .populate('rider', 'name phone');

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    res.json({ status: 'success', data: order });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get list of customer's orders
// @route   GET /api/orders/my-orders
// @access  Private (Customer)
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('store', 'name image type')
      .sort({ createdAt: -1 });

    res.json({ status: 'success', count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get list of store's orders
// @route   GET /api/orders/store/:storeId
// @access  Private (Merchant/Admin)
export const getStoreOrders = async (req, res) => {
  try {
    const store = await Store.findById(req.params.storeId);
    if (!store) {
      return res.status(404).json({ status: 'error', message: 'Store not found' });
    }

    // Verify ownership
    if (store.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Not authorized to see orders for this store' });
    }

    const orders = await Order.find({ store: req.params.storeId })
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 });

    res.json({ status: 'success', count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Update Order Status
// @route   PUT /api/orders/:id/status
// @access  Private (Merchant/Rider/Admin)
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    order.orderStatus = status;

    if (status === 'delivered') {
      order.paymentStatus = 'paid'; // Mark paid upon delivery
    }

    await order.save();

    // Broadcast status change socket update
    if (req.io) {
      req.io.to(`order_${order._id}`).emit('order_status_changed', {
        orderId: order._id,
        status: order.orderStatus
      });
    }

    res.json({ status: 'success', message: 'Order status updated', data: order });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
