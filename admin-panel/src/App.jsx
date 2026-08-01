import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sun, Moon, LogOut, ShieldAlert, Sparkles, Store, Bike, Radio } from 'lucide-react';
import Login from './pages/Login';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import MerchantDashboard from './pages/MerchantDashboard';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true');

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const login = (jwtToken, userData) => {
    localStorage.setItem('token', jwtToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
  };

  return (
    <AppContext.Provider value={{ token, user, login, logout, darkMode, setDarkMode }}>
      <BrowserRouter>
        <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
          {user && (
            <header className="sticky top-0 z-50 w-full border-b bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-slate-200/80 dark:border-slate-800 shadow-sm">
              <div className="flex h-16 items-center justify-between px-6">
                {/* Brand Header */}
                <div className="flex items-center space-x-3">
                  <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-swiggy-orange via-rose-600 to-amber-400 text-white font-black text-xl shadow-swiggy animate-pulse">
                    KE
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-swiggy-orange via-rose-600 to-amber-500 bg-clip-text text-transparent">
                        Kalahandi Express
                      </span>
                      <span className="hidden sm:inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900">
                        <Sparkles size={11} className="mr-0.5" />
                        Swiggy/Blinkit Architecture
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-slate-400 hidden sm:block">
                      Hyperlocal Multi-Vertical Partner Portal • Kalahandi, Odisha
                    </p>
                  </div>
                </div>

                {/* Right Side Actions */}
                <div className="flex items-center space-x-4">
                  {/* Live Status Indicator */}
                  <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                    <Radio size={14} className="animate-spin text-emerald-500" />
                    <span>Socket.io Server Live</span>
                  </div>

                  {/* Dark Mode Toggle */}
                  <button 
                    onClick={() => setDarkMode(!darkMode)}
                    className="rounded-xl p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-800"
                    title="Toggle Theme"
                  >
                    {darkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-slate-600" />}
                  </button>

                  {/* Profile info */}
                  <div className="flex items-center space-x-3 border-l border-slate-200 dark:border-slate-800 pl-4">
                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{user.name}</div>
                      <div className="flex items-center justify-end space-x-1">
                        <span className={`inline-block w-1.5 h-1.5 rounded-full ${user.role === 'admin' ? 'bg-purple-500' : 'bg-swiggy-orange'}`}></span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {user.role === 'admin' ? 'Super Admin' : 'Shop Owner'}
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={logout}
                      className="flex items-center space-x-1 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold px-3 py-2 rounded-xl transition-all border border-rose-200 dark:border-rose-900/40"
                    >
                      <LogOut size={14} />
                      <span className="hidden sm:inline">Logout</span>
                    </button>
                  </div>
                </div>
              </div>
            </header>
          )}

          <main className="min-h-[calc(100vh-4rem)]">
            <Routes>
              <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
              <Route 
                path="/" 
                element={
                  user ? (
                    user.role === 'admin' ? (
                      <SuperAdminDashboard />
                    ) : user.role === 'merchant' ? (
                      <MerchantDashboard />
                    ) : (
                      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
                        <ShieldAlert size={48} className="text-rose-600" />
                        <h2 className="text-xl font-bold">Unauthorized Role</h2>
                        <p className="text-slate-400">Your account does not have access to the Web Portal.</p>
                        <button onClick={logout} className="px-4 py-2 bg-swiggy-orange text-white font-bold rounded-xl">Logout</button>
                      </div>
                    )
                  ) : (
                    <Navigate to="/login" />
                  )
                } 
              />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AppContext.Provider>
  );
}
