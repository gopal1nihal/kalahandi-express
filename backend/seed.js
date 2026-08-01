import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Store from './models/Store.js';
import Product from './models/Product.js';
import Coupon from './models/Coupon.js';

dotenv.config();

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/kalahandi_express';

async function seedDatabase() {
  try {
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Store.deleteMany({});
    await Product.deleteMany({});
    await Coupon.deleteMany({});

    console.log('Cleared old collection data.');

    // 1. Seed Users
    const adminUser = await User.create({
      phone: '9999999999',
      password: 'admin123',
      name: 'Kalahandi Express Admin',
      email: 'admin@kalahandiexpress.com',
      role: 'admin',
      isVerified: true
    });

    const merchantUser = await User.create({
      phone: '8888888888',
      password: 'merchant123',
      name: 'Ramesh Sahu (Store Owner)',
      email: 'ramesh@manikeswarimart.com',
      role: 'merchant',
      isVerified: true
    });

    const riderUser = await User.create({
      phone: '7777777777',
      password: 'rider123',
      name: 'Bikash Kumar (Delivery Partner)',
      email: 'bikash@kalahandiexpress.com',
      role: 'rider',
      isVerified: true
    });

    const customerUser = await User.create({
      phone: '6666666666',
      password: 'customer123',
      name: 'Savitri Panda',
      email: 'savitri@gmail.com',
      role: 'customer',
      isVerified: true
    });

    console.log('Seeded initial users.');

    // 2. Seed Stores
    const groceryStore = await Store.create({
      owner: merchantUser._id,
      name: 'Blinkit Kalahandi Express Store',
      type: 'grocery',
      description: '10-Minute Express Groceries, fresh vegetables & daily staples',
      address: 'Bhavanipatna Chowk, Kalahandi',
      location: { type: 'Point', coordinates: [83.12, 20.08] },
      phone: '9876543210',
      commissionPercentage: 8,
      isOpen: true,
      rating: 4.8,
      deliveryTimeEstimation: '10-15 mins'
    });

    const restaurantStore = await Store.create({
      owner: merchantUser._id,
      name: 'Royal Odisha Biryani & Dhaba',
      type: 'restaurant',
      description: 'Authentic Kalahandi spices, biryani & handi mutton',
      address: 'Junagarh Road, Bhavanipatna',
      location: { type: 'Point', coordinates: [83.14, 20.09] },
      phone: '9876543211',
      commissionPercentage: 12,
      isOpen: true,
      rating: 4.6,
      deliveryTimeEstimation: '20-30 mins'
    });

    const pharmacyStore = await Store.create({
      owner: merchantUser._id,
      name: 'Durga Medical & Jana Aushadhi',
      type: 'pharmacy',
      description: 'Genuine medicines, health supplements & prescription upload',
      address: 'Station Road, Kesinga, Kalahandi',
      location: { type: 'Point', coordinates: [83.22, 20.20] },
      phone: '9876543212',
      commissionPercentage: 5,
      isOpen: true,
      rating: 4.9,
      deliveryTimeEstimation: '15-20 mins'
    });

    console.log('Seeded initial stores.');

    // 3. Seed Products
    await Product.create([
      {
        store: groceryStore._id,
        name: 'Premium Kalahandi Basmati Rice',
        description: 'Long grain extra aromatic premium rice harvested locally in Kalahandi',
        category: 'Atta, Rice & Dal',
        variants: [
          { name: '1 kg', price: 110, discountPrice: 95, stock: 100 },
          { name: '5 kg', price: 520, discountPrice: 460, stock: 40 }
        ],
        foodType: 'none',
        isActive: true
      },
      {
        store: groceryStore._id,
        name: 'Fresh Cow Milk (Amul / OMFED)',
        description: 'Fresh pasteurized tone milk 500ml pouch',
        category: 'Milk & Dairy',
        variants: [
          { name: '500ml', price: 28, discountPrice: 28, stock: 150 }
        ],
        foodType: 'veg',
        isActive: true
      },
      {
        store: restaurantStore._id,
        name: 'Special Odisha Chicken Biryani',
        description: 'Fragrant aromatic biryani rice served with 2 chicken pieces, raita & gravy',
        category: 'Main Course',
        variants: [
          { name: 'Half Plate', price: 150, discountPrice: 135, stock: 30 },
          { name: 'Full Plate', price: 240, discountPrice: 215, stock: 25 }
        ],
        foodType: 'non-veg',
        isActive: true
      },
      {
        store: pharmacyStore._id,
        name: 'Paracetamol 650mg Tablets',
        description: 'Effective fever and pain reliever (Strip of 15 tablets)',
        category: 'OTC Medicines',
        variants: [
          { name: '1 Strip (15 tabs)', price: 32, discountPrice: 28, stock: 200 }
        ],
        isPrescriptionRequired: false,
        foodType: 'none',
        isActive: true
      }
    ]);

    console.log('Seeded initial products.');

    // 4. Seed Coupons
    await Coupon.create({
      code: 'KALAHANDI20',
      description: '20% discount on order value above Rs. 200',
      discountType: 'percentage',
      value: 20,
      minOrderAmount: 200,
      maxDiscount: 100,
      expiryDate: new Date('2030-12-31'),
      isActive: true
    });

    console.log('Seeded initial coupons.');
    console.log('DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seedDatabase();
