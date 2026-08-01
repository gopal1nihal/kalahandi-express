import mongoose from 'mongoose';

const StoreSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['grocery', 'restaurant', 'pharmacy'],
    required: true
  },
  image: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  deliveryTimeEstimation: {
    type: String, // e.g. '20-30 mins'
    default: '30 mins'
  },
  commissionPercentage: {
    type: Number,
    default: 10 // 10% default
  },
  minOrderSettings: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    default: 4.5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  isOpen: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index location for geospatial queries
StoreSchema.index({ location: '2dsphere' });

const Store = mongoose.model('Store', StoreSchema);
export default Store;
