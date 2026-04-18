# Local Service Management System (MERN)

## Overview
Full-stack project with authentication, service exploration, booking, payment mock, status workflow, and reviews.

## Tech stack
- MongoDB
- Express.js
- React.js (Vite)
- Node.js
- Tailwind CSS

## Folder structure
- `backend/`: Express API
- `frontend/`: React app

## Setup
### 1) Backend
```bash
cd backend
npm install
cp .env.example .env
# update .env values
npm run dev
```

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3) Seed or manual register
- Register user at `/register`
- Roles: `customer`, `provider`, `admin`

## Backend API Endpoints
- POST `/api/auth/register` {name,email,password,role}
- POST `/api/auth/login` {email,password}
- GET `/api/auth/profile` (auth)

### Services
- GET `/api/services?q=&category=` (public)
- GET `/api/services/:id`
- POST `/api/services` (provider/admin)
- PUT `/api/services/:id` (provider/admin)
- DELETE `/api/services/:id` (provider/admin)

### Bookings
- POST `/api/bookings` (customer) {serviceId, date}
- GET `/api/bookings` (customer/provider/admin)
- GET `/api/bookings/:id` (authorized)
- PUT `/api/bookings/:id/status` (provider/admin)
- PUT `/api/bookings/:id/payment` (customer) {paymentToken}

### Reviews
- POST `/api/reviews` (customer) {bookingId, rating, comment}
- GET `/api/reviews/provider/:providerId`

### Admin
- GET `/api/admin/users`
- DELETE `/api/admin/users/:id`
- GET `/api/admin/bookings`
- GET `/api/admin/services`

## Sample API testing (Postman)
1. Register (POST `/api/auth/register`)
2. Login and set `Authorization: Bearer <token>` header
3. Add service as provider, then search in home.
4. Customer books service and executes payment endpoint.
5. Provider updates booking status.
6. Customer posts review on completed booking.

## Notes
- Payment module is mocked; integration with Stripe may be added.
- Role-based route guard in frontend with `ProtectedRoute`.
- Dark mode toggle in navbar.

