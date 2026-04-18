import { Link } from 'react-router-dom';
import { AlertTriangle, Lock, Home } from 'lucide-react';

const Unauthorized = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -right-[20%] w-[500px] h-[500px] rounded-full bg-red-500/5 blur-[150px]" />
        <div className="absolute -bottom-[20%] -left-[20%] w-[500px] h-[500px] rounded-full bg-red-500/5 blur-[150px]" />
      </div>

      <div className="text-center relative z-10 max-w-md">
        <div className="rounded-full h-24 w-24 bg-red-50 dark:bg-red-950/30 border-4 border-red-200 dark:border-red-800 flex items-center justify-center mx-auto mb-6 shadow-lg">
          <div className="rounded-full h-20 w-20 bg-red-100 dark:bg-red-900/50 flex items-center justify-center">
            <Lock className="w-10 h-10 text-red-600" />
          </div>
        </div>

        <h1 className="text-4xl font-extrabold mb-3 text-slate-900 dark:text-white">Access Denied</h1>
        
        <p className="text-slate-600 dark:text-slate-400 text-lg mb-2">
          <AlertTriangle className="inline mr-2" size={20} />
          You don't have permission to view this page.
        </p>

        <p className="text-slate-500 dark:text-slate-500 mb-8">
          Please log in as the correct user role or contact support for access.
        </p>

        <Link 
          to="/login" 
          className="inline-flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
        >
          <Home size={18} />
          Back to Login
        </Link>
      </div>
    </div>
  );
};

export default Unauthorized;
