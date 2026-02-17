export type UserRole = 'pending' | 'active' | 'admin';

export interface User {
  id: string;
  username: string;
  email?: string;
  password?: string;
  role: UserRole;
  subscriptionEnd?: string;
}

export interface Coordinates {
  x1: number; // 0-100 percentage
  y1: number; // 0-100 percentage
  x2: number; // 0-100 percentage
  y2: number; // 0-100 percentage
}

export interface AnalysisResult {
  id?: string; // Unique ID for tracking
  timestamp?: number;
  pair: string;
  timeframe?: string;
  status: 'BUY' | 'SELL' | 'WAIT';
  rejectionReason?: string;
  execution?: {
    entry: number;
    sl: number;
    tp: number;
    lotSize: number;
    riskAmount: number;
    rrRatio: number; // Risk to Reward Ratio
  };
  visualAnalysis?: {
    strategy: string; // e.g. "SMC Liquidity Sweep", "ICT Order Block", "Trend Continuation"
    
    // SMC Specific Components
    marketStructure: string; // "Bullish BoS", "Bearish ChoCh", "Range Accumulation"
    marketStructureCoords?: Coordinates;
    
    entryZone: string; // "Bullish Order Block", "Fair Value Gap (FVG)", "Mitigation Block"
    entryZoneCoords?: Coordinates;
    
    keyLevel: string; // "Buy-side Liquidity (BSL)", "Sell-side Liquidity (SSL)", "Previous Daily High"
    keyLevelCoords?: Coordinates;
  };
  profitProjection: string;
  confidence: number; // 0-100
  winRate: number; // 0-100
  outcome?: 'WIN' | 'LOSS' | 'PENDING'; // For AI Learning
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface NewsItem {
  id: string;
  title: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  currency: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  forecast?: string;
  previous?: string;
}