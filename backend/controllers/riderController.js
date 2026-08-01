import RiderProfile from '../models/RiderProfile.js';
import Order from '../models/Order.js';

// @desc    Register driver document verification details
// @route   POST /api/riders/register-docs
// @access  Private (Rider)
export const registerRiderDocs = async (req, res) => {
  try {
    const { aadhaarNumber, panNumber, drivingLicenseNumber } = req.body;

    let profile = await RiderProfile.findOne({ rider: req.user._id });
    if (profile) {
      return res.status(400).json({ status: 'error', message: 'Documents already registered for verification' });
    }

    profile = await RiderProfile.create({
      rider: req.user._id,
      documents: {
        aadhaarNumber,
        panNumber,
        drivingLicenseNumber,
        isVerified: false // Admin approval required
      }
    });

    res.status(201).json({ status: 'success', message: 'Documents submitted. Awaiting Super Admin approval.', data: profile });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Toggle Online/Offline Availability
// @route   PUT /api/riders/toggle-availability
// @access  Private (Rider)
export const toggleAvailability = async (req, res) => {
  try {
    const profile = await RiderProfile.findOne({ rider: req.user._id });
    if (!profile) {
      return res.status(404).json({ status: 'error', message: 'Rider profile not found' });
    }

    if (!profile.documents.isVerified) {
      return res.status(400).json({ status: 'error', message: 'Cannot go online. Documents not verified by Admin.' });
    }

    profile.isOnline = !profile.isOnline;
    await profile.save();

    res.json({
      status: 'success',
      message: `Rider availability toggled to ${profile.isOnline ? 'ONLINE' : 'OFFLINE'}`,
      isOnline: profile.isOnline
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Accept/Reject Order offer
// @route   PUT /api/riders/orders/:orderId/respond
// @access  Private (Rider)
export const respondToOrderOffer = async (req, res) => {
  try {
    const { accept } = req.body; // true or false
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    if (order.rider) {
      return res.status(400).json({ status: 'error', message: 'Order is already assigned to another rider' });
    }

    const profile = await RiderProfile.findOne({ rider: req.user._id });
    if (!profile || !profile.isOnline) {
      return res.status(400).json({ status: 'error', message: 'You must be online to accept orders' });
    }

    if (accept) {
      order.rider = req.user._id;
      order.orderStatus = 'preparing'; // transition from placed to preparing/accepted
      await order.save();

      // Notify customer via room
      if (req.io) {
        req.io.to(`order_${order._id}`).emit('rider_assigned', {
          orderId: order._id,
          rider: {
            name: req.user.name,
            phone: req.user.phone
          }
        });
      }

      res.json({ status: 'success', message: 'Order accepted', data: order });
    } else {
      res.json({ status: 'success', message: 'Order rejected' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Rider earnings dashboard & wallet summary
// @route   GET /api/riders/dashboard
// @access  Private (Rider)
export const getRiderDashboard = async (req, res) => {
  try {
    const profile = await RiderProfile.findOne({ rider: req.user._id });
    if (!profile) {
      return res.status(404).json({ status: 'error', message: 'Rider profile not found' });
    }

    // Active orders assigned to this rider
    const activeOrder = await Order.findOne({
      rider: req.user._id,
      orderStatus: { $in: ['preparing', 'out_for_delivery'] }
    }).populate('store', 'name address location').populate('customer', 'name phone addresses');

    // Deliveries history
    const completedOrders = await Order.find({
      rider: req.user._id,
      orderStatus: 'delivered'
    });

    // Calculate simulated earnings (Rs. 25 per completed order)
    const orderEarnings = completedOrders.length * 25;

    res.json({
      status: 'success',
      data: {
        isOnline: profile.isOnline,
        isVerified: profile.documents.isVerified,
        walletBalance: profile.walletBalance,
        transactions: profile.transactions,
        bankDetails: profile.bankDetails || {},
        totalCompletedDeliveries: completedOrders.length,
        estimatedEarnings: orderEarnings,
        activeOrder: activeOrder || null
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Update rider bank details for payout transfers
// @route   PUT /api/riders/bank-details
// @access  Private (Rider)
export const updateRiderBankDetails = async (req, res) => {
  try {
    const { accountNumber, ifscCode, bankName, accountHolderName, upiId } = req.body;
    let profile = await RiderProfile.findOne({ rider: req.user._id });
    if (!profile) {
      return res.status(404).json({ status: 'error', message: 'Rider profile not found' });
    }

    profile.bankDetails = {
      accountNumber: accountNumber || profile.bankDetails?.accountNumber || '',
      ifscCode: ifscCode || profile.bankDetails?.ifscCode || '',
      bankName: bankName || profile.bankDetails?.bankName || '',
      accountHolderName: accountHolderName || profile.bankDetails?.accountHolderName || '',
      upiId: upiId || profile.bankDetails?.upiId || ''
    };

    await profile.save();

    res.json({ status: 'success', message: 'Bank details updated successfully', data: profile.bankDetails });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Simulate driver location update route
// @route   PUT /api/riders/location
// @access  Private (Rider)
export const updateRiderLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const profile = await RiderProfile.findOne({ rider: req.user._id });
    if (!profile) {
      return res.status(404).json({ status: 'error', message: 'Rider profile not found' });
    }

    profile.location = {
      type: 'Point',
      coordinates: [parseFloat(longitude), parseFloat(latitude)]
    };
    await profile.save();

    res.json({ status: 'success', message: 'Location updated successfully', location: profile.location });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
