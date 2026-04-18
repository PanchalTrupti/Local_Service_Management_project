# Integration Guide - Booking & Payment System

## 📋 Integration Checklist

### Frontend Integration

#### 1. Update Dashboard Components
Add to your Dashboard/Provider Dashboard:
```jsx
import ProviderBookings from '../components/ProviderBookings';

// In your dashboard JSX:
<ProviderBookings />
```

#### 2. Add Booking Status Tracking
In customer dashboard:
```jsx
import BookingStatus from '../components/BookingStatus';

// Display after booking:
<BookingStatus bookingId={lastBookingId} />
```

#### 3. Verify ServiceDetails.jsx
- Payment method selection UI is already added
- Just ensure the component imports are correct
- Test payment method selection

### Backend Verification

#### 1. Test API Endpoints
```bash
# Test create booking with payment method
curl -X POST http://localhost:5000/api/bookings \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": "service_id",
    "date": "2026-04-15",
    "paymentMethod": "online"
  }'

# Test provider accept
curl -X PUT http://localhost:5000/api/bookings/<booking_id>/accept \
  -H "Authorization: Bearer <provider_token>"

# Test provider reject with refund
curl -X PUT http://localhost:5000/api/bookings/<booking_id>/reject \
  -H "Authorization: Bearer <provider_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "rejectionReason": "Not available on that date"
  }'

# Test payment
curl -X POST http://localhost:5000/api/payment/create \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "bookingId": "booking_id",
    "token": "payment_token",
    "paymentMethod": "online"
  }'
```

#### 2. Verify Database
```javascript
// Check Booking model
db.bookings.findOne({ _id: ObjectId("...") })

// Should show:
{
  _id: ObjectId("..."),
  customer: ObjectId("..."),
  provider: ObjectId("..."),
  service: ObjectId("..."),
  date: ISODate("2026-04-15T10:00:00Z"),
  status: "pending",           // or "confirmed", "rejected"
  paymentStatus: "paid",       // or "pending", "refunded"
  paymentMethod: "online",     // or "card", "cash"
  providerResponse: "pending", // or "accepted", "rejected"
  refundStatus: "pending",     // or "processed"
  refundAmount: 0,
  totalAmount: 1500,
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}

// Check Payment record
db.payments.findOne({ booking: ObjectId("...") })

// Should show:
{
  _id: ObjectId("..."),
  booking: ObjectId("..."),
  amount: 1500,
  status: "success",           // or "pending", "failed", "refunded"
  paymentMethod: "online",
  transactionId: "txn_1234567890",
  refundTransactionId: "refund_1234567890",
  createdAt: ISODate("..."),
  refundedAt: ISODate("...")
}
```

---

## 🔄 Complete User Flow

### Customer Flow
```
1. Navigate to Services
2. Select a Service → Click Service Card
3. ServiceDetails Page Loads
4. Fill in:
   - Select Date (calendar)
   - Select Time Slot
   - ⭐ SELECT PAYMENT METHOD (NEW!)
   - Review Total Amount
5. Click "Book & Pay Securely"
6. Payment Processed (if online/card)
7. Redirected to Booking Status
8. Wait for Provider Response
   - Real-time updates every 5 seconds
   - See status change when provider accepts/rejects
9. If Rejected:
   - See refund confirmation
   - Amount returned to account
```

### Provider Flow
```
1. Login as Provider
2. Navigation → Dashboard
3. See "Pending Bookings" section (NEW!)
4. View booking details:
   - Customer name & contact
   - Service date & time
   - Payment amount & method
   - Payment status
5. Two Options:
   ✓ Accept Booking
     - Status → Confirmed
     - Payment captured
   ✗ Reject Booking
     - Enter reason (optional)
     - Automatic refund initiated
     - Customer notified
6. Rejected bookings show refund details
```

---

## 🧪 Test Scenarios

### Scenario 1: Online Payment - Accept
```
1. Customer books with "Online" payment
2. System: Payment captured (₹1500)
3. Provider: Accepts booking
4. Result: ✓ Status = Confirmed
         ✓ Payment = Paid
         ✓ Provider gets booking
```

