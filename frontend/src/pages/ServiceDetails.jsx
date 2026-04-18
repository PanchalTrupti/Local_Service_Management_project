import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchService, createBooking, createPayment, verifyPayment, getProviderReviews, createReview, userBookings } from '../services/api';
import { toast } from 'react-toastify';
import {
  Calendar,
  ShieldCheck,
  Clock,
  Tag,
  ChevronLeft,
  Star,
  CreditCard,
  Loader2,
  Info,
  MapPin,
  Phone,
  Mail,
  Award,
  CheckCircle,
  User,
  MessageSquare,
  ThumbsUp,
  Sparkles,
  Wrench,
  Zap,
  Brush,
  Hammer
} from 'lucide-react';

const ServiceDetails = () => {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [loading, setLoading] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [userBooking, setUserBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [lastBookingId, setLastBookingId] = useState(null);
  const navigate = useNavigate();

  // Time slots available for booking
  const timeSlots = [
    { id: '09:00-12:00', label: '09:00 - 12:00 (Morning)', period: 'morning' },
    { id: '12:00-15:00', label: '12:00 - 3:00 PM (Afternoon)', period: 'afternoon' },
    { id: '15:00-18:00', label: '3:00 - 6:00 PM (Late Afternoon)', period: 'afternoon' },
    { id: '18:00-21:00', label: '6:00 - 9:00 PM (Evening)', period: 'evening' },
  ];

  // Get tomorrow's date for the min date attribute in the input
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  useEffect(() => {
    const loadService = async () => {
      try {
        const { data } = await fetchService(id);
        setService(data);
      } catch (error) {
        toast.error('Service not found');
        navigate('/');
      }
    };

    const loadReviews = async () => {
      if (service?.provider?._id) {
        setReviewsLoading(true);
        try {
          const { data } = await getProviderReviews(service.provider._id);
          setReviews(data);
        } catch (error) {
          console.error('Failed to load reviews:', error);
        } finally {
          setReviewsLoading(false);
        }
      }
    };

    loadService();
    if (service) loadReviews();

    // Load user's bookings to check if they can review
    const loadUserBooking = async () => {
      try {
        const { data } = await userBookings();
        // Find completed booking for this service
        const completedBooking = data.find(
          b => b.service._id === id && (b.status === 'completed' || b.status === 'pending')
        );
        if (completedBooking) {
          setUserBooking(completedBooking);
        }
      } catch (error) {
        console.error('Failed to load user bookings:', error);
      }
    };

    loadUserBooking();
  }, [id, navigate, service?.provider?._id]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!date) return toast.error('Please select a booking date');
    if (!time) return toast.error('Please select a booking time');
    if (!paymentMethod) return toast.error('Please select a payment method');
    
    setLoading(true);
    try {
      // Step 1: Create Booking
      const { data } = await createBooking({ serviceId: id, date, time, paymentMethod });
      
      // Step 2: Initialize Payment (Simulated)
      const token = paymentMethod === 'cash' ? null : 'mock_payment_token';
      const paymentResponse = await createPayment({ 
        bookingId: data.booking._id, 
        token, 
        paymentMethod 
      });

      // Step 3: Verify Payment (only for online/card payments)
      if (['online', 'card'].includes(paymentMethod)) {
        const verifyResponse = await verifyPayment({ 
          bookingId: data.booking._id, 
          transactionId: paymentResponse.data.payment.transactionId 
        });

        if (paymentResponse.data && verifyResponse.data) {
          toast.success(`Booking confirmed with ${paymentMethod} payment!`);
          setLastBookingId(data.booking._id);
          setTimeout(() => navigate('/dashboard'), 1500);
        }
      } else if (paymentMethod === 'cash') {
        toast.success('Booking created! Payment will be collected by provider.');
        setLastBookingId(data.booking._id);
        setTimeout(() => navigate('/dashboard'), 1500);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!userBooking) return toast.error('You need to book this service first');
    if (rating < 1 || rating > 5) return toast.error('Please select a rating');

    setReviewSubmitting(true);
    try {
      const reviewData = {
        booking: userBooking._id,
        rating: parseInt(rating),
        comment: comment.trim()
      };

      const { data } = await createReview(reviewData);
      toast.success('Review submitted successfully!');
      setReviews([data, ...reviews]);
      setComment('');
      setRating(5);
      setUserBooking(null); // Clear booking to hide form
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to submit review';
      toast.error(errorMsg);
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (!service) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 pb-12 transition-colors">
      {/* Navigation Header */}
      <motion.div
        className="mx-auto max-w-7xl px-4 py-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ChevronLeft size={18} /> Back to Services
        </button>
      </motion.div>

      <main className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

          {/* LEFT COLUMN: Service Info */}
          <div className="lg:col-span-2 space-y-8">

            {/* Service Header */}
            <motion.div
              className="rounded-3xl bg-white dark:bg-slate-800 p-8 shadow-sm border border-slate-100 dark:border-slate-700"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <motion.span
                  className="rounded-full bg-indigo-100 dark:bg-indigo-900/40 px-3 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider"
                  whileHover={{ scale: 1.05 }}
                >
                  {service.category}
                </motion.span>
                <div className="flex items-center gap-1 text-amber-500 text-sm font-bold">
                  <Star size={16} fill="currentColor" />
                  {reviews.length > 0 ? (
                    <>
                      {(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)} ({reviews.length} Reviews)
                    </>
                  ) : (
                    'No reviews yet'
                  )}
                </div>
              </div>

              <motion.h1
                className="text-4xl font-extrabold text-slate-900 dark:text-white mb-6"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                {service.title}
              </motion.h1>

              <motion.div
                className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300 mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <p className="text-lg leading-relaxed">{service.description}</p>
              </motion.div>

              {/* Service Features */}
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <FeatureItem icon={ShieldCheck} title="Verified Provider" desc="Background checked & certified" />
                <FeatureItem icon={Clock} title="Flexible Timing" desc="Choose a slot that fits you" />
                <FeatureItem icon={Award} title="Quality Assured" desc="100% satisfaction guarantee" />
                <FeatureItem icon={CheckCircle} title="Instant Booking" desc="Book & pay securely online" />
              </motion.div>
            </motion.div>

            {/* Provider Information */}
            <motion.div
              className="rounded-3xl bg-white dark:bg-slate-800 p-8 shadow-sm border border-slate-100 dark:border-slate-700"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                <User size={24} className="text-indigo-600" />
                About the Provider
              </h3>

              <div className="flex items-start gap-6">
                <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl">
                  {service.provider?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                    {service.provider?.name}
                  </h4>
                  <div className="space-y-2 text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Mail size={16} />
                      <span>{service.provider?.email}</span>
                    </div>
                    {service.location && (
                      <div className="flex items-center gap-2">
                        <MapPin size={16} />
                        <span>{service.location}</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star size={16} fill="currentColor" />
                      <span className="font-semibold">
                        {reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : 'N/A'}
                      </span>
                      <span className="text-slate-500">({reviews.length} reviews)</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Write Review Section */}
            {userBooking && (
              <motion.div
                className="rounded-3xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-800 dark:to-slate-800 p-8 shadow-lg border-2 border-indigo-200 dark:border-indigo-600"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                  <Star size={24} className="text-amber-500" fill="currentColor" />
                  Share Your Experience
                </h3>

                <form onSubmit={handleReviewSubmit} className="space-y-6">
                  {/* Rating Stars */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 dark:text-white mb-3">
                      Your Rating
                    </label>
                    <div className="flex gap-3">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <motion.button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1 transition-transform hover:scale-110"
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Star
                            size={32}
                            fill={star <= rating ? "#f59e0b" : "none"}
                            className={star <= rating ? "text-amber-500" : "text-slate-300"}
                          />
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Comment */}
                  <div>
                    <label htmlFor="comment" className="block text-sm font-semibold text-slate-800 dark:text-white mb-3">
                      Your Review (Optional)
                    </label>
                    <textarea
                      id="comment"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience with this service..."
                      rows={4}
                      maxLength={500}
                      className="w-full rounded-2xl border-2 border-slate-300 dark:border-indigo-600 bg-white dark:bg-slate-800 px-4 py-3 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-500 resize-none"
                    />
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{comment.length}/500 characters</p>
                  </div>

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-white font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {reviewSubmitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <ThumbsUp size={18} />
                        Submit Review
                      </>
                    )}
                  </motion.button>
                </form>
              </motion.div>
            )}

            {/* Reviews Section */}
            <motion.div
              className="rounded-3xl bg-white dark:bg-slate-800 p-8 shadow-sm border border-slate-100 dark:border-slate-700"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                <MessageSquare size={24} className="text-indigo-600" />
                Customer Reviews
              </h3>

              {reviewsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="animate-spin text-indigo-600" size={24} />
                </div>
              ) : reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews.slice(0, 5).map((review, index) => (
                    <motion.div
                      key={review._id}
                      className="border-b border-slate-100 dark:border-slate-700 pb-6 last:border-b-0 last:pb-0"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                    >
                      <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                          {review.customer?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {review.customer?.name}
                            </span>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={14}
                                  fill={i < review.rating ? "currentColor" : "none"}
                                  className={i < review.rating ? "text-amber-500" : "text-slate-300"}
                                />
                              ))}
                            </div>
                          </div>
                          {review.comment && (
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                              {review.comment}
                            </p>
                          )}
                          <p className="text-xs text-slate-400 mt-2">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {reviews.length > 5 && (
                    <div className="text-center pt-4">
                      <button className="text-indigo-600 hover:text-indigo-700 font-semibold">
                        View all {reviews.length} reviews
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <MessageSquare size={48} className="mx-auto text-slate-300 mb-4" />
                  <p className="text-slate-500">No reviews yet. Be the first to book this service!</p>
                </div>
              )}
            </motion.div>

            {/* Service Guidelines */}
            <motion.div
              className="rounded-3xl bg-indigo-50 dark:bg-indigo-900/20 p-6 flex gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <Info className="text-indigo-600 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300">Booking Policy</h4>
                <p className="text-sm text-indigo-800/80 dark:text-indigo-400/80">
                  Cancellations made 24h before the scheduled time are eligible for a full refund.
                  Our providers are verified and insured for your peace of mind.
                </p>
              </div>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: Booking Card */}
          <div className="lg:col-span-1">
            <motion.div
              className="sticky top-24 rounded-3xl bg-white dark:bg-slate-800 p-8 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {/* Service Fee */}
              <motion.div
                className="mb-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">Service Fee</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900 dark:text-white">
                    {service.currency} {service.price}
                  </span>
                  <span className="text-slate-500 font-medium">/{service.priceType}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">Includes all taxes & fees</p>
              </motion.div>

              {/* Quick Info */}
              <motion.div
                className="mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-500">Duration</span>
                  <span className="font-semibold text-slate-900 dark:text-white">2-3 hours</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Availability</span>
                  <span className="font-semibold text-green-600">Available Today</span>
                </div>
              </motion.div>

              <form onSubmit={handleBooking} className="space-y-6">
                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    Select Date
                  </label>
                  <div className="relative group">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                    <input
                      type="date"
                      min={minDate}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="form-input-styled pl-12"
                      required
                    />
                  </div>
                </motion.div>

                {/* Time Slot Selection */}
                <motion.div
                  className="space-y-3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                >
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <Clock size={16} />
                    Select Time Slot
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {timeSlots.map((slot) => {
                      const isSelected = time === slot.id;
                      const icon = slot.period === 'morning' ? '☀️' : slot.period === 'afternoon' ? '⛅' : '🌙';
                      
                      return (
                        <motion.button
                          key={slot.id}
                          type="button"
                          onClick={() => setTime(slot.id)}
                          className={`relative p-4 rounded-2xl border-2 transition-all text-left ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 shadow-lg'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-300 dark:hover:border-indigo-600'
                          }`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xl">{icon}</span>
                                <p className="font-semibold text-slate-900 dark:text-white">{slot.label}</p>
                              </div>
                            </div>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center">
                                <CheckCircle size={14} className="text-white" fill="currentColor" />
                              </div>
                            )}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>

                {/* Payment Method Selection */}
                <motion.div
                  className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-700"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                >
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <CreditCard size={16} />
                    Select Payment Method
                  </label>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {[
                      { id: 'online', label: 'Online', description: 'UPI, Razorpay', icon: '💳' },
                      { id: 'card', label: 'Card', description: 'Visa, Mastercard', icon: '🏧' },
                      { id: 'cash', label: 'Cash', description: 'Pay Later', icon: '💵' }
                    ].map((method) => (
                      <motion.button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        className={`relative p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-all text-center ${
                          paymentMethod === method.id
                            ? 'border-indigo-600 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/30 dark:to-indigo-800/20 shadow-lg'
                            : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <span className="text-2xl sm:text-3xl">{method.icon}</span>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm">{method.label}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{method.description}</p>
                          </div>
                          {paymentMethod === method.id && (
                            <motion.div 
                              className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center mt-1"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: 'spring', stiffness: 300 }}
                            >
                              <CheckCircle size={14} className="text-white" fill="currentColor" />
                            </motion.div>
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>

                {/* Pricing Breakdown */}
                <motion.div
                  className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-700"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.95 }}
                >
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Service Base Price</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{service.currency} {service.price}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Service Tax (18%)</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{service.currency} {(service.price * 0.18).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Convenience Fee</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{service.currency} 50.00</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-slate-100 dark:border-slate-700">
                    <span className="text-slate-900 dark:text-white">Total Amount</span>
                    <span className="text-indigo-600">{service.currency} {(service.price + service.price * 0.18 + 50).toFixed(2)}</span>
                  </div>
                </motion.div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-indigo-400 disabled:to-purple-400 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0 }}
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <>
                      <CreditCard size={20} /> Book & Pay Securely
                    </>
                  )}
                </motion.button>
              </form>

              <motion.div
                className="mt-6 space-y-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.1 }}
              >
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <ShieldCheck size={14} />
                  <span>Secure 256-bit SSL encrypted payment</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <CheckCircle size={14} />
                  <span>100% satisfaction guarantee</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <ThumbsUp size={14} />
                  <span>Instant confirmation</span>
                </div>
              </motion.div>
            </motion.div>
          </div>

        </div>
      </main>


    </div>
  );
};

// Small Helper Component
const FeatureItem = ({ icon: Icon, title, desc }) => (
  <motion.div
    className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors group"
    whileHover={{ scale: 1.02, y: -2 }}
    transition={{ type: "spring", stiffness: 300 }}
  >
    <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-white dark:bg-slate-800 text-indigo-600 shadow-sm group-hover:shadow-md transition-shadow">
      <Icon size={20} />
    </div>
    <div>
      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h4>
      <p className="text-xs text-slate-500">{desc}</p>
    </div>
  </motion.div>
);

export default ServiceDetails;