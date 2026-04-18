import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { userBookings } from '../services/api';
import { toast } from 'react-toastify';
import axios from 'axios';
import {
  CheckCircle,
  XCircle,
  Loader2,
  DollarSign,
  Phone,
  MapPin,
  Calendar,
  User,
  MessageSquare,
  Clock,
} from 'lucide-react';

const ProviderBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [rejectReason, setRejectReason] = useState({});

  useEffect(() => {
    loadBookings();
    const interval = setInterval(loadBookings, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadBookings = async () => {
    try {
      const { data } = await userBookings();
      // Filter bookings for provider (pending response)
      const providerBookings = data.filter(b => b.providerResponse === 'pending');
      setBookings(providerBookings);
    } catch (error) {
      console.error('Failed to load bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptBooking = async (bookingId) => {
    setActionLoading(prev => ({ ...prev, [bookingId]: true }));
    try {
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';
      
      await axios.put(
        `${API_BASE}/bookings/${bookingId}/accept`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success('Booking accepted successfully!');
      loadBookings();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to accept booking');
    } finally {
      setActionLoading(prev => ({ ...prev, [bookingId]: false }));
    }
  };

  const handleRejectBooking = async (bookingId, reason) => {
    if (!reason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setActionLoading(prev => ({ ...prev, [bookingId]: true }));
    try {
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';
      
      await axios.put(
        `${API_BASE}/bookings/${bookingId}/reject`,
        { rejectionReason: reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success('Booking rejected and refund initiated!');
      setRejectReason(prev => ({ ...prev, [bookingId]: '' }));
      loadBookings();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to reject booking');
    } finally {
      setActionLoading(prev => ({ ...prev, [bookingId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <motion.div
        className="text-center py-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Clock size={48} className="mx-auto text-slate-300 mb-4" />
        <p className="text-slate-500 dark:text-slate-400 font-medium">No pending bookings</p>
        <p className="text-sm text-slate-400 dark:text-slate-500">All bookings have been responded to</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {bookings.map((booking, index) => (
          <motion.div
            key={booking._id}
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            exit={{ opacity: 0, x: -100 }}
          >
            {/* Header */}
            <div className="mb-4 pb-4 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {booking.service.title}
                </h3>
                <motion.div
                  className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-semibold flex items-center gap-2"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring' }}
                >
                  <Clock size={14} className="animate-pulse" />
                  PENDING RESPONSE
                </motion.div>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Booking ID: {booking._id.slice(-8)}
              </p>
            </div>

            {/* Customer Info */}
            <div className="mb-4 p-4 bg-slate-50 dark:bg-slate-700 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <User size={18} className="text-indigo-600" />
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Customer</p>
                  <p className="font-semibold text-slate-900 dark:text-white">{booking.customer.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{booking.customer.email}</p>
                </div>
              </div>
            </div>

            {/* Booking Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                <div className="flex items-start gap-2">
                  <Calendar size={16} className="text-blue-600 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Date</p>
                    <p className="font-semibold text-slate-900 dark:text-white text-sm">
                      {new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                <div className="flex items-start gap-2">
                  <DollarSign size={16} className="text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Amount</p>
                    <p className="font-semibold text-slate-900 dark:text-white text-sm">
                      ₹{booking.totalAmount}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                      {booking.paymentMethod} Payment
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Accept/Reject Actions */}
            <div className="space-y-3">
              <motion.button
                onClick={() => handleAcceptBooking(booking._id)}
                disabled={actionLoading[booking._id]}
                className="w-full px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-green-400 disabled:to-emerald-400 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {actionLoading[booking._id] ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <>
                    <CheckCircle size={18} />
                    Accept Booking
                  </>
                )}
              </motion.button>

              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Reason for rejection (optional)"
                    value={rejectReason[booking._id] || ''}
                    onChange={(e) => setRejectReason(prev => ({ ...prev, [booking._id]: e.target.value }))}
                    className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  />
                </div>
                <motion.button
                  onClick={() => handleRejectBooking(booking._id, rejectReason[booking._id] || 'Declined by provider')}
                  disabled={actionLoading[booking._id]}
                  className="w-full px-4 py-3 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 disabled:from-red-400 disabled:to-pink-400 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {actionLoading[booking._id] ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      <XCircle size={18} />
                      Reject & Refund
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ProviderBookings;
