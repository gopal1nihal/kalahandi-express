import mongoose from 'mongoose';

const StoreSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['food', 'grocery', 'pharmacy'], required: true },
  address: { type: String, required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  isApproved: { type: Boolean, default: false },
  bankDetails: {
    accountNumber: { type: String },
    ifsc: { type: String },
    upiId: { type: String }
  },
  razorpayAccountId: { type: String },
  commissionRate: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

StoreSchema.index({ location: '2dsphere' });

const Store = mongoose.model('Store', StoreSchema);
export default Store;
