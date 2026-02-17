import React, { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

const POPULAR_PAIRS = [
  { symbol: "OANDA:XAUUSD", label: "GOLD" },
  { symbol: "FX:EURUSD", label: "EUR/USD" },
  { symbol: "BITSTAMP:BTCUSD", label: "BTC/USD" },
  { symbol: "FX:GBPUSD", label: "GBP/USD" },
  { symbol: "FX:USDJPY", label: "USD/JPY" },
  { symbol: "NASDAQ:NDX", label: "NAS100" },
];

const OnlineChart: React.FC = () => {
  const container = useRef<HTMLDivElement>(null);
  const [currentSymbol, setCurrentSymbol] = useState("OANDA:XAUUSD");
  const [customInput, setCustomInput] = useState("");

  useEffect(() => {
    if (!container.current) return;

    // Clear previous chart
    container.current.innerHTML = '';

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
    container.current.appendChild(script);
  }, [currentSymbol]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customInput.trim()) {
      // Basic validation/formatting could be added here
      setCurrentSymbol(customInput.toUpperCase());
      setCustomInput("");
    }
  };

  return (
    <div className="h-full w-full bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-2xl animate-fade-in flex flex-col pb-20 md:pb-0">
      {/* Toolbar */}
      <div className="p-3 md:p-4 border-b border-slate-800 bg-slate-950 flex flex-col md:flex-row justify-between items-center gap-3 flex-shrink-0">
        
        {/* Quick Select Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 custom-scrollbar mask-linear-fade">
          {POPULAR_PAIRS.map((pair) => (
            <button
              key={pair.symbol}
              onClick={() => setCurrentSymbol(pair.symbol)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap border ${
                currentSymbol === pair.symbol 
                  ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {pair.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <form onSubmit={handleCustomSubmit} className="relative w-full md:w-64">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search Symbol (e.g. SOLUSD)" 
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono placeholder:text-slate-600 transition-all"
          />
        </form>
      </div>
      
      {/* Chart Container */}
      <div className="flex-1 relative w-full h-full bg-slate-900" ref={container}></div>
    </div>
  );
};

export default OnlineChart;