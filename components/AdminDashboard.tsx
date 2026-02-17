import React, { useState, useEffect } from 'react';
import { getUsers, updateUser } from '../services/storageService';
import { User } from '../types';
import { Shield, Check, X, Clock, Calendar, Users, AlertCircle, Search, Trash2, Wifi, WifiOff } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setUsers(getUsers());
  };

  const handleGrantAccess = (user: User, days: number) => {
    const now = Date.now();
    // If user already has active sub, add to it. If expired or new, start from now.
    const currentEnd = user.subscriptionEnd ? new Date(user.subscriptionEnd).getTime() : 0;
    const basisTime = currentEnd > now ? currentEnd : now;
    
    const newEnd = new Date(basisTime + (days * 24 * 60 * 60 * 1000)).toISOString();

    const updated: User = { 
      ...user, 
      role: 'active', 
      subscriptionEnd: newEnd 
    };
    
    updateUser(updated);
    refreshData();
  };

  const handleRevoke = (user: User) => {
    const updated: User = { ...user, role: 'pending', subscriptionEnd: undefined };
    updateUser(updated);
    refreshData();
  };

  // Helper to format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', { 
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
  };

  // Helper to get remaining days
  const getRemainingTime = (dateString?: string) => {
    if (!dateString) return null;
    const diff = new Date(dateString).getTime() - Date.now();
    if (diff <= 0) return 'Expired';
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    return `${days} Days Left`;
  };

  const pendingUsers = users.filter(u => u.role === 'pending');
  const activeUsers = users.filter(u => u.role !== 'pending' && u.role !== 'admin');
  
  // Stats
  const totalUsers = users.length - 1; // exclude admin
  const activeCount = users.filter(u => u.role === 'active').length;
  const pendingCount = pendingUsers.length;

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 flex items-center gap-4">
          <div className="p-3 bg-blue-600/20 rounded-lg text-blue-500"><Users /></div>
          <div>
            <p className="text-slate-400 text-xs uppercase font-bold">Total Traders</p>
            <h3 className="text-2xl font-bold text-slate-100">{totalUsers}</h3>
          </div>
        </div>
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 flex items-center gap-4">
          <div className="p-3 bg-green-600/20 rounded-lg text-green-500"><Wifi /></div>
          <div>
            <p className="text-slate-400 text-xs uppercase font-bold">Active Access</p>
            <h3 className="text-2xl font-bold text-slate-100">{activeCount}</h3>
          </div>
        </div>
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 flex items-center gap-4">
          <div className="p-3 bg-yellow-600/20 rounded-lg text-yellow-500"><AlertCircle /></div>
          <div>
            <p className="text-slate-400 text-xs uppercase font-bold">Pending Verification</p>
            <h3 className="text-2xl font-bold text-slate-100">{pendingCount}</h3>
          </div>
        </div>
      </div>

      {/* SECTION 1: VERIFICATION QUEUE */}
      {pendingUsers.length > 0 && (
        <div className="bg-slate-900 rounded-xl border border-yellow-500/30 overflow-hidden shadow-2xl">
          <div className="bg-yellow-500/10 p-4 border-b border-yellow-500/20 flex items-center gap-2">
            <Shield className="text-yellow-500 w-5 h-5" />
            <h2 className="font-bold text-yellow-500">PENDING REQUESTS ({pendingUsers.length})</h2>
          </div>
          <div className="p-4 grid gap-4">
            {pendingUsers.map(user => (
              <div key={user.id} className="bg-slate-950 border border-slate-800 p-4 rounded-lg flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center font-bold text-slate-400">
                    {user.username.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-slate-200 text-lg">{user.username}</p>
                    <p className="text-sm text-slate-500">{user.email || 'No Email'}</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
                  <span className="text-xs font-bold text-slate-500 uppercase mr-2 self-center hidden md:block">Grant Access:</span>
                  <button 
                    onClick={() => handleGrantAccess(user, 7)}
                    className="px-4 py-2 bg-slate-800 hover:bg-green-600 text-slate-300 hover:text-white rounded text-sm font-bold transition-all border border-slate-700 hover:border-green-500"
                  >
                    +7 Days
                  </button>
                  <button 
                    onClick={() => handleGrantAccess(user, 30)}
                    className="px-4 py-2 bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white rounded text-sm font-bold transition-all border border-slate-700 hover:border-blue-500"
                  >
                    +1 Month
                  </button>
                  <button 
                    onClick={() => handleGrantAccess(user, 365)}
                    className="px-4 py-2 bg-slate-800 hover:bg-purple-600 text-slate-300 hover:text-white rounded text-sm font-bold transition-all border border-slate-700 hover:border-purple-500"
                  >
                    +1 Year
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: MEMBER DATABASE */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Users className="text-blue-500" /> Member Database
          </h2>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search username..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-950 uppercase font-mono text-xs">
              <tr>
                <th className="px-6 py-4">User Info</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Subscription End</th>
                <th className="px-6 py-4 text-right">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {activeUsers.filter(u => u.username.toLowerCase().includes(filter.toLowerCase())).map((user) => {
                const isExpired = user.subscriptionEnd && new Date(user.subscriptionEnd).getTime() < Date.now();
                const timeLeft = getRemainingTime(user.subscriptionEnd);

                return (
                  <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center font-bold text-xs">
                          {user.username.substring(0,2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-200">{user.username}</p>
                          <p className="text-xs text-slate-500">{user.email || 'No ID'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {isExpired ? (
                        <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-red-500/20 text-red-400 flex w-fit items-center gap-1">
                          <WifiOff className="w-3 h-3" /> Expired
                        </span>
                      ) : (
                         <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-green-500/20 text-green-400 flex w-fit items-center gap-1">
                          <Wifi className="w-3 h-3" /> Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-300">
                      <div>{formatDate(user.subscriptionEnd)}</div>
                      <div className={`text-xs mt-1 ${isExpired ? 'text-red-500' : 'text-blue-400'}`}>
                        {timeLeft}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <div className="flex justify-end gap-2">
                         <button 
                           title="Extend 30 Days"
                           onClick={() => handleGrantAccess(user, 30)}
                           className="p-2 bg-slate-800 hover:bg-blue-600 text-slate-400 hover:text-white rounded border border-slate-700 transition-colors"
                         >
                           <Calendar className="w-4 h-4" />
                         </button>
                         <button 
                           title="Revoke Access"
                           onClick={() => handleRevoke(user)}
                           className="p-2 bg-slate-800 hover:bg-red-600 text-slate-400 hover:text-white rounded border border-slate-700 transition-colors"
                         >
                           <X className="w-4 h-4" />
                         </button>
                       </div>
                    </td>
                  </tr>
                );
              })}
              {activeUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500 italic">
                    No active users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;