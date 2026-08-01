import Prescription from '../models/Prescription.js';
import Store from '../models/Store.js';

// @desc    Upload a prescription for review
// @route   POST /api/prescriptions
// @access  Private (Customer)
export const uploadPrescription = async (req, res) => {
  try {
    const { storeId, image } = req.body;

    const store = await Store.findById(storeId);
    if (!store || store.type !== 'pharmacy') {
      return res.status(400).json({ status: 'error', message: 'Prescriptions can only be uploaded to pharmacy stores' });
    }

    const prescription = await Prescription.create({
      customer: req.user._id,
      store: storeId,
      image: image || 'https://via.placeholder.com/800x600.png?text=Prescription+Scan'
    });

    res.status(201).json({ status: 'success', data: prescription });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Review/Verify a prescription
// @route   PUT /api/prescriptions/:id/verify
// @access  Private (Merchant/Admin)
export const verifyPrescription = async (req, res) => {
  try {
    const { status, adminNotes } = req.body; // status: verified, rejected
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({ status: 'error', message: 'Prescription not found' });
    }

    // Verify ownership of the store
    const store = await Store.findById(prescription.store);
    if (store.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Not authorized to verify prescriptions for this store' });
    }

    prescription.status = status;
    prescription.adminNotes = adminNotes || '';
    await prescription.save();

    res.json({ status: 'success', message: `Prescription has been ${status}`, data: prescription });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get pharmacy's incoming prescriptions list
// @route   GET /api/prescriptions/store/:storeId
// @access  Private (Merchant/Admin)
export const getStorePrescriptions = async (req, res) => {
  try {
    const store = await Store.findById(req.params.storeId);
    if (!store) {
      return res.status(404).json({ status: 'error', message: 'Store not found' });
    }

    if (store.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Not authorized to view prescriptions for this store' });
    }

    const prescriptions = await Prescription.find({ store: req.params.storeId })
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 });

    res.json({ status: 'success', count: prescriptions.length, data: prescriptions });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
