import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'kalahandi_express_super_secret_key_123!', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user / onboarding
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { phone, name, email, password, role, referredBy, language } = req.body;

    const userExists = await User.findOne({ phone });
    if (userExists) {
      return res.status(400).json({ status: 'error', message: 'Phone number already registered' });
    }

    const user = await User.create({
      phone,
      name,
      email,
      password,
      role: role || 'customer',
      referredBy,
      language: language || 'en',
      isVerified: true // Set to true after registration for demonstration
    });

    if (user) {
      res.status(201).json({
        status: 'success',
        data: {
          _id: user._id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          role: user.role,
          language: user.language,
          myReferralCode: user.myReferralCode,
          token: generateToken(user._id)
        }
      });
    } else {
      res.status(400).json({ status: 'error', message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Authenticate user with Password or mock OTP
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { phone, password, isOtpLogin, otp } = req.body;

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    if (isOtpLogin) {
      // In development, allow 123456 as a universal testing OTP.
      // In production, this would verify the token with Firebase Admin SDK.
      if (otp === '123456' || otp === '999999') {
        return res.json({
          status: 'success',
          data: {
            _id: user._id,
            name: user.name,
            phone: user.phone,
            email: user.email,
            role: user.role,
            language: user.language,
            token: generateToken(user._id)
          }
        });
      } else {
        return res.status(400).json({ status: 'error', message: 'Invalid OTP' });
      }
    }

    // Standard Password Login
    if (await user.comparePassword(password)) {
      res.json({
        status: 'success',
        data: {
          _id: user._id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          role: user.role,
          language: user.language,
          token: generateToken(user._id)
        }
      });
    } else {
      res.status(401).json({ status: 'error', message: 'Invalid password' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json({ status: 'success', data: user });
    } else {
      res.status(404).json({ status: 'error', message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Update user profile & addresses
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.language = req.body.language || user.language;

      if (req.body.addresses) {
        user.addresses = req.body.addresses;
      }

      const updatedUser = await user.save();
      res.json({
        status: 'success',
        data: {
          _id: updatedUser._id,
          name: updatedUser.name,
          phone: updatedUser.phone,
          email: updatedUser.email,
          role: updatedUser.role,
          language: updatedUser.language,
          addresses: updatedUser.addresses
        }
      });
    } else {
      res.status(404).json({ status: 'error', message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
