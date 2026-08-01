import Store from '../models/Store.js';

// @desc    Register a new store/restaurant/pharmacy
// @route   POST /api/stores
// @access  Private (Merchant/Admin)
export const createStore = async (req, res) => {
  try {
    const { name, type, address, latitude, longitude, image, minOrderSettings } = req.body;

    const storeExists = await Store.findOne({ name, owner: req.user._id });
    if (storeExists) {
      return res.status(400).json({ status: 'error', message: 'You already registered a store with this name' });
    }

    const store = await Store.create({
      owner: req.user._id,
      name,
      type,
      image: image || '',
      address,
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)] // [longitude, latitude]
      },
      minOrderSettings: minOrderSettings || 0,
      isApproved: req.user.role === 'admin' ? true : false // Autoprove if admin, else needs Super Admin review
    });

    res.status(201).json({ status: 'success', data: store });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get stores by type (grocery, restaurant, pharmacy) and proximity
// @route   GET /api/stores
// @access  Public
export const getStores = async (req, res) => {
  try {
    const { type, lat, lng, radiusInKm } = req.query;
    let query = { isApproved: true };

    if (type) {
      query.type = type;
    }

    // Proximity search if coordinates are supplied
    if (lat && lng) {
      const radius = radiusInKm ? parseFloat(radiusInKm) : 10; // Default 10km radius
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      };
    }

    const stores = await Store.find(query);
    res.json({ status: 'success', count: stores.length, data: stores });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get details of a single store
// @route   GET /api/stores/:id
// @access  Public
export const getStoreById = async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);
    if (!store) {
      return res.status(404).json({ status: 'error', message: 'Store not found' });
    }
    res.json({ status: 'success', data: store });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Toggle Store Open Status
// @route   PUT /api/stores/:id/toggle-open
// @access  Private (Merchant/Admin)
export const toggleStoreOpen = async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);
    if (!store) {
      return res.status(404).json({ status: 'error', message: 'Store not found' });
    }

    // Check ownership
    if (store.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Not authorized to manage this store' });
    }

    store.isOpen = !store.isOpen;
    await store.save();

    res.json({ status: 'success', message: `Store status toggled to ${store.isOpen ? 'OPEN' : 'CLOSED'}`, data: store });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
