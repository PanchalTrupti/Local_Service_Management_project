# 🚀 COMPLETE SETUP & TROUBLESHOOTING GUIDE

## ✅ Issue Fixed: Login/Register pages not redirecting to Dashboard

### Problem
- User signs in or registers, but page went black
- Dashboard was not loading after auth
- Location: redirect after login was going to `/` instead of `/dashboard`

### Solution Applied
1. **Login.jsx**: Changed redirect from `/` to `/dashboard`
2. **Register.jsx**: Changed redirect from `/` to `/dashboard`
3. **Dashboard.jsx**: Already has proper role-based rendering (Customer/Provider/Admin)
4. **ProtectedRoute.jsx**: Already has verification + loading spinner + role checks
5. **App.jsx**: Added `/unauthorized` route for access denied cases
6. **Unauthorized.jsx**: Created new page for forbidden access

---

## 🎯 Quick Start Commands

### Backend Setup
```bash
cd backend
npm install
npm run dev
# Should print: Server running on port 5000
```

### Frontend Setup (new terminal)
```bash
cd frontend
npm install
npm run dev
# Should print: ➜  Local:   http://localhost:3001/
```

---

## 🧪 Test the Complete Flow

### Step 1: Register as Customer
1. Go to `http://localhost:3001/register`
2. Choose **"Customer"** role
3. Fill form: name, email, password
4. Submit
5. **EXPECTED**: Automatically redirect to `/dashboard` with Customer view

### Step 2: Register as Provider
1. Go to `http://localhost:3001/register`
2. Choose **"Provider"** role
3. Fill form: name, email, password
4. Submit
5. **EXPECTED**: Automatically redirect to `/dashboard` with Provider form to add services

### Step 3: Login
1. Go to `http://localhost:3001/login`
2. Use any registered email + password
3. Submit
4. **EXPECTED**: Automatically redirect to `/dashboard`

### Step 4: Dashboard Verification
- **Customer Dashboard**: Shows "Your Bookings" section
- **Provider Dashboard**: Shows "Publish New Service" form + "Assigned Bookings"
- **Admin Dashboard**: Shows "System Users" + "All Bookings"

---

## 🛠️ If Still Black Page

### Check 1: Verify Backend is Running
```bash
curl http://localhost:5000/
# Should respond: "Local Service Management API"
```

### Check 2: Check Browser Console (F12)
- Look for red errors
- Look for network failures (404, 500)
- Common issue: API base URL wrong in `.env`

### Check 3: Verify `.env` files exist
```bash
# Backend
cat backend/.env
# Output should show:
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/local_service_management
# JWT_SECRET=supersecretkey

# Frontend
cat frontend/.env
# Output should show:
# VITE_API_BASE=http://localhost:5000/api
```

### Check 4: Clear Local Storage + Hard Refresh
1. Press `F12` → Application tab
2. Clear `localStorage`
3. Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

---

## 🔐 Authentication Flow Explained

```
Register/Login
    ↓
POST /api/auth/register or /api/auth/login
    ↓
Backend validates + creates JWT token
    ↓
Frontend saves token + user in localStorage
    ↓
Navbar updates automatically
    ↓
Redirect to /dashboard
    ↓
ProtectedRoute checks localStorage
    ↓
Dashboard renders based on user.role
```

---

## 📊 Dashboard Roles

### Customer
- Sees: "Your Bookings"
- Can: book services, review services

### Provider
- Sees: "Publish New Service" form
- Sees: "Assigned Bookings"
- Can: create services, update booking status

### Admin
- Sees: "System Users"
- Sees: "All Bookings"
- Can: manage all data

---

## 🚨 Common Errors & Fixes

### Error: "Bearer not found"
**Cause**: Token not being sent to backend
**Fix**: Check `frontend/src/services/api.js` → Axios interceptor exists

### Error: "Invalid credentials"
**Cause**: Backend cannot find user or password mismatch
**Fix**: Make sure user is registered first, then login with correct email/password

### Error: "MongoDB connection error"
**Cause**: MongoDB is not running locally
**Fix**: Start MongoDB locally OR change `MONGODB_URI` in `.env` to valid URI

### Error: "Port 5000 already in use"
**Cause**: Another process is using that port
**Fix**: Change `PORT` in `backend/.env` to different port (e.g., 5001)

---

## ✨ Features Implemented

✅ Register (Customer/Provider)
✅ Login + JWT
✅ Role-based dashboards
✅ Service creation (Provider)
✅ Booking system (Customer)
✅ Payment integration (mock)
✅ Review system
✅ Admin panel
✅ Dark mode
✅ Loading states
✅ Toast notifications
✅ Responsive design
✅ 3D animations (Framer Motion)

---

## 📞 Support Checklist

Before asking for help, verify:
- [ ] Backend running on 5000
- [ ] Frontend running on 3001
- [ ] `.env` files created with correct values
- [ ] Browser console shows no errors
- [ ] MongoDB is accessible (if using local)
- [ ] Network tab shows 200 responses for API calls
- [ ] localStorage has token + user after login

---

## 🎉 You're all set!

Navigate to `http://localhost:3001/` and enjoy your Local Service Management System!
