import mongoose from 'mongoose';

const VariantSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g. '500g', '1kg', 'Full', 'Half'
  costPrice: { type: Number, default: 0 }, // Base cost price entered by merchant
  marginPercentage: { type: Number, default: 10 }, // Platform margin %
  price: { type: Number, required: true }, // Customer selling price = costPrice * (1 + margin/100)
  discountPrice: { type: Number, default: 0 },
  stock: { type: Number, default: 99 }
});

const ProductSchema = new mongoose.Schema({
  store: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: ''
  },
  images: [{
    type: String
  }],
  category: {
    type: String,
    required: true // e.g., 'Groceries', 'Fruits & Vegetables', 'Biryani', 'Painkillers'
  },
  variants: [VariantSchema],
  isPrescriptionRequired: {
    type: Boolean,
    default: false
  },
  foodType: {
    type: String,
    enum: ['veg', 'non-veg', 'egg', 'none'],
    default: 'none' // 'none' for grocery/pharmacy items
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Product = mongoose.model('Product', ProductSchema);
export default Product;
