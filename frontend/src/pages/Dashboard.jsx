import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { userBookings, fetchServices, getProviderServices, createService, updateBookingStatus, adminGetUsers, adminGetBookings, createReview } from '../services/api';
import { toast } from 'react-toastify';
import {
  Briefcase,
  CalendarClock,
  Users,
  DollarSign,
  PlusCircle,
  UserCircle,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Sparkles,
  MapPin,
  Star,
  MessageSquare,
  TrendingUp,
  Edit,
  Trash2,
  Inbox,
  Clock,
  Eye,
  BarChart3,
  Settings,
  LogOut,
  Award,
  Phone,
  Mail
} from 'lucide-react';

// Dashboard component - Cache bust: 2026-03-26 12:00:00
const Dashboard = () => {
  console.log('Dashboard component rendered');
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateService, setShowCreateService] = useState(false);
  const [reviewForm, setReviewForm] = useState({ bookingId: '', rating: 5, comment: '' });
  const [showReviewForm, setShowReviewForm] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'electrician',
    price: '',
    currency: 'INR',
    priceType: 'fixed',
    location: '',
    duration: '',
    inclusions: [],
    exclusions: [],
    requirements: []
  });

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        console.log('Loaded user from storage:', parsedUser);
        setUser(parsedUser);
      } else {
        console.log('No user found in storage');
      }
    } catch (error) {
      console.error('Failed to load user from storage:', error);
      toast.error('Failed to load user information.');
    }
  }, []);

  // Custom function to load data based on role
  const loadRoleData = async () => {
    setIsLoading(true);
    try {
      if (!user) return;
      if (user.role === 'admin') {
        const [uRes, bRes] = await Promise.all([adminGetUsers(), adminGetBookings()]);
        setUsers(uRes.data);
        setBookings(bRes.data);
      } else {
        const { data: bData } = await userBookings();
        setBookings(bData);
        if (user.role === 'provider') {
          const { data: sData } = await getProviderServices();
          setServices(sData.data);
        } else if (user.role === 'customer') {
          // Load all available services for customers
          const { data: sData } = await fetchServices();
          setServices(sData.data);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      toast.error('Failed to load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRoleData();
  }, [user]);

  const handleCreateService = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.price) return toast.error('Please fill required fields.');
    try {
      await createService(form);
      toast.success('Service created successfully!');
      setForm({
        title: '',
        description: '',
        category: 'electrician',
        price: '',
        currency: 'INR',
        priceType: 'fixed',
        location: '',
        duration: '',
        inclusions: [],
        exclusions: [],
        requirements: []
      });
      setShowCreateService(false);
      loadRoleData();
    } catch (error) {
      toast.error('Failed to create service.');
    }
  };

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, { status });
      toast.success(`Booking ${status} successfully!`);
      loadRoleData();
    } catch (error) {
      toast.error('Failed to update booking status.');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await createReview(reviewForm);
      toast.success('Review submitted successfully!');
      setReviewForm({ bookingId: '', rating: 5, comment: '' });
      setShowReviewForm(false);
      loadRoleData();
    } catch (error) {
      toast.error('Failed to submit review.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'confirmed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'in_progress': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStats = () => {
    if (user?.role === 'admin') {
      return {
        totalUsers: users.length,
        totalBookings: bookings.length,
        totalRevenue: bookings.filter(b => b.paymentStatus === 'paid').reduce((sum, b) => sum + b.totalAmount, 0),
        activeServices: services.length
      };
    } else if (user?.role === 'provider') {
      const providerBookings = bookings.filter(b => b.provider._id === user.id);
      return {
        totalBookings: providerBookings.length,
        completedBookings: providerBookings.filter(b => b.status === 'completed').length,
        totalRevenue: providerBookings.filter(b => b.paymentStatus === 'paid').reduce((sum, b) => sum + b.totalAmount, 0),
        activeServices: services.length
      };
    } else {
      return {
        totalBookings: bookings.length,
        pendingBookings: bookings.filter(b => b.status === 'pending').length,
        completedBookings: bookings.filter(b => b.status === 'completed').length,
        totalSpent: bookings.filter(b => b.paymentStatus === 'paid').reduce((sum, b) => sum + b.totalAmount, 0)
      };
    }
  };

  const stats = getStats();

  if (!user) {
    console.log('No user, showing UnauthorizedMessage');
    return <UnauthorizedMessage />;
  }

  console.log('Rendering dashboard for user:', user);
  console.log('User role:', user.role);
  console.log('Is provider?', user.role === 'provider');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300">
      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">

        {/* Header Section */}
        <motion.header
          className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 p-8 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 dark:border-slate-700/50"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center gap-6">
            <motion.div
              className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg"
              whileHover={{ scale: 1.05, rotate: 5 }}
            >
              {user.name?.charAt(0).toUpperCase()}
            </motion.div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                Welcome back, {user.name}
              </h1>
              <p className="text-slate-600 dark:text-slate-300 flex items-center gap-2 mt-2">
                <Sparkles size={16} className="text-indigo-400" />
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {user.role === 'provider' && (
              <motion.button
                onClick={() => setShowCreateService(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <PlusCircle size={20} />
                Add Service
              </motion.button>
            )}
            {isLoading && <Loader2 className="animate-spin text-indigo-600" size={28} />}
          </div>
        </motion.header>

        {/* Stats Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {user.role === 'admin' ? (
            <>
              <StatsCard
                title="Total Users"
                value={stats.totalUsers}
                icon={Users}
                color="from-blue-500 to-blue-600"
                delay={0.1}
              />
              <StatsCard
                title="Total Bookings"
                value={stats.totalBookings}
                icon={CalendarClock}
                color="from-green-500 to-green-600"
                delay={0.2}
              />
              <StatsCard
                title="Revenue"
                value={`₹${stats.totalRevenue.toLocaleString()}`}
                icon={DollarSign}
                color="from-purple-500 to-purple-600"
                delay={0.3}
              />
              <StatsCard
                title="Active Services"
                value={stats.activeServices}
                icon={Briefcase}
                color="from-orange-500 to-orange-600"
                delay={0.4}
              />
            </>
          ) : user.role === 'provider' ? (
            <>
              <StatsCard
                title="Total Bookings"
                value={stats.totalBookings}
                icon={CalendarClock}
                color="from-blue-500 to-blue-600"
                delay={0.1}
              />
              <StatsCard
                title="Completed"
                value={stats.completedBookings}
                icon={CheckCircle2}
                color="from-green-500 to-green-600"
                delay={0.2}
              />
              <StatsCard
                title="Revenue"
                value={`₹${stats.totalRevenue.toLocaleString()}`}
                icon={DollarSign}
                color="from-purple-500 to-purple-600"
                delay={0.3}
              />
              <StatsCard
                title="Active Services"
                value={stats.activeServices}
                icon={Briefcase}
                color="from-orange-500 to-orange-600"
                delay={0.4}
              />
            </>
          ) : (
            <>
              <StatsCard
                title="Total Bookings"
                value={stats.totalBookings}
                icon={CalendarClock}
                color="from-blue-500 to-blue-600"
                delay={0.1}
              />
              <StatsCard
                title="Pending"
                value={stats.pendingBookings}
                icon={Clock}
                color="from-yellow-500 to-yellow-600"
                delay={0.2}
              />
              <StatsCard
                title="Completed"
                value={stats.completedBookings}
                icon={CheckCircle2}
                color="from-green-500 to-green-600"
                delay={0.3}
              />
              <StatsCard
                title="Total Spent"
                value={`₹${stats.totalSpent.toLocaleString()}`}
                icon={DollarSign}
                color="from-purple-500 to-purple-600"
                delay={0.4}
              />
            </>
          )}
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          className="flex flex-wrap gap-2 p-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 dark:border-slate-700/50"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {['overview', 'bookings', user.role !== 'admin' && 'services', 'reviews'].filter(Boolean).map((tab) => (
            <motion.button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </motion.button>
          ))}
        </motion.div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              {/* Recent Activity */}
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20 dark:border-slate-700/50">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                  <TrendingUp size={24} className="text-indigo-600" />
                  Recent Activity
                </h3>
                <div className="space-y-4">
                  {bookings.slice(0, 5).map((booking) => (
                    <div key={booking._id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                          <CalendarClock size={20} className="text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {booking.service?.title || 'Service'}
                          </p>
                          <p className="text-sm text-slate-500">
                            {new Date(booking.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}>
                        {booking.status.replace('_', ' ')}
                      </div>
                    </div>
                  ))}
                  {bookings.length === 0 && (
                    <p className="text-center text-slate-500 py-8">No recent activity</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'bookings' && (
            <motion.div
              key="bookings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20 dark:border-slate-700/50">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                  <CalendarClock size={24} className="text-indigo-600" />
                  {user.role === 'customer' ? 'Your Bookings' : 'All Bookings'}
                </h3>
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <BookingCard
                      key={booking._id}
                      booking={booking}
                      userRole={user.role}
                      onStatusUpdate={handleStatusUpdate}
                      onReview={() => {
                        setReviewForm({ ...reviewForm, bookingId: booking._id });
                        setShowReviewForm(true);
                      }}
                    />
                  ))}
                  {bookings.length === 0 && (
                    <p className="text-center text-slate-500 py-8">No bookings found</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'services' && (
            <motion.div
              key="services"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                    <Briefcase size={24} className="text-indigo-600" />
                    {user.role === 'provider' ? 'Your Services' : 'Available Services'}
                  </h3>
                  {user.role === 'provider' && (
                    <button
                      onClick={() => setShowCreateService(true)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
                    >
                      + Create Service
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {services && services.length > 0 ? (
                    services.map((service) => (
                      <ServiceCard 
                        key={service._id} 
                        service={service}
                        isProvider={user.role === 'provider'}
                      />
                    ))
                  ) : (
                    <div className="col-span-full text-center py-12">
                      <Briefcase size={48} className="mx-auto text-slate-300 mb-4" />
                      <p className="text-slate-500">
                        {user.role === 'provider' 
                          ? 'No services created yet' 
                          : 'No services available'}
                      </p>
                      {user.role === 'provider' && (
                        <button
                          onClick={() => setShowCreateService(true)}
                          className="mt-4 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-semibold hover:bg-indigo-700 transition-colors"
                        >
                          Create Your First Service
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'reviews' && (
            <motion.div
              key="reviews"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20 dark:border-slate-700/50">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                  <MessageSquare size={24} className="text-indigo-600" />
                  Reviews & Ratings
                </h3>
                <div className="space-y-6">
                  {bookings
                    .filter(b => b.review)
                    .map((booking) => (
                      <ReviewCard key={booking._id} review={booking.review} />
                    ))}
                  {bookings.filter(b => b.review).length === 0 && (
                    <p className="text-center text-slate-500 py-8">No reviews yet</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Create Service Modal */}
        <AnimatePresence>
          {showCreateService && (
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white dark:bg-slate-800 rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Create New Service</h3>
                <form onSubmit={handleCreateService} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Service Title"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="form-input-styled"
                      required
                    />
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="form-input-styled"
                    >
                      <option value="electrician">Electrician</option>
                      <option value="plumber">Plumber</option>
                      <option value="cleaner">Cleaner</option>
                      <option value="carpenter">Carpenter</option>
                    </select>
                  </div>
                  <textarea
                    placeholder="Service Description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="form-input-styled min-h-[100px]"
                    required
                  />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                      type="number"
                      placeholder="Price"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="form-input-styled"
                      required
                    />
                    <select
                      value={form.priceType}
                      onChange={(e) => setForm({ ...form, priceType: e.target.value })}
                      className="form-input-styled"
                    >
                      <option value="fixed">Fixed Price</option>
                      <option value="hourly">Per Hour</option>
                      <option value="per_service">Per Service</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Location"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className="form-input-styled"
                    />
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-indigo-600 text-white rounded-2xl font-semibold hover:bg-indigo-700 transition-colors"
                    >
                      Create Service
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateService(false)}
                      className="px-6 py-3 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Review Modal */}
        <AnimatePresence>
          {showReviewForm && (
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white dark:bg-slate-800 rounded-3xl p-8 max-w-md w-full"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Write a Review</h3>
                <form onSubmit={handleReviewSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Rating
                    </label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                          className="text-2xl"
                        >
                          <Star
                            fill={star <= reviewForm.rating ? "currentColor" : "none"}
                            className={star <= reviewForm.rating ? "text-amber-500" : "text-slate-300"}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    placeholder="Share your experience..."
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="form-input-styled min-h-[100px]"
                  />
                  <div className="flex gap-4">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-indigo-600 text-white rounded-2xl font-semibold hover:bg-indigo-700 transition-colors"
                    >
                      Submit Review
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReviewForm(false)}
                      className="px-6 py-3 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- PROVIDER DASHBOARD --- */}
        {(() => {
          console.log('Checking provider role:', user.role === 'provider');
          console.log('User object:', user);
          return user.role === 'provider' && (
            <div className="grid lg:grid-cols-[1fr,2fr] gap-8">
              <div className="p-7 bg-white dark:bg-slate-800 rounded-3xl shadow-lg border border-slate-100 dark:border-slate-700 self-start">
                <SectionHeader title="Publish New Service" icon={PlusCircle} />
                <ServiceForm form={form} setForm={setForm} handleSubmit={handleCreateService} />
              </div>
              <DashboardSection title="Assigned Bookings" icon={Briefcase} data={bookings} isProvider updateStatus={handleStatusUpdate} />
            </div>
          );
        })()}

        {/* --- ADMIN DASHBOARD --- */}
        {user.role === 'admin' && (
          <div className="grid lg:grid-cols-2 gap-8">
            <AdminSection title="System Users" icon={Users} data={users} isAdminUsers />
            <AdminSection title="All Bookings" icon={CalendarClock} data={bookings} isAdminBookings />
          </div>
        )}

      </div>
    </div>
  );
};

// --- Reusable UI Sub-Components ---

const UserAvatar = ({ user }) => (
  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 dark:bg-indigo-950/50 border-4 border-white dark:border-slate-800 shadow-xl">
    <UserCircle className="w-12 h-12 text-primary" strokeWidth={1.5} />
  </div>
);

const SectionHeader = ({ title, icon: Icon }) => (
  <div className="flex items-center gap-3 mb-6">
    <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-800 text-primary">
      <Icon size={24} strokeWidth={2} />
    </div>
    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h2>
  </div>
);

const UnauthorizedMessage = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
    <MapPin className="h-16 w-16 text-slate-400 animate-pulse" />
    <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Access Denied</h1>
    <p className="max-w-md text-slate-600 dark:text-slate-400">Please log in with the correct account to view this dashboard.</p>
  </div>
);

const ServiceForm = ({ form, setForm, handleSubmit }) => (
  <form onSubmit={handleSubmit} className="grid gap-5">
    {/* Form inputs are now structured and styled consistently */}
    <div className="space-y-1">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Service Title</label>
      <input placeholder="e.g., Premium Home Cleaning" value={form.title} onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))} className="form-input-styled" />
    </div>
    
    <div className="space-y-1">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
      <textarea placeholder="Tell customers about your service..." value={form.description} onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))} className="form-input-styled min-h-[100px]" />
    </div>

    <div className="space-y-1">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
      <select value={form.category} onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))} className="form-input-styled">
        {['electrician', 'plumber', 'cleaner', 'carpenter'].map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
      </select>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-1">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Price</label>
        <div className="relative">
          <input type="number" min="0" placeholder="0.00" value={form.price} onChange={(e) => setForm((s) => ({ ...s, price: e.target.value }))} className="form-input-styled pl-16" />
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">{form.currency}</span>
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Price Type</label>
        <select value={form.priceType} onChange={(e) => setForm((s) => ({ ...s, priceType: e.target.value }))} className="form-input-styled">
          {['fixed', 'hourly', 'per_service'].map(p => <option key={p} value={p} className="capitalize">{p.replace('_', ' ')}</option>)}
        </select>
      </div>
    </div>

    <button type="submit" className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:bg-indigo-700 hover:shadow-indigo-500/50 group">
      <PlusCircle size={20} className="group-hover:rotate-90 transition-transform" />
      Create & Publish Service
    </button>
  </form>
);

// --- Generic Section Wrapper ---
const DashboardSection = ({ title, icon, data, isCustomer, isProvider, updateStatus }) => (
  <div className="p-7 bg-white dark:bg-slate-800 rounded-3xl shadow-lg border border-slate-100 dark:border-slate-700">
    <SectionHeader title={title} icon={icon} />
    <DataList data={data} isCustomer={isCustomer} isProvider={isProvider} updateStatus={updateStatus} />
  </div>
);

// --- Generic Data List Handler ---
const DataList = ({ data, isCustomer, isProvider, updateStatus }) => {
  if (!data || data.length === 0) return <EmptyState />;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {data.map((b) => (
        <BookingCard key={b._id} b={b} isCustomer={isCustomer} isProvider={isProvider} updateStatus={updateStatus} />
      ))}
    </div>
  );
};

// --- Main Data Card (3D Style) ---
const BookingCard = ({ b, booking, isCustomer, isProvider, updateStatus, userRole, onStatusUpdate, onReview }) => {
  // Handle both prop structures
  const bookingData = b || booking;
  const isCustomerView = isCustomer || userRole === 'customer';
  const isProviderView = isProvider || userRole === 'provider';
  const handleStatusUpdate = updateStatus || onStatusUpdate;

  // Safety check
  if (!bookingData) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <p className="text-red-600 dark:text-red-400">Error: Booking data not available</p>
      </div>
    );
  }

  // Define status colors based on backend value
  const statusColors = {
    pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    in_progress: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300',
    completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300',
  };

  const statusColor = statusColors[bookingData.status || 'pending'] || statusColors.pending;

  return (
    <div className="group rounded-2xl border border-slate-100 dark:border-slate-700 p-5 space-y-4 shadow-sm hover:shadow-lg hover:border-indigo-100 dark:hover:border-indigo-900 transition-all duration-300 ease-in-out hover:-translate-y-1 bg-white dark:bg-slate-800">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-bold text-slate-950 dark:text-white truncate group-hover:text-primary transition-colors">
          {bookingData.service?.title || 'Unknown Service'}
        </h3>
        <span className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${statusColor}`}>
          {bookingData.status?.replace('_', ' ') || 'Unknown'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm text-slate-600 dark:text-slate-400">
        <InfoItem icon={CalendarClock} label="Date" value={bookingData.date ? new Date(bookingData.date).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'N/A'} />
        {isProviderView && <InfoItem icon={UserCircle} label="Customer" value={bookingData.customer?.name || 'N/A'} />}
        <InfoItem icon={DollarSign} label="Payment" value={bookingData.paymentStatus || 'N/A'} status={bookingData.paymentStatus === 'paid'} />
      </div>

      {isProviderView && handleStatusUpdate && (
        <ProviderActions bookingId={bookingData._id} currentStatus={bookingData.status} updateStatus={handleStatusUpdate} />
      )}

      {isCustomerView && onReview && bookingData.status === 'completed' && (
        <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
          <button
            onClick={onReview}
            className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Leave Review
          </button>
        </div>
      )}
    </div>
  );
};

const ProviderActions = ({ bookingId, currentStatus, updateStatus }) => {
  const statuses = ['pending', 'in_progress', 'completed', 'cancelled'];
  return (
    <div className="border-t border-slate-100 dark:border-slate-700 pt-4 mt-1 space-y-2">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Update Status</p>
      <div className="flex flex-wrap gap-2">
        {statuses.map((status) => (
          <button 
            key={status} 
            onClick={() => updateStatus(bookingId, status)} 
            disabled={currentStatus === status}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              currentStatus === status 
              ? 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400 cursor-not-allowed'
              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-primary dark:hover:text-indigo-400'
            }`}>
            {currentStatus === status && <CheckCircle2 size={13} className="text-emerald-500" />}
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>
    </div>
  );
};

// --- Generic Admin Section for Users & All Bookings ---
const AdminSection = ({ title, icon, data, isAdminUsers, isAdminBookings }) => (
    <div className="p-7 bg-white dark:bg-slate-800 rounded-3xl shadow-lg border border-slate-100 dark:border-slate-700">
        <SectionHeader title={title} icon={icon} />
        {!data || data.length === 0 ? <EmptyState /> : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
                {data.map((item) => (
                    <div key={item._id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 hover:border-indigo-50 dark:hover:border-indigo-950 transition-colors">
                        {isAdminUsers && <p className="font-semibold text-slate-900 dark:text-white">{item.name} <span className="text-sm text-slate-500 font-normal">({item.email})</span> | <span className="capitalize text-primary font-medium">{item.role}</span></p>}
                        {isAdminBookings && (
                            <div className="flex items-center justify-between gap-4 text-sm text-slate-600 dark:text-slate-400">
                                <div><span className="font-semibold text-slate-900 dark:text-white">{item.service?.title}</span> <span className="text-indigo-400">→</span> Cust: {item.customer?.name} | Prov: {item.provider?.name || 'Unassigned'}</div>
                                <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full capitalize bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300`}>{item.status}</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        )}
    </div>
);

// --- Small Helper for displaying icon+text pairs ---
const InfoItem = ({ icon: Icon, label, value, status }) => (
  <div className="flex items-start gap-2">
    <Icon className={`mt-0.5 size-5 flex-shrink-0 ${status ? 'text-emerald-500' : 'text-slate-400'}`} strokeWidth={1.5}/>
    <div>
      <p className="text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wider font-medium">{label}</p>
      <p className={`font-semibold text-slate-800 dark:text-slate-200 truncate ${status ? 'text-emerald-700 dark:text-emerald-400' : ''}`}>{value || 'N/A'}</p>
    </div>
  </div>
);

// --- Empty State UI ---
const EmptyState = () => (
    <div className="flex flex-col items-center justify-center gap-2 text-center p-10 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50/50 dark:bg-slate-900/50">
        <Sparkles className="size-10 text-indigo-300" strokeWidth={1}/>
        <h4 className="font-semibold text-slate-700 dark:text-slate-300">Nothing here yet</h4>
        <p className="text-sm text-slate-500">New activity will appear once bookings are made.</p>
    </div>
);

// --- Stats Card Component ---
const StatsCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div
    className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${color} p-6 text-white shadow-xl`}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay }}
    whileHover={{ scale: 1.05, y: -5 }}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium opacity-90">{title}</p>
        <p className="text-3xl font-bold mt-1">{value}</p>
      </div>
      <Icon size={32} className="opacity-80" />
    </div>
    <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />
  </motion.div>
);

// --- Service Card ---
const ServiceCard = ({ service, onEdit, onDelete, isProvider }) => (
  <motion.div
    className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-100 dark:border-slate-700 hover:shadow-xl transition-all duration-300"
    whileHover={{ y: -5 }}
  >
    <div className="flex items-start justify-between mb-4">
      <div>
        <h4 className="text-lg font-bold text-slate-900 dark:text-white">{service.title}</h4>
        <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{service.category}</p>
        {!isProvider && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            By {service.provider?.name || 'Provider'}
          </p>
        )}
      </div>
      {isProvider && (
        <div className="flex gap-2">
          <button
            onClick={() => onEdit && onEdit(service)}
            className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => onDelete && onDelete(service._id)}
            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      )}
    </div>
    <p className="text-slate-600 dark:text-slate-300 mb-4 line-clamp-2">{service.description}</p>
    <div className="flex items-center justify-between">
      <div>
        <span className="text-2xl font-bold text-indigo-600">₹{service.price}</span>
        <span className="text-sm text-slate-500 ml-2">/{service.priceType}</span>
      </div>
      {!isProvider && (
        <Link 
          to={`/services/${service._id}`}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors"
        >
          View
        </Link>
      )}
    </div>
  </motion.div>
);

// --- Review Card ---
const ReviewCard = ({ review }) => (
  <motion.div
    className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-100 dark:border-slate-700"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div className="flex items-start gap-4">
      <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
        <UserCircle size={20} className="text-indigo-600" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <h4 className="font-semibold text-slate-900 dark:text-white">{review.customer?.name}</h4>
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={16}
                className={i < review.rating ? 'text-yellow-400 fill-current' : 'text-slate-300'}
              />
            ))}
          </div>
        </div>
        <p className="text-slate-600 dark:text-slate-300">{review.comment}</p>
        <p className="text-xs text-slate-500 mt-2">
          {new Date(review.createdAt).toLocaleDateString()}
        </p>
      </div>
    </div>
  </motion.div>
);

export default Dashboard;