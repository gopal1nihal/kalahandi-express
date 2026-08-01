import mongoose from 'mongoose';

const WalletTransactionSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  type: { type: String, enum: ['credit', 'debit'], required: true },
  description: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

const RiderProfileSchema = new mongoose.Schema({
  rider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  documents: {
    aadhaarNumber: { type: String, required: true },
    panNumber: { type: String, required: true },
    drivingLicenseNumber: { type: String, required: true },
    isVerified: { type: Boolean, default: false }
  },
  bankDetails: {
    accountNumber: { type: String, default: '' },
    ifscCode: { type: String, default: '' },
    bankName: { type: String, default: '' },
    accountHolderName: { type: String, default: '' },
    upiId: { type: String, default: '' }
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [83.12, 20.08] // Default Kalahandi coordinates (approx)
    }
  },
  walletBalance: {
    type: Number,
    default: 0
  },
  transactions: [WalletTransactionSchema]
}, {
  timestamps: true
});

// Index rider location
RiderProfileSchema.index({ location: '2dsphere' });

const RiderProfile = mongoose.model('RiderProfile', RiderProfileSchema);
export default RiderProfile;
