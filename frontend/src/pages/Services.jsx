import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { fetchServices } from '../services/api';
import { TrendingUp, Users, Zap, Wrench, Brush, Hammer, Star, ArrowUp, AlertCircle, Loader2, Activity, DollarSign, BookOpen } from 'lucide-react';

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const bookingsData = [
    { date: 'Mon', bookings: 24 },
    { date: 'Tue', bookings: 32 },
    { date: 'Wed', bookings: 28 },
    { date: 'Thu', bookings: 41 },
    { date: 'Fri', bookings: 38 },
    { date: 'Sat', bookings: 45 },
    { date: 'Sun', bookings: 52 },
  ];

  const categoryColors = { electrician: '#FCD34D', plumber: '#60A5FA', cleaner: '#34D399', carpenter: '#F97316' };

  useEffect(() => { loadServices(); }, []);

  const loadServices = async () => {
    try {
      const response = await fetchServices({});
      const data = Array.isArray(response.data?.data) ? response.data.data : Array.isArray(response.data) ? response.data : [];
      setServices(data);
    } catch (error) {
      console.error('Failed to load services:', error);
    } finally {
      setLoading(false);
    }
  };

  const categoryData = services.reduce((acc, service) => {
    const existing = acc.find(item => item.name === service.category);
    if (existing) existing.value += 1;
    else acc.push({ name: service.category, value: 1 });
    return acc;
  }, []);

  const topServices = services.sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 5);
  const totalServices = services.length;
  const totalBookings = 145;
  const activeProviders = 12;
  const totalRevenue = 285400;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/20 dark:from-slate-900 dark:to-slate-800 p-6">
      <motion.div className="mb-12 rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 lg:p-12 text-white shadow-2xl" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-4xl font-bold mb-2">LocalService Summary</h1>
        <p className="text-indigo-100">Real-time platform overview</p>
      </motion.div>

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-12 w-12 animate-spin text-indigo-600" /></div>
      ) : (
        <div className="max-w-7xl mx-auto space-y-8">
          <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ staggerChildren: 0.1 }}>
            {[
              { icon: BookOpen, label: 'Total Services', value: totalServices, color: 'bg-blue-500', change: 12 },
              { icon: Activity, label: 'Total Bookings', value: totalBookings, color: 'bg-purple-500', change: 8 },
              { icon: Users, label: 'Active Providers', value: activeProviders, color: 'bg-green-500', change: 15 },
              { icon: DollarSign, label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, color: 'bg-orange-500', change: 22 },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div key={i} className="rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-lg" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 }}>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`rounded-lg p-3 ${stat.color}`}><Icon size={24} className="text-white" /></div>
                    <div className="text-green-600 text-sm font-semibold flex items-center gap-1"><ArrowUp size={14} />{stat.change}%</div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm mb-1">{stat.label}</p>
                  <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{stat.value}</h3>
                </motion.div>
              );
            })}
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <motion.div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-lg" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><TrendingUp size={20} className="text-indigo-600" />Bookings Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={bookingsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: 'white' }} />
                  <Legend />
                  <Line type="monotone" dataKey="bookings" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            <motion.div className="rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-lg" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><Zap size={20} className="text-indigo-600" />Distribution</h3>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="#8884d8" dataKey="value">
                      {categoryData.map((entry, idx) => <Cell key={idx} fill={categoryColors[entry.name] || '#6366f1'} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center text-slate-500">No data</div>
              )}
            </motion.div>
          </div>

          <motion.div className="rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-lg" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><Star size={20} className="text-amber-500" />Top Services</h3>
            <div className="space-y-3">
              {topServices.length > 0 ? topServices.map((service, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-lg bg-slate-50 dark:bg-slate-700">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{service.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{service.category}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1"><Star size={14} className="text-amber-500" fill="currentColor" /><span className="font-bold text-slate-900 dark:text-white">{service.rating || 0}</span></div>
                    <span className="text-xs font-semibold text-indigo-600">{service.totalBookings || 0}B</span>
                  </div>
                </div>
              )) : <p className="text-center text-slate-500 py-4">No services</p>}
            </div>
          </motion.div>

          <motion.div className="rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-lg" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><Zap size={20} />Category Overview</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: 'Electrician', icon: Zap, color: 'from-yellow-400 to-yellow-500' },
                { name: 'Plumber', icon: Wrench, color: 'from-blue-400 to-blue-500' },
                { name: 'Cleaner', icon: Brush, color: 'from-green-400 to-green-500' },
                { name: 'Carpenter', icon: Hammer, color: 'from-orange-400 to-orange-500' },
              ].map((cat, idx) => {
                const CatIcon = cat.icon;
                const count = services.filter(s => s.category === cat.name.toLowerCase()).length;
                return (
                  <div key={idx} className={`rounded-lg p-4 bg-gradient-to-br ${cat.color} text-white text-center`}>
                    <CatIcon size={24} className="mx-auto mb-2" />
                    <p className="font-bold text-sm">{cat.name}</p>
                    <p className="text-2xl font-extrabold">{count}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div className="rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white shadow-lg" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }}>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><AlertCircle size={20} />AI Insights</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg bg-white/10 p-4 border border-white/20">
                <p className="font-semibold text-sm mb-2">Trending</p>
                <p className="text-sm text-indigo-100">Cleaning services trending 45% higher</p>
              </div>
              <div className="rounded-lg bg-white/10 p-4 border border-white/20">
                <p className="font-semibold text-sm mb-2">Top Performer</p>
                <p className="text-sm text-indigo-100">Electrical 4.8 rating high satisfaction</p>
              </div>
              <div className="rounded-lg bg-white/10 p-4 border border-white/20">
                <p className="font-semibold text-sm mb-2">Opportunity</p>
                <p className="text-sm text-indigo-100">Expand carpenter - high demand</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
