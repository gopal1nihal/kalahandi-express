import React, { useState } from 'react';
import axios from 'axios';
import { useApp } from '../App';
import { ShieldCheck, UserCheck, AlertCircle, ShoppingBag, Utensils, Zap, Bike } from 'lucide-react';

export default function Login() {
  const { login } = useApp();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/login', { phone, password });
      if (res.data.status === 'success') {
        login(res.data.data.token, res.data.data);
      } else {
        setError(res.data.message || 'Login failed');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Server connection failed. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (userRole) => {
    if (userRole === 'admin') {
      setPhone('9999999999');
      setPassword('admin123');
    } else {
      setPhone('8888888888');
      setPassword('merchant123');
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 overflow-hidden">
      {/* Dynamic Swiggy Warm Glow Background elements */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-swiggy-orange/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-rose-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-96 bg-gradient-to-r from-amber-500/10 to-rose-500/10 blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 items-center z-10 animate-fade-in">
        {/* Left Side: Brand Value Showcase */}
        <div className="hidden md:flex flex-col justify-center space-y-6 pr-4">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-swiggy-orange/10 border border-swiggy-orange/30 text-swiggy-orange font-bold text-xs">
            <Zap size={14} className="fill-swiggy-orange" />
            <span>Kalahandi's #1 Express Delivery Network</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
            Empowering Merchants & Operations in <span className="bg-gradient-to-r from-swiggy-orange via-rose-600 to-amber-500 bg-clip-text text-transparent">Kalahandi</span>
          </h1>

          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Manage store menus, track active rider delivery fleets in real-time, inspect store settlements, and oversee 10-minute grocery & restaurant orders across Bhavanipatna, Junagarh & Kesinga.
          </p>

          {/* Feature Highlights Grid */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
              <div className="p-2 w-fit rounded-xl bg-orange-100 dark:bg-orange-950/50 text-swiggy-orange mb-2">
                <Utensils size={18} />
              </div>
              <div className="font-bold text-sm">Food & Groceries</div>
              <div className="text-xs text-slate-400">Swiggy & Blinkit style multi-vendor catalog</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
              <div className="p-2 w-fit rounded-xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 mb-2">
                <Bike size={18} />
              </div>
              <div className="font-bold text-sm">Real-time GPS</div>
              <div className="text-xs text-slate-400">Socket.io order tracking rooms</div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Card */}
        <div className="relative rounded-3xl border bg-white/90 dark:bg-slate-900/90 p-8 shadow-2xl backdrop-blur-xl border-slate-200/80 dark:border-slate-800">
          <div className="text-center space-y-2 mb-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-swiggy-orange to-rose-600 text-white font-black text-2xl shadow-swiggy mb-2">
              KE
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight">Partner Portal Login</h2>
            <p className="text-xs text-slate-400 font-medium">Access Super Admin or Merchant Dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center space-x-2 text-rose-600 bg-rose-50 dark:bg-rose-950/30 p-3 rounded-xl text-xs font-bold border border-rose-200 dark:border-rose-900/40">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Mobile Number</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 px-4 py-3 text-sm outline-none focus:border-swiggy-orange focus:ring-2 focus:ring-swiggy-orange/20 transition-all font-medium"
                  placeholder="e.g. 9999999999"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 px-4 py-3 text-sm outline-none focus:border-swiggy-orange focus:ring-2 focus:ring-swiggy-orange/20 transition-all font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-swiggy-orange via-rose-600 to-amber-500 text-white font-extrabold py-3.5 hover:opacity-95 transition-all shadow-swiggy flex items-center justify-center space-x-2 text-sm tracking-wide"
            >
              {loading ? 'Authenticating...' : 'Sign In to Portal'}
            </button>
          </form>

          {/* Quick Demo Logins */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 text-center mb-3">
              ⚡ Quick Demo Logins
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => quickFill('admin')}
                className="flex items-center justify-center space-x-2 rounded-xl border border-purple-200 dark:border-purple-900/50 bg-purple-50/60 dark:bg-purple-950/30 py-2.5 px-3 text-xs font-bold text-purple-700 dark:text-purple-300 hover:bg-purple-100 transition-colors shadow-sm"
              >
                <ShieldCheck size={14} />
                <span>Super Admin</span>
              </button>

              <button 
                onClick={() => quickFill('merchant')}
                className="flex items-center justify-center space-x-2 rounded-xl border border-swiggy-orange/30 bg-swiggy-lightOrange dark:bg-swiggy-orange/10 py-2.5 px-3 text-xs font-bold text-swiggy-orange hover:bg-swiggy-orange/20 transition-colors shadow-sm"
              >
                <UserCheck size={14} />
                <span>Shop Owner</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
