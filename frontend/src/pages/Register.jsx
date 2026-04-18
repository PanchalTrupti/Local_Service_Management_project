import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/api';
import { toast } from 'react-toastify';
import { User, Mail, Lock, UserCircle, Briefcase, ArrowRight, Loader2, Sparkles } from 'lucide-react';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await registerUser(form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Sync navbar state
      window.dispatchEvent(new Event('storage'));
      
      toast.success(`Welcome to the community, ${data.user.name}!`);
      // After register always send user to dashboard
      navigate('/dashboard', { replace: true });
    } catch (error) {
      if (error?.response?.data?.errors) {
        const messages = error.response.data.errors.map(e => e.msg).join(', ');
        toast.error(messages);
      } else {
        toast.error(error?.response?.data?.message || 'Registration failed. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[95vh] flex items-center justify-center px-4 bg-slate-50 dark:bg-slate-900 py-12">
      {/* Background Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-indigo-500/10 blur-[100px]" />
        <div className="absolute bottom-[20%] left-[10%] w-[30%] h-[30%] rounded-full bg-blue-500/10 blur-[100px]" />
      </div>

      <div className="w-full max-w-xl relative">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Create an Account
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-3 flex items-center justify-center gap-2">
            <Sparkles size={16} className="text-indigo-500" />
            Join thousands of local experts and customers
          </p>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-[2.5rem] shadow-2xl p-8 md:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Role Selection Cards (Visual Replacement for Select) */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Choose your account type</label>
              <div className="grid grid-cols-2 gap-4">
                <RoleCard 
                  active={form.role === 'customer'} 
                  onClick={() => setForm(s => ({...s, role: 'customer'}))}
                  title="Customer"
                  desc="I want to hire"
                  icon={UserCircle}
                />
                <RoleCard 
                  active={form.role === 'provider'} 
                  onClick={() => setForm(s => ({...s, role: 'provider'}))}
                  title="Provider"
                  desc="I want to work"
                  icon={Briefcase}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Name Field */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                  <input name="name" placeholder="John Doe" value={form.name} onChange={handleChange} className="form-input-styled pl-11" required />
                </div>
              </div>

              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Email</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                  <input name="email" type="email" placeholder="john@example.com" value={form.email} onChange={handleChange} className="form-input-styled pl-11" required />
                </div>
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                <input name="password" type="password" placeholder="Min. 8 characters" value={form.password} onChange={handleChange} className="form-input-styled pl-11" required />
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading} 
              className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <>Create Account <ArrowRight size={18} /></>}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 text-center">
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Already have an account?{' '}
              <Link className="font-bold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400" to="/login">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Sub-component for the Role Selection Cards ---
const RoleCard = ({ active, onClick, title, desc, icon: Icon }) => (
  <div 
    onClick={onClick}
    className={`cursor-pointer flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300 ${
      active 
        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/10 shadow-md ring-4 ring-indigo-500/10' 
        : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'
    }`}
  >
    <div className={`p-3 rounded-xl mb-2 transition-colors ${active ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
      <Icon size={24} />
    </div>
    <p className={`font-bold text-sm ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'}`}>{title}</p>
    <p className="text-[10px] text-slate-500 uppercase tracking-tighter">{desc}</p>
  </div>
);

export default Register;