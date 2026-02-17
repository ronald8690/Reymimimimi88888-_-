import { User, AnalysisResult } from '../types';

const USERS_KEY = 'snipertrade_users';
const CURRENT_USER_KEY = 'snipertrade_current_user';
const HISTORY_KEY = 'snipertrade_history';
const ADMIN_SECRET_CODE = '102231913104822';

export const getUsers = (): User[] => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveUser = (user: User): void => {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const updateUser = (updatedUser: User): void => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === updatedUser.id);
  if (index !== -1) {
    users[index] = updatedUser;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};

export const loginUser = (username: string, password?: string): User | null => {
  const users = getUsers();

  // SPECIAL LOGIC: MASTER ADMIN CODE LOGIN
  if (username === ADMIN_SECRET_CODE) {
    const adminSession: User = {
        id: 'master-admin-session',
        username: 'Administrator',
        role: 'admin',
        subscriptionEnd: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10).toISOString()
    };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(adminSession));
    return adminSession;
  }

  const user = users.find(u => u.username === username);
  
  if (user) {
    if (user.password && password !== user.password) {
      return null;
    }
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return user;
  }
  return null;
};

export const registerUser = (username: string, email: string, password?: string, adminCode?: string): User | null => {
  const users = getUsers();
  if (users.find(u => u.username === username)) return null;
  if (username === ADMIN_SECRET_CODE) return null;

  const role = 'pending';
  
  const newUser: User = {
    id: Date.now().toString(),
    username,
    email,
    password,
    role: role
  };
  saveUser(newUser);
  return newUser;
};

export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  return data ? JSON.parse(data) : null;
};

export const logoutUser = (): void => {
  localStorage.removeItem(CURRENT_USER_KEY);
};

export const saveHistory = (analysis: AnalysisResult): void => {
  const data = localStorage.getItem(HISTORY_KEY);
  const history = data ? JSON.parse(data) : [];
  // Add ID if missing
  const item = { ...analysis, id: analysis.id || Date.now().toString(), timestamp: Date.now(), outcome: 'PENDING' };
  history.unshift(item);
  // Keep last 50
  if (history.length > 50) history.pop();
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
};

export const getHistory = (): AnalysisResult[] => {
  const data = localStorage.getItem(HISTORY_KEY);
  return data ? JSON.parse(data) : [];
};

// NEW: Update the outcome of a trade to "teach" the system
export const updateTradeOutcome = (id: string, outcome: 'WIN' | 'LOSS'): void => {
  const history = getHistory();
  const index = history.findIndex(h => h.id === id);
  if (index !== -1) {
    history[index].outcome = outcome;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }
};

// NEW: Calculate real performance to feed back into AI
export const getPerformanceMetrics = () => {
  const history = getHistory();
  const closedTrades = history.filter(h => h.outcome === 'WIN' || h.outcome === 'LOSS');
  
  if (closedTrades.length === 0) return { winRate: 0, totalTrades: 0 };
  
  const wins = closedTrades.filter(h => h.outcome === 'WIN').length;
  const winRate = Math.round((wins / closedTrades.length) * 100);
  
  return { winRate, totalTrades: closedTrades.length };
};