import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Route imports
import authRoutes from './routes/authRoutes.js';
import storeRoutes from './routes/storeRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import prescriptionRoutes from './routes/prescriptionRoutes.js';
import riderRoutes from './routes/riderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/kalahandi_express';
mongoose.connect(mongoURI)
  .then(() => console.log('MongoDB Connected Successfully to Kalahandi Express Database.'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Socket.io Real-time Rider Tracking
// We will store active rider socket connections
const activeRiders = new Map(); // riderId -> socketId
const customerRooms = new Map(); // orderId -> roomName

io.on('connection', (socket) => {
  console.log(`Socket Connected: ${socket.id}`);

  // Rider joins and shares their profile
  socket.on('rider_online', (data) => {
    const { riderId } = data;
    if (riderId) {
      activeRiders.set(riderId, socket.id);
      console.log(`Rider ${riderId} is now online in WebSockets.`);
    }
  });

  // Rider updates location
  socket.on('update_location', (data) => {
    const { riderId, latitude, longitude, orderId } = data;
    console.log(`Rider ${riderId} location update: [${latitude}, ${longitude}] for order ${orderId}`);

    // Broadcast location to the specific order tracking room
    if (orderId) {
      io.to(`order_${orderId}`).emit('rider_location_changed', {
        riderId,
        latitude,
        longitude
      });
    }
  });

  // Customer joins the order tracking room
  socket.on('track_order', (data) => {
    const { orderId } = data;
    if (orderId) {
      socket.join(`order_${orderId}`);
      console.log(`Socket ${socket.id} joined tracking room order_${orderId}`);
    }
  });

  // Customer leaves the order tracking room
  socket.on('untrack_order', (data) => {
    const { orderId } = data;
    if (orderId) {
      socket.leave(`order_${orderId}`);
      console.log(`Socket ${socket.id} left tracking room order_${orderId}`);
    }
  });

  socket.on('disconnect', () => {
    // Clean up active riders
    for (let [riderId, socketId] of activeRiders.entries()) {
      if (socketId === socket.id) {
        activeRiders.delete(riderId);
        console.log(`Rider ${riderId} disconnected from WebSockets.`);
        break;
      }
    }
    console.log(`Socket Disconnected: ${socket.id}`);
  });
});

// Attach socket server to response object so controller can access it if needed
app.use((req, res, next) => {
  req.io = io;
  next();
});

// REST API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/riders', riderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);
app.use(express.static('public'));

// Base Route - Redirects to Download Page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'download.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Kalahandi Express server is listening on port ${PORT}`);
});
