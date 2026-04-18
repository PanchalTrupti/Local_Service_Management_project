# 🚀 QUICK START GUIDE - Get Running in 5 Minutes

## Current Status ✅
- ✅ All code fixes applied
- ✅ Backend running on port 5000
- ✅ Frontend running on port 3000
- ✅ MongoDB connected
- ✅ Ready to test

---

## Step 1: Verify Servers Are Running (30 seconds)

### Check if already running:
```powershell
netstat -ano | findstr ":3000"
netstat -ano | findstr ":5000"
```

**Expected:** Should see at least one line for each port

### If ports are free, start servers:

**Terminal 1 - Backend:**
```powershell
cd backend
node server.js
```

Expected output:
```
✅ MongoDB Connected
Server running on port 5000
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

Expected output:
```
VITE v5.4.21 ready in 316 ms
➜  Local:   http://localhost:3000/
```

---

## Step 2: Open the App (10 seconds)

1. Open your browser (Chrome, Firefox, Safari, Edge)
2. Go to **http://localhost:3000/**
3. You should see:
   - LocalService logo and navbar
   - "Find the Perfect Local Service" heading
   - Search bar and category buttons
   - Service cards below

**If blank screen:**
- Press **Ctrl+Shift+R** (hard refresh)
- Clear cache: F12 → Application → Clear All → Refresh

---

## Step 3: Test Registration (1 minute)

1. Click **"Get Started"** button (top right)
2. Select role: **Customer** (for this test)
3. Fill the form:
   ```
   Full Name:  Test User
   Email:      testuser@example.com
   Password:   TestPass123  (must be 8+ chars, uppercase, lowercase, number)
   ```
4. Click **"Create Account"**

**Expected result:**
- ✅ Green toast: "Welcome to the community, Test User!"
- ✅ Redirect to Dashboard
- ✅ Navbar shows "Hi, Test User" instead of Login button

**If error "Register Failed":**
- Check browser console (F12 → Console) for error message
- Verify backend is running (port 5000)
- Try a different email (might already exist)
- Verify password format: 8+ chars, uppercase, lowercase, number

---

## Step 4: Test Login (1 minute)

1. Click **"Logout"** button (if still logged in)
2. Click **"Login"** in navbar
3. Fill the form:
   ```
   Email:      testuser@example.com
   Password:   TestPass123
   ```
4. Click **"Sign In"**

**Expected result:**
- ✅ Green toast: "Welcome back, Test User!"
- ✅ Redirect to Dashboard
- ✅ Navbar shows user name

**If error "Invalid credentials":**
- Double-check email and password match registration
- Make sure you registered first (Step 3)
- Check backend console for any errors

---

## Step 5: Test Dark Mode (30 seconds)

1. Click the **Moon icon** in navbar (top right)
2. See background change to dark colors
3. All text should remain readable
4. Click **Sun icon** to switch back to light mode

**Expected result:**
- ✅ Dark mode CSS applies correctly
- ✅ Colors change smoothly
- ✅ No lag or visual glitches

---

## Step 6: Explore Dashboard (1 minute)

After logging in, you should see the Dashboard with:
- **Your role:** Customer/Provider/Admin
- **Your info:** Name and email
- **Actions:** Based on your role

**As Customer, you can:**
- Browse services (click "Services" in navbar)
- Search services (home page)
- Book services
- View bookings

**As Provider, you can:**
- Create new services
- View your services
- View incoming bookings
- Check reviews

---

## Troubleshooting

### Issue: Blank Screen
1. Hard refresh: **Ctrl+Shift+R**
2. Clear cache: **F12 → Application → Clear All**
3. Refresh page: **F5**

### Issue: "Cannot connect to API" or "Network Error"
1. Check backend is running: `node server.js` in backend folder
2. Check port 5000 is free: `netstat -ano | findstr ":5000"`
3. Check MongoDB is running (should be if backend started without error)

### Issue: "Invalid Credentials" on Login
1. Make sure you registered first (Step 3)
2. Double-check email and password match
3. Try registering with a different email

### Issue: "Register Failed"
1. Check backend terminal for error message
2. Verify password format: 8+ chars, uppercase, lowercase, number
3. Try a different email address
4. Check browser console (F12) for more details

### Issue: Servers Won't Start
```powershell
# Kill old process on port 5000
netstat -ano | findstr ":5000"
Stop-Process -Id XXXX -Force

# Try starting again
cd backend
node server.js
```

---

## What to Test Next

✅ **Basic Flow** (Completed above)
- Register new account
- Login with credentials
- View dashboard
- Toggle dark mode

✅ **Service Management** (10 minutes)
- As Provider: Create a service (if logged in as provider)
- As Customer: View services on home page
- Search for services by keyword
- Filter by category

✅ **Advanced Features** (Optional)
- Create booking (as customer)
- Cancel booking
- Post review (after booking completed)
- View provider ratings

---

## Key Commands Reference

```powershell
# Start Backend
cd backend
node server.js

# Start Frontend
cd frontend
npm run dev

# Kill process on port 5000
netstat -ano | findstr ":5000"
Stop-Process -Id XXXX -Force

# Check if ports are free
netstat -ano | findstr ":3000"
netstat -ano | findstr ":5000"
```

---

## Files That Were Fixed

| File | Issue | Status |
|------|-------|--------|
| `frontend/src/index.css` | CSS dark mode selector | ✅ FIXED |
| `frontend/src/pages/Login.jsx` | Invalid React prop | ✅ FIXED |
| `frontend/src/services/api.js` | Missing API function | ✅ ADDED |

---

## Default Test Account

If you want to quickly test an existing account, use:
```
Email:    test@example.com
Password: TestPass123
```

(You'll need to create this account first through registration)

---

## Next Steps

After confirming the app works:

1. **Read Detailed Docs:**
   - `TESTING_GUIDE.md` - Complete test scenarios
   - `TECHNICAL_DEEP_DIVE.md` - How everything works

2. **Explore Features:**
   - Create multiple test accounts
   - Test as customer and provider
   - Test all CRUD operations

3. **Before Production:**
   - Add HTTPS/SSL
   - Use environment variables for secrets
   - Add more validation and error handling
   - Test with multiple users
   - Deploy to server

---

## Still Having Issues?

1. **Check browser console:** F12 → Console → Look for red errors
2. **Check network tab:** F12 → Network → Check API responses
3. **Check backend log:** Look at terminal where `node server.js` is running
4. **Check MongoDB:** If backend won't start, MongoDB might not be running

---

**Status:** ✅ READY TO TEST
**Frontend:** http://localhost:3000/
**Backend:** http://localhost:5000/
**Next:** Follow Steps 1-6 above, then read TESTING_GUIDE.md for detailed tests
