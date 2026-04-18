import { Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

const ProtectedRoute = ({ children, role }) => {
  const [isVerifying, setIsVerifying] = useState(true);
  const [auth, setAuth] = useState({ token: null, user: null });
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      try {
        setAuth({ token, user: JSON.parse(storedUser) });
      } catch (e) {
        // Clear corrupt data
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setIsVerifying(false);
  }, []);

  // 1. Prevent "Flash of Login Page" while checking storage
  if (isVerifying) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  // 2. Not logged in? Redirect to login but save the current location
  // so we can send them back here after they log in.
  if (!auth.token || !auth.user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Role Authorization
  // Professional tip: Check if user is admin OR matches the specific role required
  const hasAccess = !role || auth.user.role === role || auth.user.role === 'admin';

  if (!hasAccess) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;