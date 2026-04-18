import axios from 'axios';
import { toast } from 'react-toastify';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

console.log('🔧 API Configuration:');
console.log('  VITE_API_BASE from env:', import.meta.env.VITE_API_BASE);
console.log('  API_BASE being used:', API_BASE);
console.log('  Environment mode:', import.meta.env.MODE);

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * REQUEST INTERCEPTOR
 * Automatically injects the Bearer token into every outgoing request.
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * RESPONSE INTERCEPTOR
 * Centralized error handling. If the server sends a 401 (Unauthorized),
 * we automatically clear local storage and redirect to login.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response ? error.response.status : null;

    if (status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      toast.error("Session expired. Please login again.");
      window.location.href = '/login'; 
    } else if (status === 403) {
      toast.error("You do not have permission to perform this action.");
    } else if (status >= 500) {
      toast.error("Server error. Please try again later.");
    }

    return Promise.reject(error);
  }
);

// --- AUTH API ---
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const getProfile = () => api.get('/auth/profile');

// --- SERVICES API ---
export const fetchServices = (params) => {
  console.log('📡 fetchServices called with params:', params);
  console.log('   Making request to:', `${API_BASE}/services`);
  return api.get('/services', { params });
};
export const getProviderServices = () => api.get('/services/provider/my-services');
export const fetchService = (id) => api.get(`/services/${id}`);
export const createService = (data) => api.post('/services', data);
export const updateService = (id, data) => api.put(`/services/${id}`, data);
export const deleteService = (id) => api.delete(`/services/${id}`);

// --- BOOKINGS API ---
export const createBooking = (data) => api.post('/bookings', data);
export const userBookings = () => api.get('/bookings');
export const updateBookingStatus = (id, data) => api.put(`/bookings/${id}/status`, data);
export const cancelBooking = (id) => api.put(`/bookings/${id}/cancel`);

// --- REVIEWS API ---
export const createReview = (data) => api.post('/reviews', data);
export const getProviderReviews = (providerId) => api.get(`/reviews/provider/${providerId}`);

// --- PAYMENT API ---
export const createPayment = (data) => api.post('/payment/create', data);
export const verifyPayment = (data) => api.post('/payment/verify', data);

// --- REVIEWS API ---
export const postReview = (data) => api.post('/reviews', data);
export const fetchProviderReviews = (providerId) => api.get(`/reviews/provider/${providerId}`);

// --- ADMIN API ---
export const adminGetUsers = () => api.get('/admin/users');
export const adminGetBookings = () => api.get('/admin/bookings');

export default api;