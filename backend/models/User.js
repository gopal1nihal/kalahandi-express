import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const AddressSchema = new mongoose.Schema({
  label: { type: String, default: 'Home' }, // Home, Work, Other
  flatNo: String,
  landmark: String,
  area: String,
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true }
});

const UserSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    sparse: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['customer', 'rider', 'merchant', 'admin'],
    default: 'customer'
  },
  addresses: [AddressSchema],
  myReferralCode: {
    type: String,
    unique: true
  },
  referredBy: {
    type: String
  },
  language: {
    type: String,
    enum: ['en', 'hi', 'or'],
    default: 'en'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Pre-save hook to hash passwords
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to verify password
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate referral code if not present
UserSchema.pre('save', function (next) {
  if (!this.myReferralCode) {
    this.myReferralCode = 'KE' + Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  next();
});

const User = mongoose.model('User', UserSchema);
export default User;
