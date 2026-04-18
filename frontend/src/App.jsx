import { useEffect, useState } from 'react';
// ADDED 'Link' to the import list below
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Services from './pages/Services';
import ServiceTest from './pages/ServiceTest';
import ServiceDetails from './pages/ServiceDetails';
import Dashboard from './pages/Dashboard';
import Unauthorized from './pages/Unauthorized';


// Define Footer sub-component at the top to avoid ReferenceErrors
const Footer = () => (
  <footer className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 pt-12 pb-8 mt-20">
    <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
      <div className="col-span-1 md:col-span-2">
        <h2 className="text-xl font-bold text-indigo-600 mb-4">LocalService</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm text-sm">
          The most trusted marketplace for local home services. From plumbing to electrical work, we've got you covered.
        </p>
      </div>
      <div>
        <h3 className="font-bold text-slate-900 dark:text-white mb-4">Quick Links</h3>
        <ul className="space-y-2 text-slate-500 dark:text-slate-400 text-sm">
          <li><Link to="/services" className="hover:text-indigo-600 transition-colors">Explore Services</Link></li>
          <li><Link to="/register" className="hover:text-indigo-600 transition-colors">Become a Provider</Link></li>
        </ul>
      </div>
      <div>
        <h3 className="font-bold text-slate-900 dark:text-white mb-4">Support</h3>
        <ul className="space-y-2 text-slate-500 dark:text-slate-400 text-sm">
          <li className="hover:text-indigo-600 cursor-pointer transition-colors">Help Center</li>
          <li className="hover:text-indigo-600 cursor-pointer transition-colors">Terms of Service</li>
        </ul>
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-slate-100 dark:border-slate-700 text-center text-slate-400 text-xs uppercase tracking-widest">
      © {new Date().getFullYear()} LocalService. All rights reserved.
    </div>
  </footer>
);

const App = () => {
  const [darkMode, setDarkMode] = useState(false);
  const location = useLocation();

  // Theme initialization
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 selection:bg-indigo-100 selection:text-indigo-700 transition-colors duration-300">
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />

      <main className="min-h-[calc(100vh-64px-350px)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Routes location={location}>
              <Route path="/" element={< Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/test" element={<ServiceTest />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/unauthorized" element={<Unauthorized />} />

              <Route
                path="/services/:id"
                element={<ProtectedRoute><ServiceDetails /></ProtectedRoute>}
              />
              <Route
                path="/dashboard"
                element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
              />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />

      <ToastContainer
        position="bottom-right"
        autoClose={4000}
        theme={darkMode ? 'dark' : 'light'}
      />
    </div>
  );
};

export default App;