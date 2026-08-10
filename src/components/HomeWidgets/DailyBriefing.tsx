import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Signal, RefreshCcw, Loader2, ChevronUp, ChevronDown, Brain, ExternalLink } from "lucide-react";
import { Tooltip } from "../Tooltip";
import { mentorService } from "../../services/mentorService";

interface NewsItem {
  title: string;
  summary: string;
  url: string;
}

interface DailyBriefingProps {
  onStartChat: (initialPrompt: string | null) => void;
}

export default function DailyBriefing({ onStartChat }: DailyBriefingProps) {
  const [news, setNews] = useState<NewsItem[]>(() => {
    const saved = localStorage.getItem("pathfinder_news_v3");
    return saved ? JSON.parse(saved) : [];
  });
  const [newsTimestamp, setNewsTimestamp] = useState<number | null>(() => {
    const saved = localStorage.getItem("pathfinder_news_timestamp");
    return saved ? Number(saved) : null;
  });
  const [isFetchingNews, setIsFetchingNews] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [expandedNewsIndex, setExpandedNewsIndex] = useState<number | null>(null);
  const [isNewsVisible, setIsNewsVisible] = useState(true);

  const fetchAlignedNews = async () => {
    if (isFetchingNews) return;
    setIsFetchingNews(true);
    setNewsError(null);
    try {
      const activeMemories = mentorService.getMemories();
      const currentContext = `User History: ${activeMemories.map(m => m.content).join(". ")}`;
      
      const response = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context: currentContext }),
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch signals from the world.");
      }
      
      if (data.news && Array.isArray(data.news)) {
        setNews(data.news);
        const now = Date.now();
        setNewsTimestamp(now);
        localStorage.setItem("pathfinder_news_v3", JSON.stringify(data.news));
        localStorage.setItem("pathfinder_news_timestamp", now.toString());
      } else {
        throw new Error("Received invalid signal format.");
      }
    } catch (err: any) {
      setNewsError(err.message || "Failed to connect to global signals.");
    } finally {
      setIsFetchingNews(false);
    }
  };

  return (
    <section className="card-natural overflow-hidden">
      <div 
        onClick={() => setIsNewsVisible(!isNewsVisible)}
        className="p-6 border-b border-natural-border flex justify-between items-center bg-natural-sub/30 cursor-pointer group"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white rounded-lg text-natural-sage shadow-sm group-hover:scale-110 transition-transform">
            <Signal size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-natural-muted">Global Signals</h2>
              {newsTimestamp && (
                <span className="text-[8px] text-natural-muted/60 lowercase italic font-serif">
                  aligned {new Date(newsTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
            <p className="text-xs font-serif italic text-natural-heading">World developments aligned with your path.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Tooltip content="Scan the world for new relevant signals">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                fetchAlignedNews();
              }}
              disabled={isFetchingNews}
              className="text-[9px] font-black uppercase tracking-widest text-natural-sage hover:text-natural-heading transition-colors flex items-center gap-2 group/btn"
            >
              {isFetchingNews ? <Loader2 size={12} className="animate-spin" /> : <RefreshCcw size={12} className="group-hover/btn:rotate-180 transition-transform duration-500" />}
              {isFetchingNews ? "Scanning..." : "Re-align Signals"}
            </button>
          </Tooltip>
          {isNewsVisible ? <ChevronUp size={20} className="text-natural-muted" /> : <ChevronDown size={20} className="text-natural-muted" />}
        </div>
      </div>

      <AnimatePresence>
        {isNewsVisible && (
          <motion.div 
            key="news-container"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="divide-y divide-natural-border/50"
          >
            {news.length === 0 ? (
              <div className="p-12 text-center space-y-4">
                <p className="text-sm text-natural-muted italic">No active signals detected. Align with the world to see relevant developments.</p>
                <button 
                  onClick={fetchAlignedNews}
                  disabled={isFetchingNews}
                  className="bg-natural-heading text-white px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-natural-text transition-all disabled:opacity-50"
                >
                  {isFetchingNews ? "Scanning..." : "Scan Global Signals"}
                </button>
              </div>
            ) : (
              news.map((item, idx) => (
                <div key={`news-${idx}-${item.title || ''}`} className="group hover:bg-natural-sub/20 transition-colors">
                  <div 
                    className="p-6 cursor-pointer"
                    onClick={() => setExpandedNewsIndex(expandedNewsIndex === idx ? null : idx)}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <h4 className="text-lg serif text-natural-heading group-hover:text-natural-sage transition-colors line-clamp-1">{item.title}</h4>
                      <div className="pt-1">
                        {expandedNewsIndex === idx ? <ChevronUp size={16} className="text-natural-muted" /> : <ChevronDown size={16} className="text-natural-muted" />}
                      </div>
                    </div>
                  </div>
                  
                  <AnimatePresence>
                    {expandedNewsIndex === idx && (
                      <motion.div 
                        key={`news-expand-${idx}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-6 pb-8 space-y-6"
                      >
                        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-1 h-full bg-natural-sage" />
                          <span className="text-[9px] font-black uppercase tracking-widest text-natural-sage block mb-3">AI Perspective</span>
                          <p className="text-sm text-natural-text leading-relaxed italic pr-4">
                            "{item.summary}"
                          </p>
                        </div>
                        <div className="flex justify-end gap-3">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              onStartChat(`I want to analyze this news story and how it relates to my personal growth: "${item.title}". The summary is: "${item.summary}". Let's explore the resonance.`);
                            }}
                            className="inline-flex items-center gap-2 px-6 py-2.5 bg-natural-sage text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all shadow-md group/analyze"
                          >
                            Analyze Relevance <Brain size={12} className="group-hover/analyze:scale-110 transition-transform" />
                          </button>
                          <a 
                            href={item.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-2.5 bg-natural-heading text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-natural-text transition-all shadow-md group/link"
                          >
                            Explore Original Signal <ExternalLink size={12} className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))
            )}
            
            {newsError && (
              <div className="p-6 bg-red-50 text-red-600 text-xs italic text-center">
                {newsError}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
