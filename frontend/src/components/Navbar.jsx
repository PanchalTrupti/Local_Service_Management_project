import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Sun, Moon, LogOut, Briefcase, UserPlus, LogIn } from 'lucide-react';

// 1. Move Sub-component to the top to avoid ReferenceErrors
const NavItem = ({ to, children, active }) => (
  <Link
    to={to}
    className={`px-4 py-2 text-sm font-medium transition-all duration-200 rounded-lg ${
      active 
        ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 dark:text-indigo-400 shadow-sm' 
        : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:text-indigo-400 dark:hover:bg-slate-800/50'
    }`}
  >
    {children}
  </Link>
);

const getAuthFromStorage = () => {
  const stored = localStorage.getItem('user');
  if (!stored) return null;
  try { return JSON.parse(stored); } catch { return null; }
};

const Navbar = ({ setDarkMode, darkMode }) => {
  const [user, setUser] = useState(getAuthFromStorage());
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const upd = () => setUser(getAuthFromStorage());
    window.addEventListener('storage', upd);
    return () => window.removeEventListener('storage', upd);
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
    // Trigger event for other tabs
    window.dispatchEvent(new Event('storage'));
  };

  // Correct the setDarkMode logic so the toggle works instantly
  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);

    // Update DOM class immediately
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200/60 bg-white/80 backdrop-blur-md dark:border-slate-700/50 dark:bg-slate-900/80 transition-colors duration-300">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo Section */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white transition-transform group-hover:rotate-12 group-hover:scale-110">
              <Briefcase size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Local<span className="text-indigo-600">Service</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            <NavItem to="/services" active={isActive('/services')}>Services</NavItem>
            {user && <NavItem to="/dashboard" active={isActive('/dashboard')}>Dashboard</NavItem>}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleDarkMode}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-all active:scale-90"
            title="Toggle Theme"
          >
            {darkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
          </button>

          <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1" />

          {user ? (
            <div className="flex items-center gap-4">
              <div className="hidden lg:flex flex-col items-end">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter">
                  {user.role}
                </span>
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {user.name}
                </span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600 transition-all hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="hidden sm:flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogIn size={16} /> Login
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:bg-indigo-700 hover:-translate-y-0.5"
              >
                <UserPlus size={16} /> Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;