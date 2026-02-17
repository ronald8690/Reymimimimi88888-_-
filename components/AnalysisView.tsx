import React, { useState, useEffect, useRef } from 'react';
import { Upload, TrendingUp, TrendingDown, AlertTriangle, Shield, Zap, RotateCcw, Copy, Check, Target, ThumbsUp, ThumbsDown, BrainCircuit, X, Camera, Eye } from 'lucide-react';
import { analyzeChart } from '../services/geminiService';
import { AnalysisResult } from '../types';
import ChartAnnotator from './ChartAnnotator';
import { saveHistory, getPerformanceMetrics, updateTradeOutcome } from '../services/storageService';

interface AnalysisViewProps {
  onSignalFound?: (result: AnalysisResult) => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ onSignalFound }) => {
  // TradingView State
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [currentSymbol, setCurrentSymbol] = useState("OANDA:XAUUSD");
  
  // AI Analysis State
  const [showAnalysisOverlay, setShowAnalysisOverlay] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [balance, setBalance] = useState<number>(1000);
  const [risk, setRisk] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [realStats, setRealStats] = useState({ winRate: 0, totalTrades: 0 });
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setRealStats(getPerformanceMetrics());
  }, []);

  // Initialize TradingView Widget
  useEffect(() => {
    if (!chartContainerRef.current) return;
    
    // Clear existing
    chartContainerRef.current.innerHTML = '';

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      "autosize": true,
      "symbol": currentSymbol,
      "interval": "60",
      "timezone": "Etc/UTC",
      "theme": "dark",
      "style": "1",
      "locale": "en",
      "enable_publishing": false,
      "backgroundColor": "rgba(15, 23, 42, 1)",
      "gridColor": "rgba(30, 41, 59, 0.5)",
      "hide_top_toolbar": false,
      "hide_legend": false,
      "save_image": false,
      "calendar": false,
      "hide_volume": false,
      "support_host": "https://www.tradingview.com"
    });
    chartContainerRef.current.appendChild(script);
  }, [currentSymbol]);

  const playAlertSound = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.2);
    
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);
  };

  const performAnalysis = async (base64Data: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setFeedbackGiven(false);

    try {
      const currentStats = getPerformanceMetrics();
      setRealStats(currentStats);
      
      const analysis = await analyzeChart(base64Data, balance, risk, currentStats);
      
      setResult(analysis);
      if (!analysis.rejectionReason) {
          saveHistory(analysis);
          playAlertSound();
          if (onSignalFound) onSignalFound(analysis);
      }
    } catch (err) {
      setError("Analysis Failed. Ensure image is a clear price chart.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        const base64Data = base64.split(',')[1];
        performAnalysis(base64Data);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleReset = () => {
    setResult(null);
    setFile(null);
    setImagePreview(null);
    setFeedbackGiven(false);
    setShowAnalysisOverlay(false);
    setRealStats(getPerformanceMetrics());
  };

  const handleFeedback = (outcome: 'WIN' | 'LOSS') => {
    if (result && result.id) {
        updateTradeOutcome(result.id, outcome);
        setFeedbackGiven(true);
        setRealStats(getPerformanceMetrics());
    }
  };

  const copyToClipboard = (text: string | number | undefined, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text.toString());
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-slate-950">
      
      {/* 1. TRADINGVIEW LAYER (Always Present) */}
      <div className="flex-1 w-full h-full relative">
         <div ref={chartContainerRef} className="w-full h-full" />
         
         {/* FLOATING ACTION BUTTON FOR AI */}
         {/* MOBILE FIX: bottom-24 to clear the bottom nav bar, md:bottom-8 for desktop */}
         {!showAnalysisOverlay && (
           <div className="absolute bottom-24 md:bottom-8 left-1/2 transform -translate-x-1/2 z-30 w-full flex justify-center pointer-events-none">
              <label className="cursor-pointer group relative flex items-center justify-center pointer-events-auto">
                 <input type="file" className="hidden" onChange={(e) => { setShowAnalysisOverlay(true); handleFileChange(e); }} accept="image/*" />
                 <div className="absolute inset-0 bg-blue-500 rounded-full blur opacity-40 group-hover:opacity-75 transition-opacity animate-pulse"></div>
                 <div className="relative flex items-center gap-3 bg-slate-900 border border-blue-500/50 text-white px-6 py-4 rounded-full shadow-2xl hover:scale-105 transition-transform">
                    <Camera className="w-6 h-6 text-blue-400" />
                    <div>
                       <span className="block text-sm font-bold tracking-wider">AI SCAN</span>
                       <span className="block text-[9px] text-blue-300 font-mono">CAPTURE CHART</span>
                    </div>
                 </div>
              </label>
           </div>
         )}
      </div>

      {/* 2. ANALYSIS OVERLAY (Slides up/in when active) */}
      {(showAnalysisOverlay || loading || result) && (
        <div className="absolute inset-0 z-40 bg-slate-950/95 backdrop-blur-md flex flex-col md:flex-row overflow-hidden animate-fade-in">
           
           {/* HEADER / CLOSE BUTTON */}
           <div className="absolute top-4 right-4 z-50">
              <button onClick={handleReset} className="p-2 bg-slate-800 rounded-full hover:bg-red-500/20 hover:text-red-400 transition-colors shadow-lg border border-slate-700">
                 <X className="w-6 h-6" />
              </button>
           </div>

           {/* LEFT: VISUALIZER */}
           {/* Mobile: h-2/5 (40% height) for image. Desktop: h-full (100%) */}
           <div className="flex-shrink-0 h-[40%] md:h-full md:flex-1 relative bg-slate-900 p-4 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-800">
              {loading && (
                 <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/80">
                    <div className="relative w-24 h-24 md:w-64 md:h-64 border border-blue-500/30 rounded-full flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full border-t-2 border-blue-500 animate-spin"></div>
                        <div className="absolute inset-4 rounded-full border-b-2 border-purple-500 animate-spin-reverse"></div>
                        <div className="flex flex-col items-center animate-pulse">
                            <Zap className="w-6 h-6 md:w-8 md:h-8 text-blue-400 mb-2" />
                            <span className="text-[10px] md:text-xs font-mono font-bold text-blue-300">SCANNING...</span>
                        </div>
                    </div>
                 </div>
              )}
              {imagePreview && (
                 <div className="w-full h-full flex items-center justify-center relative">
                    <ChartAnnotator imageSrc={imagePreview} analysis={result} />
                    {result?.rejectionReason && (
                      <div className="absolute inset-0 bg-slate-950/90 flex items-center justify-center z-20 p-6 text-center">
                          <div>
                            <Shield className="w-12 h-12 text-red-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-red-400 mb-2">REJECTED</h3>
                            <p className="text-slate-400 mb-4">{result.rejectionReason}</p>
                            <button onClick={handleReset} className="px-4 py-2 bg-slate-800 rounded border border-slate-700 hover:border-white">Try Again</button>
                          </div>
                      </div>
                    )}
                 </div>
              )}
           </div>

           {/* RIGHT: DATA TERMINAL */}
           {/* Mobile: h-3/5 (60% height) for data + padding bottom for scrolling */}
           <div className="flex-1 md:h-full bg-slate-950 overflow-y-auto p-4 md:p-8 custom-scrollbar pb-24 md:pb-8">
              
              {result && !result.rejectionReason && (
                <div className="space-y-4 md:space-y-6 max-w-xl mx-auto">
                   
                   {/* SIGNAL HEADER */}
                   <div className={`p-4 md:p-6 rounded-2xl border flex items-center justify-between shadow-2xl relative overflow-hidden ${
                      result.status === 'BUY' ? 'bg-gradient-to-r from-green-900 to-green-800 border-green-500' :
                      result.status === 'SELL' ? 'bg-gradient-to-r from-red-900 to-red-800 border-red-500' :
                      'bg-slate-800 border-slate-600'
                   }`}>
                      <div className="relative z-10">
                         <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="bg-black/30 px-2 py-1 rounded text-[10px] font-bold text-white/70 uppercase tracking-widest">{result.timeframe || 'M15'}</span>
                            <span className="text-xs font-bold text-white/70">{result.pair}</span>
                            
                            {/* Real Performance Metrics */}
                            {realStats.totalTrades > 0 && (
                               <div className="flex items-center gap-1 bg-black/30 px-2 py-1 rounded border border-white/10">
                                  <Target className="w-3 h-3 text-yellow-400" />
                                  <span className="text-[10px] font-bold text-yellow-400 uppercase tracking-wide">
                                     WR: {realStats.winRate}% ({realStats.totalTrades})
                                  </span>
                               </div>
                            )}
                         </div>
                         <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter shadow-sm">{result.status}</h1>
                      </div>
                      <div className="relative z-10 bg-white/10 p-3 md:p-4 rounded-full backdrop-blur">
                          {result.status === 'BUY' ? <TrendingUp className="w-8 h-8 md:w-10 md:h-10 text-white" /> : <TrendingDown className="w-8 h-8 md:w-10 md:h-10 text-white" />}
                      </div>
                   </div>

                   {/* CONFIDENCE & AI STATS */}
                   <div className="grid grid-cols-2 gap-3 md:gap-4">
                      <div className="bg-slate-900 border border-slate-800 p-3 md:p-4 rounded-xl">
                          <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">AI Confidence</p>
                          <div className="flex items-end gap-2">
                             <span className="text-xl md:text-2xl font-mono font-bold text-white">{result.confidence}%</span>
                             <div className="h-2 flex-1 bg-slate-800 rounded-full mb-2 overflow-hidden">
                                <div className="h-full bg-blue-500" style={{width: `${result.confidence}%`}}></div>
                             </div>
                          </div>
                      </div>
                      <div className="bg-slate-900 border border-slate-800 p-3 md:p-4 rounded-xl">
                          <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Win Rate Proj.</p>
                          <span className="text-xl md:text-2xl font-mono font-bold text-green-400">{result.winRate}%</span>
                      </div>
                   </div>

                   {/* ENTRY BLOCK */}
                   <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                      <div className="p-3 md:p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
                         <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">ENTRY ZONE</p>
                            <p className="text-2xl md:text-3xl font-mono font-bold text-blue-400">{result.execution?.entry}</p>
                         </div>
                         <button onClick={() => copyToClipboard(result.execution?.entry, 'entry')} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                            {copied === 'entry' ? <Check className="w-5 h-5 text-green-500"/> : <Copy className="w-5 h-5 text-slate-400" />}
                         </button>
                      </div>
                      <div className="grid grid-cols-2 divide-x divide-slate-800">
                          <div className="p-3 md:p-4 hover:bg-slate-800/30 transition-colors">
                             <div className="flex justify-between items-start mb-1">
                                <p className="text-[10px] font-bold text-slate-500 uppercase">TAKE PROFIT</p>
                                <button onClick={() => copyToClipboard(result.execution?.tp, 'tp')}>
                                   {copied === 'tp' ? <Check className="w-3 h-3 text-green-500"/> : <Copy className="w-3 h-3 text-slate-500" />}
                                </button>
                             </div>
                             <p className="text-lg md:text-xl font-mono font-bold text-green-400">{result.execution?.tp}</p>
                          </div>
                          <div className="p-3 md:p-4 hover:bg-slate-800/30 transition-colors">
                             <div className="flex justify-between items-start mb-1">
                                <p className="text-[10px] font-bold text-slate-500 uppercase">STOP LOSS</p>
                                <button onClick={() => copyToClipboard(result.execution?.sl, 'sl')}>
                                   {copied === 'sl' ? <Check className="w-3 h-3 text-green-500"/> : <Copy className="w-3 h-3 text-slate-500" />}
                                </button>
                             </div>
                             <p className="text-lg md:text-xl font-mono font-bold text-red-400">{result.execution?.sl}</p>
                          </div>
                      </div>
                   </div>

                   {/* STRATEGY NOTE */}
                   <div className="p-3 md:p-4 bg-blue-900/10 border border-blue-500/20 rounded-xl">
                      <div className="flex items-start gap-3">
                         <BrainCircuit className="w-5 h-5 text-blue-400 mt-1" />
                         <div>
                            <p className="text-xs font-bold text-blue-300 uppercase mb-1">Strategy Logic</p>
                            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">{result.visualAnalysis?.strategy} - {result.visualAnalysis?.marketStructure}</p>
                         </div>
                      </div>
                   </div>

                </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisView;