# Kalahandi Express (mo-dokan) 🚀

A production-ready, full-stack multi-vertical hyper-local e-commerce & delivery ecosystem built for Kalahandi, Odisha (Bhavanipatna, Junagarh, Kesinga, Dharamgarh).

## 🏗️ Architecture & Stack

### 1. Backend REST API & Real-time Server (`/backend`)
- **Tech Stack**: Node.js, Express.js, MongoDB (Mongoose), Socket.io, JWT Auth.
- **Features**:
  - Multi-vertical architecture: Groceries (10-min Blinkit style), Restaurants (Zomato style), Pharmacy (Prescription upload).
  - Real-time GPS location tracking rooms via Socket.io.
  - Coupon & Discount engine.
  - Dynamic commission calculation per merchant.

### 2. Operations Web Admin Panel (`/admin-panel`)
- **Tech Stack**: React 18, Vite, Tailwind CSS, Lucide Icons, Recharts.
- **Features**:
  - **Super Admin Portal**: Platform revenue metrics, merchant onboarding approvals, platform-wide order monitoring.
  - **Merchant / Shop Owner Portal**: Store inventory manager, order pipeline (placed, preparing, out for delivery), analytics.

### 3. Mobile Application (`/mobile_app`)
- **Tech Stack**: Flutter 3.x, Provider state management, Shared Preferences.
- **Features**:
  - **Customer View**: Location selector (Bhavanipatna, Junagarh, Kesinga), category filters, product catalog bottom sheets, prescription upload, cart checkout (COD / UPI), live delivery tracker.
  - **Rider / Driver View**: Online/Offline availability toggle, assigned task queue, earnings & delivery stats, order state updater (*Picked Up*, *Delivered*).

---

## ⚡ Quick Start Guide

### 1. Backend API & Seeding
```bash
cd backend
npm install
# Seed initial demo data (Users, Stores, Products, Coupons)
npm run seed

# Start server (runs on http://localhost:5000)
npm run dev
```

### 2. Admin Panel Web Portal
```bash
cd admin-panel
npm install
# Start web app (runs on http://localhost:3000)
npm run dev
```

### 3. Flutter Mobile App
```bash
cd mobile_app
flutter run
```

---

## 🔑 Demo Credentials

| Role | Phone | Password / OTP | Access |
|---|---|---|---|
| **Super Admin** | `9999999999` | `admin123` or OTP `123456` | Admin Web Portal & Mobile |
| **Shop Owner / Merchant** | `8888888888` | `merchant123` or OTP `123456` | Merchant Web Portal & Mobile |
| **Delivery Rider** | `7777777777` | `rider123` or OTP `123456` | Rider Mobile App |
| **Customer** | `6666666666` | `customer123` or OTP `123456` | Customer Mobile App |
