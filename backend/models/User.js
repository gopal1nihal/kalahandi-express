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
gopal @gopal: ~/Documents/mo - dokan$ cd backend
gopal @gopal: ~/Documents/mo - dokan / backend$ cd mobile_app
bash: cd: mobile_app: No such file or directory
gopal @gopal: ~/Documents/mo - dokan / backend$ cd..
  gopal@gopal: ~/Documents/mo - dokan$ cd mobile_app /
    gopal@gopal: ~/Documents/mo - dokan / mobile_app$ npm run dev
npm error code ENOENT
npm error syscall open
npm error path / home / gopal / Documents / mo - dokan / mobile_app / package.json
npm error errno - 2
npm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open '/home/gopal/Documents/mo-dokan/mobile_app/package.json'
npm error enoent This is related to npm not being able to find a file.
npm error enoent
npm error A complete log of this run can be found in: /home/gopal /.npm / _logs / 2026-07 - 31T14_46_01_717Z - debug - 0.log
gopal @gopal: ~/Documents/mo - dokan / mobile_app$ npm run dev
npm error code ENOENT
npm error syscall open
npm error path / home / gopal / Documents / mo - dokan / mobile_app / package.json
npm error errno - 2
npm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open '/home/gopal/Documents/mo-dokan/mobile_app/package.json'
npm error enoent This is related to npm not being able to find a file.
npm error enoent
npm error A complete log of this run can be found in: /home/gopal /.npm / _logs / 2026-07 - 31T14_47_57_823Z - debug - 0.log
gopal @gopal: ~/Documents/mo - dokan / mobile_app$ 