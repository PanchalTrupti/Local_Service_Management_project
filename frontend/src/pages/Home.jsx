import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchServices } from '../services/api';
import { toast } from 'react-toastify';
import { Search, SlidersHorizontal, MapPin, Star, ArrowRight, Loader2, Sparkles, Zap, Wrench, Brush, Hammer, RefreshCw } from 'lucide-react';

const Home = () => {
  const [services, setServices] = useState([]);
  const [filter, setFilter] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = [
    { id: 'electrician', label: 'Electrician', icon: Zap },
    { id: 'plumber', label: 'Plumber', icon: Wrench },
    { id: 'cleaner', label: 'Cleaner', icon: Brush },
    { id: 'carpenter', label: 'Carpenter', icon: Hammer },
  ];

  const load = async () => {
    setLoading(true);
    try {
      console.log('📡 HOME: Loading services - filter:', !!filter, 'category:', !!category);
      
      // Build params - dont include empty strings
      const params = {};
      if (filter && filter.trim()) params.q = filter;
      if (category && category.trim()) params.category = category;
      
      console.log('📡 HOME: Calling fetchServices with params:', params);
      const { data: response } = await fetchServices(params);
      console.log('✓ HOME: Got response');
      
      // Response structure should be: { data: [...], meta: {...} }
      if (response?.data && Array.isArray(response.data)) {
        console.log(`✓✓ HOME: Got ${response.data.length} services!`);
        setServices(response.data);
      } else if (Array.isArray(response)) {
        console.log(`✓✓ HOME: Got ${response.length} services!`);
        setServices(response);
      } else {
        console.warn('✗ HOME: Unexpected response format:', response);
        setServices([]);
      }
    } catch (error) {
      console.error('✗ HOME: Failed to load:', error.message);
      toast.error('Unable to load services');
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    console.log('⚡ HOME: useEffect triggered');
    load(); 
  }, [filter, category]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
      
      {/* --- HERO SECTION --- */}
      <motion.section 
        className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 py-16 lg:py-24"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-20">
          <motion.div 
            className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white blur-3xl"
            animate={{ 
              x: [0, 50, 0], 
              y: [0, -30, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 8, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
          />
          <motion.div 
            className="absolute right-0 bottom-0 h-96 w-96 rounded-full bg-indigo-400 blur-3xl"
            animate={{ 
              x: [0, -40, 0], 
              y: [0, 40, 0],
              scale: [1, 0.9, 1]
            }}
            transition={{ 
              duration: 10, 
              repeat: Infinity, 
              ease: "easeInOut",
              delay: 1
            }}
          />
          <motion.div 
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-32 w-32 rounded-full bg-purple-300 blur-2xl"
            animate={{ 
              scale: [0.8, 1.2, 0.8],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{ 
              duration: 6, 
              repeat: Infinity, 
              ease: "easeInOut",
              delay: 2
            }}
          />
        </div>
        
        <div className="relative mx-auto max-w-7xl px-4 text-center">
          <motion.span 
            className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm border border-white/20"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <Sparkles size={14} className="animate-pulse" /> Trustworthy Local Experts
          </motion.span>
          <motion.h1 
            className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            Find the Perfect <motion.span 
              className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300"
              animate={{ 
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity, 
                ease: "linear" 
              }}
              style={{ backgroundSize: '200% 200%' }}
            >
              Local Service
            </motion.span>
          </motion.h1>
          <motion.p 
            className="mx-auto mt-6 max-w-2xl text-lg text-indigo-100"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            Book professional help for your home or business in just a few clicks. Verified providers, fair pricing.
          </motion.p>

          {/* Integrated Search Bar */}
          <motion.div 
            className="mx-auto mt-10 max-w-2xl"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <div className="flex items-center rounded-2xl bg-white p-2 shadow-2xl dark:bg-slate-800">
              <div className="flex flex-1 items-center px-4">
                <Search className="text-slate-400" size={20} />
                <input 
                  value={filter} 
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="What service do you need today?" 
                  className="w-full border-none bg-transparent px-3 py-3 text-slate-900 focus:ring-0 dark:text-white"
                />
              </div>
              <button className="hidden rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition-all hover:bg-indigo-700 sm:block">
                Search
              </button>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* --- MAIN CONTENT --- */}
      <main className="mx-auto max-w-7xl px-4 py-12">
        
        {/* Category Filters */}
        <motion.div 
          className="mb-10 flex flex-col items-center justify-between gap-6 md:flex-row"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            <motion.button 
              onClick={() => setCategory('')}
              className={`whitespace-nowrap rounded-full px-6 py-2 text-sm font-semibold transition-all ${
                category === '' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none' 
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              All Services
            </motion.button>
            {categories.map((cat, index) => {
              const Icon = cat.icon;
              return (
                <motion.button 
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full px-6 py-2 text-sm font-semibold transition-all ${
                    category === cat.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index, duration: 0.4 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon size={16} /> {cat.label}
                </motion.button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <motion.button 
              onClick={load}
              disabled={loading}
              className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 disabled:opacity-50"
              whileHover={{ scale: 1.05 }}
              title="Refresh services list"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> Refresh
            </motion.button>
            <motion.button 
              className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400"
              whileHover={{ scale: 1.05 }}
            >
              <SlidersHorizontal size={18} /> Advanced Filters
            </motion.button>
          </div>
        </motion.div>

        {/* Services Grid */}
        {console.log('HOME-RENDER: loading=', loading, 'services.length=', services?.length, 'services=', services)}
        {loading && <div style={{ padding: '40px', textAlign: 'center' }}><p>Loading...</p></div>}
        {!loading && services && services.length > 0 && (
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
        {!loading && (!services || services.length === 0) && (
          <div style={{ padding: '40px', textAlign: 'center', background: '#f5f5f5', borderRadius: '8px' }}>
            <h3>No services found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        )}
      </main>
    </div>
  );
};

// --- Modern Service Card Component ---
const ServiceCard = ({ service }) => {
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'electrician': return <Zap size={48} className="text-yellow-400" />;
      case 'plumber': return <Wrench size={48} className="text-blue-400" />;
      case 'cleaner': return <Brush size={48} className="text-green-400" />;
      case 'carpenter': return <Hammer size={48} className="text-orange-400" />;
      default: return <Sparkles size={48} className="text-purple-400" />;
    }
  };

  return (
    <article className="group relative flex flex-col rounded-3xl bg-white p-2 shadow-sm transition-all duration-300 hover:shadow-2xl dark:bg-slate-800 border border-slate-100 dark:border-slate-700 overflow-hidden">
      {/* Animated background gradient on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Decorative image placeholder */}
      <div className="relative h-48 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-transparent"></div>
        <motion.div 
          className="flex h-full items-center justify-center opacity-40 group-hover:opacity-60 transition-opacity duration-500"
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          {getCategoryIcon(service.category)}
        </motion.div>
        <motion.div 
          className="absolute top-4 right-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-indigo-600 backdrop-blur-md"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
        >
          {service.category.toUpperCase()}
        </motion.div>
      </div>

    <div className="relative flex flex-1 flex-col p-4">
      <div className="mb-2 flex items-center justify-between">
        <motion.div 
          className="flex items-center gap-1 text-amber-500"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Star size={14} fill="currentColor" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">4.9 (120+)</span>
        </motion.div>
        <motion.div 
          className="flex items-center gap-1 text-slate-400"
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <MapPin size={14} />
          <span className="text-xs font-medium">2.5 miles</span>
        </motion.div>
      </div>

      <motion.h2 
        className="text-xl font-bold text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        {service.title}
      </motion.h2>
      
      <motion.p 
        className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        {service.description}
      </motion.p>

      <motion.div 
        className="mt-auto pt-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="flex items-center justify-between border-t border-slate-50 pt-4 dark:border-slate-700">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Price Starts</p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">
              {service.currency} {service.price}
              <span className="text-xs font-normal text-slate-500">/{service.priceType}</span>
            </p>
          </div>
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Link 
              to={`/services/${service._id}`} 
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-all group-hover:bg-indigo-600 group-hover:text-white dark:bg-slate-700 dark:text-slate-300"
            >
              <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </div>
  </article>
  );
};

export default Home;