### Scenario 2: Card Payment - Reject
```
1. Customer books with "Card" payment
2. System: Card charged (₹1500)
3. Provider: Rejects with reason "Busy"
4. Result: ✓ Status = Rejected
         ✓ Payment = Refunded
         ✓ Customer gets full refund
         ✓ Refund ID generated
```

### Scenario 3: Cash Payment - Accept
```
1. Customer books with "Cash" payment
2. System: No payment charged yet
3. Provider: Accepts booking
4. Result: ✓ Status = Confirmed
         ✓ Payment Status = Pending
         ✓ Cash to collect on service day
```

### Scenario 4: Cash Payment - Reject
```
1. Customer books with "Cash" payment
2. System: No payment charged
3. Provider: Rejects booking
4. Result: ✓ Status = Rejected
         ✓ No refund needed
         ✓ Customer notified
```

---

## ⚠️ Important Notes

1. **Payment Methods Behavior**
   - Online/Card: Charged immediately
   - Cash: No charge, collected later

2. **Refund Flow**
   - Only triggered on provider rejection
   - Full amount refunded
   - Transaction ID recorded

3. **Real-time Updates**
   - BookingStatus polling: 5 seconds
   - ProviderBookings polling: 5 seconds
   - Adjust intervals in components if needed

4. **Authorization**
   - Provider can only accept/reject their own bookings
   - Customer can only see their own bookings
   - Admin can override all operations

---

## 🆘 Troubleshooting

### Issue: Payment method not showing
**Solution:** Clear browser cache, ensure ServiceDetails.jsx is updated

### Issue: Provider accept/reject not working
**Solution:** 
- Check authorization token is valid
- Ensure user is logged in as provider
- Check network tab for API errors

### Issue: Refund not processed
**Solution:**
- Verify payment status is "paid" before rejecting
- Check booking exists in database
- Review error logs

### Issue: Real-time updates not showing
**Solution:**
- Check browser console for errors
- Verify API responses
- Increase polling interval if needed

---

## 📱 Dashboard Components Location

### Customer Dashboard
```
Dashboard.jsx
├── My Bookings Section
│   └── <BookingStatus bookingId={id} />
└── Booking History
```

### Provider Dashboard
```
Dashboard.jsx (Provider Role)
├── Pending Bookings Section (NEW!)
│   └── <ProviderBookings />
└── Accepted Bookings
└── Past Bookings
```

---

## 🚀 Deployment Steps

1. **Update Backend Models**
   - ✓ Already done in Booking.js
   - ✓ Already done in Payment.js

2. **Update Controllers**
   - ✓ Already done in bookingController.js
   - ✓ Already done in paymentController.js

3. **Update Routes**
   - ✓ Already done in routes/bookings.js
   - ✓ Already done in routes/payment.js

4. **Update Frontend**
   - ✓ Already done in ServiceDetails.jsx
   - ✓ Already created BookingStatus.jsx
   - ✓ Already created ProviderBookings.jsx

5. **Test All Features**
   - [ ] Create booking with each payment method
   - [ ] Test provider accept
   - [ ] Test provider reject
   - [ ] Verify refund on rejection
   - [ ] Check real-time updates

6. **Deploy to Production**
   - [ ] Run database migrations
   - [ ] Deploy backend changes
   - [ ] Deploy frontend changes
   - [ ] Test in production
   - [ ] Monitor logs

---

## 📊 Booking Status Diagram

```
┌─────────────────────────────────────┐
│ CUSTOMER CREATES BOOKING            │
│ (Selects payment method)            │
└──────────────┬──────────────────────┘
               │
        ┌──────┴──────┐
        │ Payment?    │
        └──────┬──────┘
         Online/Card │
               │     └─→ Cash (Pending)
         (Captured) │
               │     │
               ▼     ▼
    ┌──────────────────────────┐
    │ PROVIDER RECEIVES REQUEST │
    │ providerResponse: pending │
    └──────────────┬───────────┘
         ┌────────┴────────┐
         │                 │
      Accept           Reject
         │                 │
    Confirmed         Refund
         │           Initiated
         │                 │
         ▼                 ▼
    In Progress    Refunded
         │                 │
         ▼                 ▼
      Completed       ENDED
```

---

**Ready for Integration! 🎉**
