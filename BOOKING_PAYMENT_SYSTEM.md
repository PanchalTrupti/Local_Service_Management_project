# Booking & Payment System - Complete Implementation

## Overview
This document outlines the complete booking and payment system with provider acceptance/rejection and refund functionality.

## Features Implemented

### 1. **Booking Workflow**

#### Step 1: Customer Creates Booking
- Customer selects a service and date/time
- **NEW**: Customer selects payment method: Online, Card, or Cash
- System creates booking with status: `pending`

#### Step 2: Provider Reviews & Responds
- Provider sees pending bookings in dashboard
- Provider can:
  - **Accept**: Booking status changes to `confirmed`
  - **Reject**: Booking status changes to `rejected` with optional reason

#### Step 3: Payment Processing
- **Online/Card Payment**: Processed immediately during booking
  - If provider accepts → payment captured
  - If provider rejects → payment refunded automatically
  
- **Cash Payment**: Payment is collected later
  - Booking marked as `pending` until provider accepts
  - Provider can accept/reject before service date

#### Step 4: Refund on Rejection
- If provider rejects booking → automatic full refund
- Refund transaction ID generated
- Customer notified with refund status
- Refund amount: Full service price

---

## Database Schema Updates

### Booking Model Changes
```javascript
{
  providerResponse: 'pending' | 'accepted' | 'rejected',
  paymentMethod: 'online' | 'card' | 'cash',
  refundStatus: 'pending' | 'processed' | 'failed',
  refundAmount: Number,
  refundProcessedAt: Date,
  rejectionReason: String,
  updatedAt: Date  // Tracks last update
}
```

### Payment Model Changes
```javascript
{
  paymentMethod: 'online' | 'card' | 'cash',
  refundTransactionId: String,
  refundedAt: Date,
  status: 'pending' | 'success' | 'failed' | 'refunded'
}
```

---

## API Endpoints

### Booking Endpoints

#### 1. Create Booking
```
POST /api/bookings
Headers: Authorization: Bearer <token>
Body:
{
  serviceId: String,
  date: String (ISO),
  paymentMethod: 'online' | 'card' | 'cash'
}
Response:
{
  booking: { _id, status, providerResponse, paymentMethod, ... },
  payment: { _id, status, paymentMethod, ... }
}
```

#### 2. Accept Booking (Provider)
```
PUT /api/bookings/:id/accept
Headers: Authorization: Bearer <provider-token>
Response:
{
  message: 'Booking accepted successfully',
  booking: { _id, status: 'confirmed', providerResponse: 'accepted', ... }
}
```

#### 3. Reject Booking (Provider)
```
PUT /api/bookings/:id/reject
Headers: Authorization: Bearer <provider-token>
Body:
{
  rejectionReason: 'Optional reason text'
}
Response:
{
  message: 'Booking rejected and refund processed',
  booking: { _id, status: 'rejected', paymentStatus: 'refunded', ... },
  refundInfo: {
    status: 'processed',
    amount: 1500,
    reason: 'Rejection reason'
  }
}
```

#### 4. Cancel Booking (Customer)
```
PUT /api/bookings/:id/cancel
Headers: Authorization: Bearer <customer-token>
Response:
{
  message: 'Booking cancelled successfully',
  booking: { _id, status: 'cancelled', ... }
}
```

### Payment Endpoints

#### 1. Create/Update Payment
```
POST /api/payment/create
Headers: Authorization: Bearer <token>
Body:
{
  bookingId: String,
  token: String (null for cash),
  paymentMethod: 'online' | 'card' | 'cash'
}
Response:
{
  message: 'Payment initiated with [method] method',
  payment: { _id, status, method, ... },
  booking: { _id, paymentStatus, ... },
  paymentDetails: { method, amount, status }
}
```

---

## Frontend Components

### 1. Payment Method Selection (ServiceDetails.jsx)
- Located in booking form
- Three options: Online, Card, Cash
- Visual indicators for each method
- Integrated with handleBooking function

**Usage:**
```javascript
<PaymentMethodSelector 
  selected={paymentMethod}
  onChange={setPaymentMethod}
/>
```

### 2. BookingStatus Component
- Displays customer's booking status
- Shows provider response status
- Payment information
- Refund details if applicable
- Real-time updates (5-second polling)

