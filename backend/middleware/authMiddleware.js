import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kalahandi_express_super_secret_key_123!');
      
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ status: 'error', message: 'User not found' });
      }
      
      if (!user.isActive) {
        return res.status(403).json({ status: 'error', message: 'User account has been deactivated' });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Token verification error:', error);
      return res.status(401).json({ status: 'error', message: 'Not authorized, token failed' });
    }
  } else {
    return res.status(401).json({ status: 'error', message: 'Not authorized, no token provided' });
  }
};
