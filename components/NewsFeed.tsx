import React, { useEffect, useRef } from 'react';
import { Globe, Activity, Calendar } from 'lucide-react';

const NewsFeed: React.FC = () => {
  const tickerRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  // 1. Ticker Tape Widget
  useEffect(() => {
    if (tickerRef.current) {
      tickerRef.current.innerHTML = '';
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';
      script.async = true;
      script.innerHTML = JSON.stringify({
        "symbols": [
          { "proName": "FOREXCOM:SPXUSD", "title": "S&P 500" },
          { "proName": "FOREXCOM:NSXUSD", "title": "US 100" },
          { "proName": "FX_IDC:EURUSD", "title": "EUR/USD" },
          { "proName": "BITSTAMP:BTCUSD", "title": "Bitcoin" },
          { "proName": "BITSTAMP:ETHUSD", "title": "Ethereum" },
          { "proName": "OANDA:XAUUSD", "title": "Gold" },
          { "proName": "FX:USDJPY", "title": "USD/JPY" }
        ],
        "showSymbolLogo": true,
        "colorTheme": "dark",
        "isTransparent": false,
        "displayMode": "adaptive",
        "locale": "en"
      });
      tickerRef.current.appendChild(script);
    }
  }, []);

  // 2. Economic Calendar Widget
  useEffect(() => {
    if (calendarRef.current) {
      calendarRef.current.innerHTML = '';
      const script = document.createElement('script');
      script.src = "https://s3.tradingview.com/external-embedding/embed-widget-events.js";
      script.async = true;
      script.innerHTML = JSON.stringify({
        "colorTheme": "dark",
        "isTransparent": true,
        "width": "100%",
        "height": "100%",
        "locale": "en",
        "importanceFilter": "-1,0,1",
        "currencyFilter": "USD,EUR,GBP,JPY,AUD,CAD",
        "countryFilter": "us,eu,gb,jp,au,ca"
      });
      calendarRef.current.appendChild(script);
    }
  }, []);

  // 3. News Timeline Widget
  useEffect(() => {
    if (timelineRef.current) {
      timelineRef.current.innerHTML = '';
      const script = document.createElement('script');
      script.src = "https://s3.tradingview.com/external-embedding/embed-widget-timeline.js";
      script.async = true;
      script.innerHTML = JSON.stringify({
        "feedMode": "market",
        "market": "forex",
        "colorTheme": "dark",
        "isTransparent": true,
        "displayMode": "regular",
        "width": "100%",
        "height": "100%",
        "locale": "en"
      });
      timelineRef.current.appendChild(script);
    }
  }, []);

  return (
    <div className="flex flex-col h-full gap-4 pb-20 md:pb-0 overflow-hidden">
      
      {/* 1. LIVE MARKET FEED (Ticker Tape) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg flex-shrink-0 h-20 md:h-24">
         <div ref={tickerRef} className="tradingview-widget-container w-full h-full"></div>
      </div>

      {/* 2. MAIN CONTENT GRID */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
        
        {/* ECONOMIC CALENDAR */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-lg flex flex-col overflow-hidden animate-fade-in">
           <div className="p-3 border-b border-slate-800 bg-slate-950/80 backdrop-blur flex justify-between items-center flex-shrink-0">
              <h3 className="text-slate-100 font-bold flex items-center gap-2 text-sm md:text-base">
                 <Calendar className="w-4 h-4 text-blue-500" /> Economic Events
              </h3>
              <span className="text-[10px] bg-red-500/10 text-red-400 px-2 py-0.5 rounded border border-red-500/20 font-bold animate-pulse">
                LIVE DATA
              </span>
           </div>
           <div className="flex-1 relative bg-slate-900/50">
              <div ref={calendarRef} className="tradingview-widget-container w-full h-full"></div>
           </div>
        </div>

        {/* LIVE NEWS TIMELINE */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-lg flex flex-col overflow-hidden animate-fade-in">
           <div className="p-3 border-b border-slate-800 bg-slate-950/80 backdrop-blur flex justify-between items-center flex-shrink-0">
              <h3 className="text-slate-100 font-bold flex items-center gap-2 text-sm md:text-base">
                 <Globe className="w-4 h-4 text-green-500" /> Global Forex News
              </h3>
              <span className="text-[10px] bg-green-500/10 text-green-400 px-2 py-0.5 rounded border border-green-500/20 font-bold">
                REAL-TIME
              </span>
           </div>
           <div className="flex-1 relative bg-slate-900/50">
              <div ref={timelineRef} className="tradingview-widget-container w-full h-full"></div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default NewsFeed;