**Props:**
```javascript
<BookingStatus bookingId={bookingId} />
```

### 3. ProviderBookings Component
- Shows pending bookings for providers
- Accept/Reject buttons
- Rejection reason input
- Real-time updates

**Usage:**
```javascript
<ProviderBookings />
```

---

## Payment Flow Diagrams

### Online/Card Payment Flow
```
Customer Booking
    ↓
Select Online/Card Payment
    ↓
Process Payment (Immediate)
    ↓
Booking Status: Pending Provider Response
    ↓
Provider Accepts → Status: Confirmed ✓
    ↓
Provider Rejects → Refund Initiated
    ↓
Refund Processed → Status: Refunded
```

### Cash Payment Flow
```
Customer Booking
    ↓
Select Cash Payment
    ↓
Booking Created (No payment yet)
    ↓
Booking Status: Pending Provider Response
    ↓
Provider Accepts → Status: Confirmed (Cash pending)
    ↓
Provider Rejects → Status: Rejected (No refund needed)
    ↓
On Service Day → Cash collected from customer
```

---

## Status Mapping

### Booking Status
- `pending` - Waiting for provider response
- `confirmed` - Provider accepted
- `in_progress` - Service in progress
- `completed` - Service completed
- `cancelled` - Customer cancelled
- `rejected` - Provider rejected

### Provider Response
- `pending` - Awaiting provider action
- `accepted` - Provider accepted booking
- `rejected` - Provider declined booking

### Payment Status
- `pending` - Payment not yet processed
- `paid` - Payment successfully processed
- `failed` - Payment processing failed
- `refunded` - Payment refunded to customer

---

## Error Handling

### Common Errors

1. **Invalid Payment Method**
   ```
   HTTP 400
   { message: 'Invalid payment method' }
   ```

2. **Booking Already Responded**
   ```
   HTTP 400
   { message: 'Booking already accepted' }
   ```

3. **Payment Verification Failed**
   ```
   HTTP 400
   { message: 'Payment failed - token missing' }
   ```

4. **Unauthorized Action**
   ```
   HTTP 403
   { message: 'Forbidden' }
   ```

---

## Testing the System

### Test Scenario 1: Online Payment Accept
1. Create booking with Online payment
2. System: Payment captured
3. Provider accepts booking
4. Result: Booking confirmed, Payment successful

### Test Scenario 2: Card Payment Rejection
1. Create booking with Card payment
2. System: Card charged
3. Provider rejects booking
4. System: Automatic refund processed
5. Result: Booking rejected, Refund issued

### Test Scenario 3: Cash Payment Accept
1. Create booking with Cash payment
2. System: No payment charged yet
3. Provider accepts booking
4. Result: Booking confirmed, Cash to be collected

### Test Scenario 4: Cash Payment Rejection
1. Create booking with Cash payment
2. Provider rejects booking
3. Result: Booking rejected, No refund (no payment)

---

## Security Considerations

1. **Token Validation**
   - All endpoints require authentication
   - Provider can only accept/reject own bookings
   - Customer can only see own bookings

2. **Payment Integrity**
   - Transaction IDs generated server-side
   - Refund transaction IDs unique
   - Payment status verified before operations

3. **Authorization Checks**
   - Provider role verification for accept/reject
   - Customer verification for cancel
   - Admin override capability maintained

---

## Future Enhancements

1. **Advanced Refund Rules**
   - Partial refunds based on cancellation time
   - Refund policies per service
   - Automatic refund delays

2. **Payment Gateway Integration**
   - Razorpay integration for online payments
   - Stripe for card payments
   - UPI payment option

3. **Notifications**
   - SMS/Email on booking status change
   - Refund notification with reference
   - Provider notification for new bookings

4. **Analytics**
   - Booking acceptance/rejection rates
   - Payment method preferences
   - Refund statistics

---

## Deployment Checklist

- [ ] Database migrations run
- [ ] Environment variables updated
- [ ] API endpoints tested
- [ ] Frontend components integrated
- [ ] Error messages verified
- [ ] Payment workflows tested
- [ ] Refund logic verified
- [ ] Authorization tests passed
- [ ] Real-time updates working
- [ ] Production deployment ready

---
