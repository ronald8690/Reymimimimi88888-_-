import React, { useState } from 'react';
import { loginUser, registerUser } from '../services/storageService';
import { User } from '../types';
import { Lock, User as UserIcon, Mail, Key, ShieldCheck, Phone, ArrowRight, Zap } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

const ADMIN_SECRET_CODE = '102231913104822';

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  
  // Form States
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');
  const [showVerification, setShowVerification] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate network delay for smoother UX feel
    await new Promise(resolve => setTimeout(resolve, 800));

    if (isLogin) {
      if (username === ADMIN_SECRET_CODE) {
        const user = loginUser(username, '');
        if (user) {
          onLogin(user);
          return;
        }
      }

      if (!username || !password) {
        setError('Please enter username and password.');
        setIsLoading(false);
        return;
      }

      const user = loginUser(username, password);
      if (user) {
        onLogin(user);
      } else {
        setError('Invalid credentials provided.');
      }
    } else {
      if (!username || !email || !password || !confirmPassword) {
        setError('All fields are required.');
        setIsLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        setIsLoading(false);
        return;
      }

      const user = registerUser(username, email, password);
      if (user) {
        setShowVerification(true);
      } else {
        setError('Username already registered.');
      }
    }
    setIsLoading(false);
  };

  if (showVerification) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050b14] relative overflow-hidden">
        {/* Ambient Background */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>
        
        <div className="w-full max-w-md relative z-10 p-4 md:p-6">
          <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-6 md:p-8 text-center animate-fade-in">
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
              <ShieldCheck className="w-10 h-10 text-green-400" />
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">ID Registered</h2>
            <p className="text-slate-400 mb-8 text-sm leading-relaxed">
              Trader ID <span className="text-white font-mono font-bold bg-white/10 px-2 py-0.5 rounded">{username}</span> created successfully. Institutional access requires manual verification.
            </p>

            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-white/5 rounded-2xl p-1 mb-8">
              <a 
                href="https://wa.me/6285640326164" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-center gap-3 bg-white/5 hover:bg-green-600 text-white font-bold py-4 rounded-xl transition-all group"
              >
                <Phone className="w-5 h-5 group-hover:animate-bounce" />
                VERIFY VIA WHATSAPP
              </a>
            </div>

            <button 
              onClick={() => {
                setShowVerification(false);
                setIsLogin(true);
                setUsername('');
                setPassword('');
                setEmail('');
                setConfirmPassword('');
              }}
              className="text-slate-500 hover:text-white text-sm transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              Back to Login <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050b14] relative overflow-hidden selection:bg-blue-500/30">
      
      {/* Dynamic Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px]"></div>

      <div className="w-full max-w-lg relative z-10 p-4 md:p-6">
        <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] p-6 md:p-12 animate-fade-in">
          
          <div className="text-center mb-8 md:mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              <span className="text-[10px] font-bold text-blue-400 tracking-widest uppercase">SniperTrade v2.0</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 tracking-tighter">
              INSTITUTIONAL <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">VISION TERMINAL</span>
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
            
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Identity</label>
              <div className="relative group">
                <UserIcon className="absolute left-4 top-3.5 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950/50 border border-slate-700/50 rounded-xl py-3.5 pl-12 pr-4 text-slate-200 focus:border-blue-500/50 focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all placeholder:text-slate-600"
                  placeholder="Trader ID"
                />
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-1 animate-fade-in">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Contact</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950/50 border border-slate-700/50 rounded-xl py-3.5 pl-12 pr-4 text-slate-200 focus:border-blue-500/50 focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all placeholder:text-slate-600"
                    placeholder="Institutional Email"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Secure Key</label>
              <div className="relative group">
                <Key className="absolute left-4 top-3.5 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950/50 border border-slate-700/50 rounded-xl py-3.5 pl-12 pr-4 text-slate-200 focus:border-blue-500/50 focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all placeholder:text-slate-600"
                  placeholder="Password"
                />
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-1 animate-fade-in">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Confirm Key</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-3.5 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-slate-950/50 border border-slate-700/50 rounded-xl py-3.5 pl-12 pr-4 text-slate-200 focus:border-blue-500/50 focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all placeholder:text-slate-600"
                    placeholder="Repeat Password"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold py-4 rounded-xl transition-all transform active:scale-[0.98] shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 mt-4"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  {isLogin ? <Zap className="w-5 h-5 fill-current" /> : <ShieldCheck className="w-5 h-5" />}
                  {isLogin ? 'INITIALIZE TERMINAL' : 'REGISTER ACCESS'}
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-center">
              <p className="text-xs text-red-400 font-bold">{error}</p>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <button 
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-slate-500 hover:text-white text-sm transition-colors"
            >
              {isLogin ? "Don't have access? Apply here" : 'Already verified? Login here'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;