import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { userBookings } from '../services/api';
import { toast } from 'react-toastify';
import {
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  DollarSign,
  Phone,
  MapPin,
  Calendar,
  User,
  CreditCard,
  MessageSquare,
} from 'lucide-react';

const BookingStatus = ({ bookingId }) => {
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBooking = async () => {
      setLoading(true);
      try {
        const { data } = await userBookings();
        const activeBooking = data.find(b => b._id === bookingId);
        if (activeBooking) {
          setBooking(activeBooking);
        }
      } catch (error) {
        console.error('Failed to load booking:', error);
        toast.error('Failed to load booking details');
      } finally {
        setLoading(false);
      }
    };

    loadBooking();
    const interval = setInterval(loadBooking, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [bookingId]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'rejected':
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'in_progress':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'completed':
        return 'bg-green-100 text-green-700 border-green-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const getProviderResponseColor = (response) => {
    switch (response) {
      case 'accepted':
        return 'text-green-600';
      case 'rejected':
        return 'text-red-600';
      default:
        return 'text-yellow-600';
    }
  };

  const getPaymentStatusIcon = (method) => {
    switch (method) {
      case 'online':
        return '💳';
      case 'card':
        return '🏧';
      case 'cash':
        return '💵';
      default:
        return '💰';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  return (
    <motion.div
      className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Booking Status</h3>
          <motion.div
            className={`px-4 py-2 rounded-full border-2 font-semibold text-sm flex items-center gap-2 ${getStatusColor(booking.status)}`}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring' }}
          >
            {booking.status === 'confirmed' && <CheckCircle size={16} />}
            {booking.status === 'rejected' && <XCircle size={16} />}
            {booking.status === 'pending' && <Clock size={16} />}
            {booking.status === 'in_progress' && <Loader2 size={16} className="animate-spin" />}
            {booking.status.toUpperCase()}
          </motion.div>
        </div>
        <p className="text-slate-500 dark:text-slate-400">{booking.service.title}</p>
      </div>

      {/* Provider Response Alert */}
      {booking.providerResponse === 'rejected' && (
        <motion.div
          className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
            <div className="flex-1">
              <p className="font-semibold text-red-700 dark:text-red-400 mb-1">Booking Declined</p>
              <p className="text-sm text-red-600 dark:text-red-300">{booking.rejectionReason || 'Provider declined this booking'}</p>
              {booking.paymentStatus === 'refunded' && (
                <p className="text-sm text-green-600 dark:text-green-400 mt-2">✓ Full refund of ₹{booking.totalAmount} processed</p>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {booking.providerResponse === 'pending' && (
        <motion.div
          className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex gap-3">
            <Clock className="text-yellow-600 flex-shrink-0 animate-pulse" size={20} />
            <div className="flex-1">
              <p className="font-semibold text-yellow-700 dark:text-yellow-400">Waiting for Provider Response</p>
              <p className="text-sm text-yellow-600 dark:text-yellow-300">Provider will respond shortly...</p>
            </div>
          </div>
        </motion.div>
      )}

      {booking.providerResponse === 'accepted' && (
        <motion.div
          className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex gap-3">
            <CheckCircle className="text-green-600 flex-shrink-0" size={20} />
            <div className="flex-1">
              <p className="font-semibold text-green-700 dark:text-green-400">Booking Accepted</p>
              <p className="text-sm text-green-600 dark:text-green-300">Your provider has accepted your booking request</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Date & Time */}
        <motion.div
          className="p-4 bg-slate-50 dark:bg-slate-700 rounded-xl"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-start gap-3">
            <Calendar className="text-indigo-600 flex-shrink-0 mt-1" size={20} />
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Booking Date</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">
                {new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Provider */}
        <motion.div
          className="p-4 bg-slate-50 dark:bg-slate-700 rounded-xl"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-start gap-3">
            <User className="text-purple-600 flex-shrink-0 mt-1" size={20} />
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Provider</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{booking.provider.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{booking.provider.email}</p>
            </div>
          </div>
        </motion.div>

        {/* Payment Method */}
        <motion.div
          className="p-4 bg-slate-50 dark:bg-slate-700 rounded-xl"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl">{getPaymentStatusIcon(booking.paymentMethod)}</span>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Payment Method</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white capitalize">{booking.paymentMethod}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {booking.paymentMethod === 'cash' ? 'Pay to provider' : 'Online payment'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Amount */}
        <motion.div
          className="p-4 bg-slate-50 dark:bg-slate-700 rounded-xl"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-start gap-3">
            <DollarSign className="text-green-600 flex-shrink-0 mt-1" size={20} />
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Total Amount</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">₹{booking.totalAmount}</p>
              <p className={`text-sm font-medium ${
                booking.paymentStatus === 'paid' ? 'text-green-600' :
                booking.paymentStatus === 'refunded' ? 'text-blue-600' :
                booking.paymentStatus === 'failed' ? 'text-red-600' :
                'text-yellow-600'
              }`}>
                {booking.paymentStatus === 'paid' && '✓ Payment Received'}
                {booking.paymentStatus === 'refunded' && '✓ Refunded'}
                {booking.paymentStatus === 'pending' && 'Pending'}
                {booking.paymentStatus === 'failed' && '✗ Failed'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Status Timeline */}
      <motion.div
        className="p-4 bg-slate-50 dark:bg-slate-700 rounded-xl"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-3">Timeline</p>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <CheckCircle size={16} className="text-green-600 flex-shrink-0" />
            <p className="text-sm text-slate-700 dark:text-slate-300">Booking Created</p>
            <p className="text-xs text-slate-400 ml-auto">{new Date(booking.createdAt).toLocaleDateString()}</p>
          </div>
          {booking.providerResponse && (
            <div className="flex items-center gap-3">
              {booking.providerResponse === 'accepted' ? (
                <CheckCircle size={16} className="text-green-600 flex-shrink-0" />
              ) : (
                <XCircle size={16} className="text-red-600 flex-shrink-0" />
              )}
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Provider {booking.providerResponse === 'accepted' ? 'Accepted' : 'Rejected'}
              </p>
              <p className="text-xs text-slate-400 ml-auto">{new Date(booking.updatedAt).toLocaleDateString()}</p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default BookingStatus;
