import React, { useState, useEffect } from 'react';
import { LayoutDashboard, LineChart, MessageSquare, Newspaper, History, LogOut, Lock, Phone, Clock, AlertTriangle, Menu, Sliders, X } from 'lucide-react';
import Auth from './components/Auth';
import AnalysisView from './components/AnalysisView'; // Now acts as Signal Terminal
import XSniperChat from './components/XSniperChat';
import AdminDashboard from './components/AdminDashboard';
import NewsFeed from './components/NewsFeed';
import { User, AnalysisResult } from './types';
import { getCurrentUser, logoutUser, getHistory } from './services/storageService';

type View = 'signals' | 'chat' | 'news' | 'admin' | 'history';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>('signals');
  const [history, setHistory] = useState<any[]>([]);
  const [latestSignal, setLatestSignal] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    const storedUser = getCurrentUser();
    if (storedUser) setUser(storedUser);
  }, []);

  useEffect(() => {
    if (currentView === 'history') {
      setHistory(getHistory());
    }
  }, [currentView]);

  const handleLogout = () => {
    logoutUser();
    setUser(null);
  };

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  // --- ACCESS CONTROL CHECKS ---

  // 1. Pending User Check
  if (user.role === 'pending') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-center">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-2xl animate-fade-in">
          <Lock className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-200 mb-2">Access Pending</h1>
          <p className="text-slate-400 text-sm mb-6">
            Akun Anda belum aktif. Mohon hubungi admin untuk verifikasi dan aktivasi akun.
          </p>
          
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 mb-6">
             <a 
              href="https://wa.me/6285640326164" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded transition-all mb-2"
            >
              <Phone className="w-4 h-4" />
              HUBUNGI ADMIN SNIPERXTRADE
            </a>
            <p className="text-lg font-mono font-bold text-slate-200">0856-4032-6164</p>
          </div>

          <button onClick={handleLogout} className="text-blue-400 hover:text-blue-300 text-sm underline">
            Kembali ke Login
          </button>
        </div>
      </div>
    );
  }

  // 2. Expired Subscription Check (Skip for Admin)
  const isExpired = user.role !== 'admin' && user.subscriptionEnd && new Date(user.subscriptionEnd).getTime() < Date.now();

  if (isExpired) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-center">
        <div className="w-full max-w-md bg-slate-900 border border-red-900/50 rounded-xl p-8 shadow-2xl animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-red-600"></div>
          <Clock className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-200 mb-2">Subscription Expired</h1>
          <p className="text-slate-400 text-sm mb-6">
            Masa berlaku akses Anda telah berakhir pada <br/>
            <span className="font-mono text-red-400">{new Date(user.subscriptionEnd!).toLocaleDateString()}</span>.
          </p>
          
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 mb-6">
             <p className="text-xs text-slate-500 uppercase font-bold mb-3">PERPANJANG AKSES</p>
             <a 
              href="https://wa.me/6285640326164?text=Halo%20Admin,%20saya%20ingin%20perpanjang%20langganan%20SniperTrade%20ID:%20" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded transition-all mb-2"
            >
              <Phone className="w-4 h-4" />
              HUBUNGI ADMIN
            </a>
          </div>

          <button onClick={handleLogout} className="text-slate-500 hover:text-slate-300 text-sm underline">
            Logout
          </button>
        </div>
      </div>
    );
  }

  // --- MAIN APP ---

  const NavItem = ({ view, icon: Icon, label, mobile = false }: { view: View; icon: any; label: string; mobile?: boolean }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={mobile 
        ? `flex flex-col items-center justify-center w-full py-2 transition-colors ${currentView === view ? 'text-blue-500' : 'text-slate-500 hover:text-slate-300'}`
        : `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all mb-1 ${currentView === view ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`
      }
    >
      <Icon className={mobile ? "w-6 h-6 mb-1" : "w-5 h-5"} />
      <span className={mobile ? "text-[10px] font-bold" : "font-medium"}>{label}</span>
    </button>
  );

  return (
    // Use h-[100dvh] for mobile browsers to handle address bar correctly
    <div className="h-[100dvh] bg-slate-950 flex overflow-hidden">
      {/* Sidebar (Desktop) */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-800">
           <h1 className="text-xl font-bold font-mono text-slate-100 tracking-tighter">
             SNIPER<span className="text-blue-500">TRADE</span>
           </h1>
           <p className="text-[10px] text-slate-500 tracking-widest mt-1">VISION 3.0</p>
        </div>

        <nav className="flex-1 p-4">
          <NavItem view="signals" icon={LineChart} label="Signal Terminal" />
          <NavItem view="chat" icon={MessageSquare} label="X-Sniper Mentor" />
          <NavItem view="news" icon={Newspaper} label="Live News" />
          <NavItem view="history" icon={History} label="Trade History" />
          
          {user.role === 'admin' && (
            <div className="mt-4 pt-4 border-t border-slate-800">
               <p className="px-4 text-xs font-bold text-slate-600 uppercase mb-2">Administrator</p>
               <NavItem view="admin" icon={Sliders} label="Admin Panel" />
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300">
              {user.username.substring(0,2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-slate-200 truncate">{user.username}</p>
              <div className="flex items-center gap-1">
                 <div className="w-2 h-2 rounded-full bg-green-500"></div>
                 <p className="text-[10px] text-slate-500 uppercase">{user.role}</p>
              </div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-2 justify-center px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-colors text-sm"
          >
            <LogOut className="w-4 h-4" /> Disconnect
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* GLOBAL SIGNAL BANNER */}
        {latestSignal && !latestSignal.rejectionReason && (
          <div className={`${latestSignal.status === 'BUY' ? 'bg-green-600' : 'bg-red-600'} text-white p-3 shadow-lg flex items-center justify-between animate-fade-in relative z-50 flex-shrink-0`}>
            <div className="flex items-center gap-3">
                <div className="bg-white/20 p-1.5 rounded text-xs font-bold">SIGNAL ACTIVE</div>
                <div>
                    <span className="font-black text-lg tracking-tight mr-2">{latestSignal.status}</span>
                    <span className="font-mono font-bold text-sm md:text-base">{latestSignal.pair}</span>
                </div>
            </div>
            <div className="hidden md:flex items-center gap-4 font-mono text-sm">
                <div>EP: {latestSignal.execution?.entry}</div>
                <div>TP: {latestSignal.execution?.tp}</div>
            </div>
            <button onClick={() => setLatestSignal(null)} className="p-1 hover:bg-white/20 rounded">
                <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Mobile Header */}
        <header className="h-14 border-b border-slate-800 flex items-center justify-between px-4 bg-slate-950/80 backdrop-blur z-10 md:hidden flex-shrink-0">
           <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
             <div>
               <span className="font-bold text-slate-100 block text-sm">SNIPERTRADE <span className="text-blue-500">V3</span></span>
             </div>
           </div>
           <button onClick={handleLogout}><LogOut className="w-4 h-4 text-slate-400" /></button>
        </header>

        {/* Scrollable Content Area */}
        {/* pb-20 added to clear bottom nav on mobile */}
        <div className="flex-1 overflow-y-auto p-0 pb-20 md:pb-0 h-full scroll-smooth">
          {currentView === 'signals' && <AnalysisView onSignalFound={setLatestSignal} />}
          {currentView === 'chat' && (
            <div className="h-full p-4 lg:p-8">
              <XSniperChat />
            </div>
          )}
          {currentView === 'news' && (
             <div className="h-full p-4 lg:p-8">
               <NewsFeed />
             </div>
          )}
          {currentView === 'admin' && user.role === 'admin' && (
            <div className="p-4 lg:p-8">
              <AdminDashboard />
            </div>
          )}
          {currentView === 'history' && (
             <div className="p-4 lg:p-8">
                <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-xl animate-fade-in pb-24 md:pb-6">
                  <h2 className="text-xl font-bold text-slate-100 mb-6 flex items-center gap-2"><History className="text-blue-500"/> Trade History</h2>
                  <div className="space-y-4">
                    {history.length === 0 ? <p className="text-slate-500">No history found.</p> : history.map((item, idx) => (
                      <div key={idx} className="p-4 bg-slate-950 border border-slate-800 rounded-lg flex justify-between items-center">
                        <div>
                          <span className="font-mono font-bold text-blue-400 text-lg mr-3">{item.pair}</span>
                          <span className={`text-xs px-2 py-0.5 rounded ${item.status === 'BUY' ? 'bg-green-900 text-green-400' : 'bg-red-900 text-red-400'}`}>{item.status}</span>
                          <p className="text-xs text-slate-500 mt-1">{new Date(item.timestamp || Date.now()).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <span className={`font-bold ${item.outcome === 'WIN' ? 'text-green-500' : item.outcome === 'LOSS' ? 'text-red-500' : 'text-slate-500'}`}>
                            {item.outcome || 'PENDING'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
             </div>
          )}
        </div>
        
        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-slate-800 bg-slate-950 flex justify-between px-6 py-2 fixed bottom-0 w-full z-50 shadow-2xl">
            <NavItem view="signals" icon={LineChart} label="Signal" mobile />
            <NavItem view="chat" icon={MessageSquare} label="AI" mobile />
            <NavItem view="news" icon={Newspaper} label="News" mobile />
            <NavItem view="history" icon={History} label="History" mobile />
        </div>

      </main>
    </div>
  );
};

export default App;