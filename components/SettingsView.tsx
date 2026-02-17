import React, { useState, useEffect } from 'react';
import { Server, Wifi, WifiOff, Shield, Radio, CheckCircle2, AlertCircle } from 'lucide-react';

const SettingsView: React.FC = () => {
  const [mt5Id, setMt5Id] = useState('');
  const [server, setServer] = useState('MetaQuotes-Demo');
  const [isConnected, setIsConnected] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  // New: In-App Message State instead of Notifications
  const [uiMessage, setUiMessage] = useState<{ type: 'success' | 'info' | 'error', text: string } | null>(null);

  useEffect(() => {
    // Load settings
    const savedId = localStorage.getItem('sniper_mt5_id');
    const savedServer = localStorage.getItem('sniper_mt5_server');
    const savedConnected = localStorage.getItem('sniper_mt5_connected');
    
    if (savedId) setMt5Id(savedId);
    if (savedServer) setServer(savedServer);
    if (savedConnected === 'true') setIsConnected(true);
  }, []);

  const showMessage = (type: 'success' | 'info' | 'error', text: string) => {
    setUiMessage({ type, text });
    // Auto hide after 4 seconds
    setTimeout(() => setUiMessage(null), 4000);
  };

  const handleConnect = () => {
    if (!mt5Id) {
      showMessage('error', 'Please enter a valid Login ID.');
      return;
    }
    
    // Simulate Connection Handshake
    const btn = document.getElementById('connect-btn');
    if (btn) btn.innerText = 'Connecting...';
    
    setTimeout(() => {
      setIsConnected(true);
      localStorage.setItem('sniper_mt5_id', mt5Id);
      localStorage.setItem('sniper_mt5_server', server);
      localStorage.setItem('sniper_mt5_connected', 'true');
      if (btn) btn.innerText = 'Connected';
      
      showMessage('success', `Connected to MT5 Bridge (${server}). Signals will sync.`);
    }, 1500);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    localStorage.setItem('sniper_mt5_connected', 'false');
    showMessage('info', 'Account disconnected.');
  };

  return (
    <div className="h-full bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-y-auto custom-scrollbar p-6 animate-fade-in pb-24 md:pb-6 relative">
      
      {/* UI ALERT MESSAGE OVERLAY */}
      {uiMessage && (
        <div className={`fixed top-20 right-4 md:right-10 z-50 p-4 rounded-xl shadow-2xl border flex items-center gap-3 animate-fade-in max-w-sm ${
          uiMessage.type === 'success' ? 'bg-slate-900 border-green-500 text-green-400' :
          uiMessage.type === 'error' ? 'bg-slate-900 border-red-500 text-red-400' :
          'bg-slate-900 border-blue-500 text-blue-400'
        }`}>
           {uiMessage.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : 
            uiMessage.type === 'error' ? <AlertCircle className="w-6 h-6" /> : 
            <Radio className="w-6 h-6" />}
           <div>
             <h4 className="font-bold text-sm uppercase">{uiMessage.type === 'success' ? 'SYSTEM CONNECTED' : 'SYSTEM ALERT'}</h4>
             <p className="text-xs text-slate-300">{uiMessage.text}</p>
           </div>
        </div>
      )}

      <h2 className="text-2xl font-bold text-slate-100 mb-6 flex items-center gap-2">
        <Server className="text-blue-500" /> SYSTEM CONFIGURATION
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* BROKER CONNECTION */}
        <div className="space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 relative overflow-hidden">
            {isConnected && (
               <div className="absolute top-0 left-0 w-1 h-full bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]"></div>
            )}
            <div className="flex justify-between items-start mb-6">
               <div>
                  <h3 className="font-bold text-slate-200">MT5 Bridge Connection</h3>
                  <p className="text-xs text-slate-500 mt-1">Status: {isConnected ? <span className="text-green-400 font-bold">ONLINE</span> : <span className="text-slate-500">OFFLINE</span>}</p>
               </div>
               <div className={`p-3 rounded-full transition-all ${isConnected ? 'bg-green-500/20 text-green-500 animate-pulse' : 'bg-slate-800 text-slate-500'}`}>
                  {isConnected ? <Wifi className="w-6 h-6" /> : <WifiOff className="w-6 h-6" />}
               </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Login ID</label>
                <input 
                  type="text" 
                  value={mt5Id}
                  onChange={(e) => setMt5Id(e.target.value)}
                  disabled={isConnected}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 font-mono disabled:opacity-50 focus:border-blue-500 focus:outline-none transition-colors"
                  placeholder="Enter MT5 Account ID"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Server</label>
                <select 
                  value={server}
                  onChange={(e) => setServer(e.target.value)}
                  disabled={isConnected}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 disabled:opacity-50 focus:border-blue-500 focus:outline-none"
                >
                  <option>MetaQuotes-Demo</option>
                  <option>Valetax-Intl</option>
                  <option>Valetax-Demo</option>
                  <option>HFM-Live</option>
                  <option>HFM-Demo</option>
                  <option>Markets4You-Live</option>
                  <option>Markets4You-Demo</option>
                  <option>Exness-Real</option>
                  <option>ICMarkets-Live</option>
                  <option>Oanda-Live</option>
                  <option>XM-Real</option>
                </select>
              </div>

              {!isConnected ? (
                <button 
                  id="connect-btn"
                  onClick={handleConnect}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-blue-500/20"
                >
                  CONNECT ACCOUNT
                </button>
              ) : (
                <button 
                  onClick={handleDisconnect}
                  className="w-full bg-slate-800 hover:bg-red-900/30 hover:text-red-400 text-slate-400 font-bold py-3 rounded-lg transition-all border border-slate-700 hover:border-red-500/50"
                >
                  DISCONNECT
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ALERTS & INFO */}
        <div className="space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6">
             <h3 className="font-bold text-slate-200 mb-4 flex items-center gap-2">
                <Radio className="w-5 h-5 text-purple-500" /> Preferences
             </h3>
             
             <div className="space-y-4">
                {/* Removed Browser Notification Toggle as we now use In-App Messages */}
                
                <div className="flex items-center justify-between p-4 bg-slate-900 rounded-lg border border-slate-800">
                   <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-500/10 rounded text-purple-400"><Radio className="w-5 h-5" /></div>
                      <div>
                         <p className="text-sm font-bold text-slate-200">System Sound</p>
                         <p className="text-xs text-slate-500">Play sonar effect on signals</p>
                      </div>
                   </div>
                   <button 
                     onClick={() => {
                        setSoundEnabled(!soundEnabled);
                        showMessage('info', soundEnabled ? 'System sounds muted.' : 'System sounds enabled.');
                     }}
                     className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                       soundEnabled ? 'bg-green-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                     }`}
                   >
                     {soundEnabled ? 'ON' : 'OFF'}
                   </button>
                </div>
             </div>

             <div className="mt-6 p-4 bg-blue-900/10 border border-blue-500/20 rounded-lg">
                <div className="flex items-start gap-3">
                   <Shield className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                   <div>
                      <p className="text-xs font-bold text-blue-400 mb-1">SECURITY PROTOCOL</p>
                      <p className="text-[10px] text-blue-300/70 leading-relaxed">
                         This terminal operates as a <strong>Non-Custodial Signal Provider</strong>. 
                         Trades are analyzed via institutional logic but execution requires manual confirmation 
                         on your linked MT5 terminal for security.
                      </p>
                   </div>
                </div>
             </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default SettingsView;