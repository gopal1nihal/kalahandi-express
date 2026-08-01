import User from '../models/User.js';
import Store from '../models/Store.js';
import Order from '../models/Order.js';
import RiderProfile from '../models/RiderProfile.js';
import Coupon from '../models/Coupon.js';

// @desc    Approve/Reject Store Registration
// @route   PUT /api/admin/stores/:storeId/approve
// @access  Private (Admin)
export const approveStore = async (req, res) => {
  try {
    const { approve } = req.body; // true or false
    const store = await Store.findById(req.params.storeId);

    if (!store) {
      return res.status(404).json({ status: 'error', message: 'Store not found' });
    }

    store.isApproved = approve;
    await store.save();

    res.json({
      status: 'success',
      message: `Store has been ${approve ? 'APPROVED' : 'DISAPPROVED'}`,
      data: store
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Verify Rider Documentation status
// @route   PUT /api/admin/riders/:riderId/verify
// @access  Private (Admin)
export const verifyRiderDocs = async (req, res) => {
  try {
    const { verify } = req.body; // true or false
    const profile = await RiderProfile.findOne({ rider: req.params.riderId });

    if (!profile) {
      return res.status(404).json({ status: 'error', message: 'Rider profile not found' });
    }

    profile.documents.isVerified = verify;
    await profile.save();

    res.json({
      status: 'success',
      message: `Rider documents have been ${verify ? 'VERIFIED' : 'UNVERIFIED'}`,
      data: profile
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get all riders with profiles and bank details
// @route   GET /api/admin/riders
// @access  Private (Admin)
export const getAllRiders = async (req, res) => {
  try {
    const riders = await RiderProfile.find({}).populate('rider', 'name phone email role isActive');
    res.json({ status: 'success', count: riders.length, data: riders });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Create promo coupons
// @route   POST /api/admin/coupons
// @access  Private (Admin)
export const createCoupon = async (req, res) => {
  try {
    const { code, discountType, value, maxDiscount, minOrderAmount, expiryDays } = req.body;

    const couponExists = await Coupon.findOne({ code: code.toUpperCase() });
    if (couponExists) {
      return res.status(400).json({ status: 'error', message: 'Coupon code already exists' });
    }

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + (expiryDays || 30));

    const coupon = await Coupon.create({
      code: code.toUpperCase(),
      discountType,
      value,
      maxDiscount: maxDiscount || 0,
      minOrderAmount: minOrderAmount || 0,
      expiryDate
    });

    res.status(201).json({ status: 'success', data: coupon });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get all coupons list
// @route   GET /api/admin/coupons
// @access  Private (Admin/Merchant/Customer)
export const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({});
    res.json({ status: 'success', count: coupons.length, data: coupons });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Overall Platform Admin Dashboard metrics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
export const getAdminDashboard = async (req, res) => {
  try {
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalRiders = await User.countDocuments({ role: 'rider' });
    const totalMerchants = await User.countDocuments({ role: 'merchant' });

    const totalStores = await Store.countDocuments({});
    const pendingStores = await Store.countDocuments({ isApproved: false });

    const pendingRiders = await RiderProfile.countDocuments({ 'documents.isVerified': false });

    // Financial summaries
    const orders = await Order.find({ orderStatus: 'delivered' });
    const totalRevenue = orders.reduce((sum, order) => sum + order.pricingBreakdown.finalTotal, 0);
    const totalCommissions = orders.reduce((sum, order) => sum + order.commissionAmount, 0);

    const activeOrdersCount = await Order.countDocuments({
      orderStatus: { $in: ['placed', 'accepted', 'preparing', 'out_for_delivery'] }
    });

    // Recent orders pipeline
    const recentOrders = await Order.find({})
      .populate('customer', 'name phone')
      .populate('store', 'name type')
      .limit(10)
      .sort({ createdAt: -1 });

    res.json({
      status: 'success',
      data: {
        users: {
          customers: totalCustomers,
          riders: totalRiders,
          merchants: totalMerchants
        },
        stores: {
          total: totalStores,
          pending: pendingStores
        },
        riders: {
          pendingVerification: pendingRiders
        },
        financials: {
          totalRevenue,
          totalCommissions
        },
        activeOrdersCount,
        recentOrders
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
