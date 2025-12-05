import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Clients } from './pages/Clients';
import { Projects } from './pages/Projects';
import { Backlinks } from './pages/Backlinks';
import { Database } from './pages/Database';
import { Reports } from './pages/Reports';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';
import { SubscriptionTier, UserRole, User } from './types';
import { Link2, Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useStore();
  if (!currentUser) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const AuthScreen: React.FC = () => {
  const { login, register } = useStore();
  const [isLogin, setIsLogin] = useState(true);
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register State
  const [name, setName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(email);
    if (!success) alert('Invalid credentials. Try "admin@linkmaster.ai" or "john@example.com"');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      email: regEmail,
      role: UserRole.CLIENT,
      tier: SubscriptionTier.BASIC,
      avatarUrl: `https://ui-avatars.com/api/?name=${name.replace(' ', '+')}&background=random`,
      password: regPassword
    };
    register(newUser);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
             <Link2 size={40} className="text-white" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2 text-center">LinkMaster AI</h1>
        <p className="text-slate-500 mb-8 text-center">{isLogin ? 'Welcome back! Please login.' : 'Create your account to get started.'}</p>
        
        {isLogin ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
              Sign In <ArrowRight size={18} />
            </button>
            <div className="mt-4 text-center">
              <span className="text-sm text-slate-500">Don't have an account? </span>
              <button type="button" onClick={() => setIsLogin(false)} className="text-sm text-blue-600 font-medium hover:underline">Register</button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input 
                  type="email" 
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="john@example.com"
                  required
                />
              </div>
            </div>
             <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input 
                  type="password" 
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Create a password"
                  required
                />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors shadow-lg flex items-center justify-center gap-2">
              Create Account
            </button>
            <div className="mt-4 text-center">
              <span className="text-sm text-slate-500">Already have an account? </span>
              <button type="button" onClick={() => setIsLogin(true)} className="text-sm text-blue-600 font-medium hover:underline">Sign In</button>
            </div>
          </form>
        )}
        
        <div className="mt-8 pt-6 border-t border-slate-100 text-center space-y-2">
          <p className="text-xs text-slate-400 font-medium">DEMO CREDENTIALS</p>
          <div className="flex justify-center gap-4 text-xs">
            <button onClick={() => { setIsLogin(true); setEmail('admin@linkmaster.ai'); setPassword('admin'); }} className="px-2 py-1 bg-slate-100 rounded text-slate-600 hover:bg-slate-200">
              Admin
            </button>
            <button onClick={() => { setIsLogin(true); setEmail('john@example.com'); setPassword('password'); }} className="px-2 py-1 bg-slate-100 rounded text-slate-600 hover:bg-slate-200">
              Client
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AppLayout: React.FC = () => {
  const { currentUser } = useStore();
  
  if (!currentUser) return <AuthScreen />;

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 ml-72 overflow-y-auto">
        <main className="p-8 max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/backlinks" element={<Backlinks />} />
            <Route path="/database" element={<Database />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <StoreProvider>
      <HashRouter>
        <AppLayout />
      </HashRouter>
    </StoreProvider>
  );
};

export default App;