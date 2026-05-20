import React, { useState, useEffect, useRef, cloneElement } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Compass,
  History,
  ArrowLeft,
  X,
  Send,
  Check,
  CheckCircle2,
  Quote,
  Brain,
  MessageSquare,
  Database,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Loader2,
  Signal,
  RefreshCcw,
  Sparkles
} from "lucide-react";
import { Tooltip } from "./Tooltip";
import { MOODS, getMoodById } from "../constants";
import { mentorService } from "../services/mentorService";
import { memoryService, Memory } from "../services/memoryService";
import { focusService, FocusItem } from "../services/focusService";

interface NewsItem {
  title: string;
  summary: string;
  url: string;
}

interface HomeTabProps {
  key?: string;
  onStartChat: (initialPrompt: string | null) => void;
  onNavigate: (tab: "vault" | "chat") => void;
}

export default function HomeTab({ onStartChat, onNavigate }: HomeTabProps) {
  const [reflection, setReflection] = useState<string>("");
  const [vaultEcho, setVaultEcho] = useState<Memory | null>(null);
  const [reflectionInput, setReflectionInput] = useState<string>("");
  const [meditationInput, setMeditationInput] = useState<string>("");
  const [isMeditating, setIsMeditating] = useState(false);
  const [showFocusMenu, setShowFocusMenu] = useState(false);
  const [focusItems, setFocusItems] = useState<FocusItem[]>([]);
  const [activeFocusId, setActiveFocusId] = useState<string | null>(null);
  const [isReflectionSubmitted, setIsReflectionSubmitted] = useState(false);
  const [isOpenReflectionSubmitted, setIsOpenReflectionSubmitted] = useState(false);
  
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
  
  const [currentMood, setCurrentMood] = useState<string | null>(() => {
    const memoryMood = memoryService.getCurrentMood();
    return memoryMood ? memoryMood.content : null;
  });
  const [shareMood, setShareMood] = useState(true);
  const [showMoodHistory, setShowMoodHistory] = useState(false);
  const [moodHistory, setMoodHistory] = useState<Memory[]>([]);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setMoodHistory(memoryService.getMoodHistory());
    setFocusItems(focusService.getFocusItems());

    // Stochastic Resurfacing: Pick a random memory to echo on home
    const memories = memoryService.getMemories().filter(m => !m.isForgotten && m.category !== 'mood');
    if (memories.length > 0) {
      const randomMemo = memories[Math.floor(Math.random() * memories.length)];
      setVaultEcho(randomMemo);
    }
  }, []);

  useEffect(() => {
    const fetchReflection = async () => {
      try {
        const res = await mentorService.getDailyReflection();
        setReflection(res || "How can you be 1% better today than yesterday?");
      } catch (error) {
        console.error(error);
      }
    };

    fetchReflection();

    // Re-fetch when the user returns to the app, which might be after midnight
    const handleFocusOrVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchReflection();
      }
    };

    window.addEventListener("focus", handleFocusOrVisibility);
    document.addEventListener("visibilitychange", handleFocusOrVisibility);

    return () => {
      window.removeEventListener("focus", handleFocusOrVisibility);
      document.removeEventListener("visibilitychange", handleFocusOrVisibility);
    };
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const newHeight = Math.min(textareaRef.current.scrollHeight, 120);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [reflectionInput]);

  const handleMoodSelect = (moodId: string) => {
    setCurrentMood(moodId);
    memoryService.logMood(moodId, shareMood);
    setMoodHistory(memoryService.getMoodHistory());
  };

  const toggleMoodShare = (id: string) => {
    memoryService.toggleForget(id);
    setMoodHistory(memoryService.getMoodHistory());
  };

  const deleteMood = (id: string) => {
    memoryService.deleteMemory(id);
    setMoodHistory(memoryService.getMoodHistory());
    if (id === moodHistory[0]?.id) {
      const nextMood = memoryService.getCurrentMood();
      setCurrentMood(nextMood ? nextMood.content : null);
    }
  };

  const handleReflectionSend = () => {
    if (!reflectionInput.trim()) return;
    onStartChat(`I was reflecting on this: ${reflectionInput}`);
    setReflectionInput("");
    setIsOpenReflectionSubmitted(true);
    setTimeout(() => {
      setIsOpenReflectionSubmitted(false);
    }, 4000);
  };

  const handleMeditationSend = () => {
    if (!meditationInput.trim()) return;
    
    // Save to memories as well to track growth over time
    memoryService.saveMemory(`${reflection}\nUser Reflection: ${meditationInput}`, "daily_insight");
    
    onStartChat(`MEDITATION_FLOW|||${reflection}|||${meditationInput}`);
    setMeditationInput("");
    setIsMeditating(false);
    setIsReflectionSubmitted(true);
    setTimeout(() => {
      setIsReflectionSubmitted(false);
    }, 4000);
  };

  const handleSetFocus = (recurrence: "daily" | "weekly") => {
    if (!reflection) return;
    const newItem = focusService.saveFocusItem(reflection, recurrence);
    setFocusItems(prev => [newItem, ...prev]);
    setShowFocusMenu(false);
  };

  const handleDeleteFocus = (id: string) => {
    focusService.deleteFocusItem(id);
    setFocusItems(prev => prev.filter(i => i.id !== id));
  };

  const toggleFocusStatus = (id: string) => {
    focusService.toggleFocus(id);
    const updatedItems = focusService.getFocusItems();
    setFocusItems(updatedItems);
    
    // If we just activated it, set it as active focus
    const activatedItem = updatedItems.find(i => i.id === id);
    if (activatedItem?.isActive) {
      setActiveFocusId(id);
    } else if (activeFocusId === id) {
      setActiveFocusId(null);
    }
  };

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
    <motion.div
      key="home"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-10"
    >
      {/* Hero Header */}
      <header className="flex justify-between items-end border-b border-natural-border pb-10">
        <div className="space-y-2">
          <span className="text-[10px] uppercase tracking-[0.3em] text-natural-muted font-bold">Current perspective</span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl serif text-natural-heading leading-tight">Your choices define your landscape.</h1>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Daily Insight Section */}
        <div className="lg:col-span-4 space-y-6">
          <section className={`bg-natural-sage p-8 rounded-[32px] text-white transition-all duration-500 overflow-hidden ${
            activeFocusId 
              ? "shadow-xl shadow-natural-sage/20 ring-1 ring-white/40 border border-white/20" 
              : "shadow-lg shadow-natural-sage/10 border border-transparent"
          }`}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-[10px] font-bold uppercase tracking-widest opacity-80">Daily Insight</h2>
              {activeFocusId && (
                <motion.span 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-white text-[9px] font-bold uppercase tracking-wider border border-white/10"
                >
                  <Compass size={10} className="animate-spin-slow" /> Core Focus
                </motion.span>
              )}
            </div>
            <p className="text-xl font-serif italic mb-8 leading-relaxed">
              "{reflection || "Clarity is the reward of patience."}"
            </p>
            
            <AnimatePresence mode="wait">
              {isReflectionSubmitted ? (
                <motion.div
                  key="saved-confirmation"
                  initial={{ opacity: 0, scale: 0.95, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  className="bg-white/15 border border-white/25 rounded-2xl p-4 flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={14} className="text-emerald-300 shrink-0" />
                  <p className="text-[10px] font-black uppercase tracking-[0.15em] text-white">Insight Anchored in Vault</p>
                </motion.div>
              ) : !isMeditating ? (
                <div className="flex flex-wrap gap-2 items-center">
                  <motion.button 
                    key="meditate-btn"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    onClick={() => setIsMeditating(true)}
                    className="bg-white text-natural-sage px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm hover:scale-105 transition-transform"
                  >
                    Meditate on This
                  </motion.button>
                  <div className="relative">
                    <motion.button 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      onClick={() => setShowFocusMenu(!showFocusMenu)}
                      className="bg-white/20 text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm hover:scale-105 transition-transform flex items-center gap-2"
                    >
                      <Clock size={14} /> Focus
                    </motion.button>
                    <AnimatePresence>
                      {showFocusMenu && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: 10 }}
                          className="absolute bottom-full left-0 mb-3 z-50 w-40 bg-white rounded-2xl shadow-2xl overflow-hidden py-1 border border-natural-border"
                        >
                          <button 
                            onClick={() => handleSetFocus("daily")}
                            className="w-full text-left px-4 py-3 text-[10px] font-black uppercase text-natural-muted hover:bg-natural-sage hover:text-white transition-colors"
                          >
                            Daily Recurring
                          </button>
                          <button 
                            onClick={() => handleSetFocus("weekly")}
                            className="w-full text-left px-4 py-3 text-[10px] font-black uppercase text-natural-muted hover:bg-natural-sage hover:text-white transition-colors"
                          >
                            Weekly Recurring
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <motion.div 
                  key="meditation-input"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="space-y-4"
                >
                  <textarea
                    value={meditationInput}
                    onChange={(e) => setMeditationInput(e.target.value)}
                    placeholder="What resonance does this bring up for you?"
                    autoFocus
                    className="w-full bg-white/20 border border-white/30 rounded-2xl p-4 text-white placeholder:text-white/60 focus:outline-none focus:border-white/50 text-sm resize-none h-24"
                  />
                  <div className="flex gap-2">
                    <button 
                      onClick={handleMeditationSend}
                      disabled={!meditationInput.trim()}
                      className="flex-1 bg-white text-natural-sage py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-sm hover:bg-natural-bg transition-colors disabled:opacity-50"
                    >
                      Anchor Reflection
                    </button>
                    <button 
                      onClick={() => {
                        setIsMeditating(false);
                        setMeditationInput("");
                      }}
                      className="px-4 py-3 bg-natural-heading/20 text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-natural-heading/40 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Mood Logging & History */}
          <section className="card-natural p-8 space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <h2 className="text-[10px] font-bold uppercase tracking-widest text-natural-muted">
                  {showMoodHistory ? "Mood History" : "Current Mood"}
                </h2>
              </div>
              <button 
                onClick={() => setShowMoodHistory(!showMoodHistory)}
                className="flex items-center gap-1.5 text-[8px] uppercase tracking-widest font-black text-natural-muted hover:text-natural-sage transition-colors"
              >
                {showMoodHistory ? <ArrowLeft size={10} /> : <History size={12} />}
                {showMoodHistory ? "Back" : "History"}
              </button>
            </div>

            <AnimatePresence mode="wait">
              {!showMoodHistory ? (
                <motion.div 
                  key="mood-selector"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="space-y-6"
                >
                  <div className="flex justify-end">
                    <button 
                      onClick={() => setShareMood(!shareMood)}
                      className={`text-[8px] uppercase tracking-widest font-black transition-colors ${shareMood ? "text-natural-sage" : "text-natural-muted underline decoration-dotted"}`}
                    >
                      {shareMood ? "Synced" : "Private"}
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {MOODS.map(mood => (
                      <Tooltip key={mood.id} content={mood.label}>
                        <button
                          onClick={() => handleMoodSelect(mood.id)}
                          className={`
                            flex flex-col items-center gap-2 p-3 rounded-2xl transition-all
                            ${currentMood === mood.id ? mood.color + " ring-2 ring-current ring-offset-2" : "bg-natural-sub text-natural-muted hover:bg-natural-earth"}
                          `}
                        >
                          {mood.icon}
                          <span className="text-[8px] font-bold uppercase tracking-tighter">{mood.label}</span>
                        </button>
                      </Tooltip>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="mood-history"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide"
                >
                  {moodHistory.length === 0 ? (
                    <div className="text-center py-8 text-natural-muted text-[10px] uppercase tracking-widest italic font-bold">
                      No records found.
                    </div>
                  ) : (
                    moodHistory.map((item) => {
                      const moodConfig = getMoodById(item.content);
                      return (
                        <div key={item.id} className="flex items-center justify-between p-2.5 rounded-xl border border-natural-border/20 bg-white/50 group hover:bg-white transition-colors">
                          <div className="flex items-center gap-3">
                            <div className={`p-1.5 rounded-lg ${moodConfig.color} bg-opacity-10 text-current`}>
                              {cloneElement(moodConfig.icon as React.ReactElement, { size: 14 } as any)}
                            </div>
                            <div>
                              <p className="text-[10px] font-black uppercase tracking-wider text-natural-heading">
                                {moodConfig.label}
                                <span className="ml-2 text-[8px] font-medium opacity-60">
                                  {new Date(item.createdAt).toLocaleDateString([], { month: 'numeric', day: 'numeric' })} • {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => toggleMoodShare(item.id)}
                              className={`text-[8px] uppercase tracking-widest font-black transition-colors ${!item.isForgotten ? "text-natural-sage" : "text-natural-muted"}`}
                              title={!item.isForgotten ? "Synced with Mentor" : "Private"}
                            >
                              {!item.isForgotten ? "●" : "○"}
                            </button>
                            <button 
                              onClick={() => deleteMood(item.id)}
                              className="p-1 text-natural-muted hover:text-red-400 opacity-60 group-hover:opacity-100 transition-all"
                            >
                              <X size={10} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <section className="card-natural p-8 space-y-6">
            <div className="flex justify-between items-center text-natural-muted">
              <h2 className="text-[10px] font-bold uppercase tracking-widest">Recurring Focus</h2>
              <Clock size={14} className="opacity-30" />
            </div>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
              {focusItems.length === 0 ? (
                <div className="text-center py-6 border-2 border-dashed border-natural-border rounded-3xl">
                  <p className="text-[8px] uppercase tracking-widest font-bold text-natural-muted">No scheduled focus items.</p>
                </div>
              ) : (
                focusItems.map((item) => (
                  <motion.div 
                    layout
                    key={item.id} 
                    className={`p-5 rounded-[24px] border transition-all duration-300 relative overflow-hidden ${
                      item.isActive 
                        ? "bg-white border-natural-border shadow-sm ring-1 ring-natural-sage/5" 
                        : "bg-natural-sub/35 border-transparent hover:border-natural-border/20"
                    }`}
                  >
                    {item.isActive && (
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-natural-sage" />
                    )}
                    <div className="flex justify-between items-start gap-3 mb-3 pl-1">
                      <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-tighter ${item.recurrence === 'daily' ? 'bg-natural-sage/10 text-natural-sage' : 'bg-natural-clay/10 text-natural-clay'}`}>
                        {item.recurrence}
                      </span>
                      <div className="flex gap-2">
                         <Tooltip content={item.isActive ? "Active Focus" : "Set as Active Focus"}>
                           <button 
                            onClick={() => toggleFocusStatus(item.id)}
                            className="p-1 hover:text-natural-sage transition-colors"
                          >
                            <Compass size={12} className={item.isActive ? "text-natural-sage" : "text-natural-muted"} />
                          </button>
                        </Tooltip>
                        <Tooltip content="Remove from focus list">
                          <button 
                            onClick={() => handleDeleteFocus(item.id)}
                            className="p-1 hover:text-red-400 transition-colors"
                          >
                            <X size={12} />
                          </button>
                        </Tooltip>
                      </div>
                    </div>
                    <p className={`text-xs italic serif leading-relaxed pl-1 ${item.isActive ? "text-natural-heading font-medium" : "text-natural-muted font-normal"}`}>"{item.content}"</p>
                  </motion.div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Reflection Card */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          <div className="card-natural p-10 flex flex-col justify-between group h-full">
            <div className="flex justify-between items-start mb-8 text-natural-muted">
              <div>
                <h2 className="text-[10px] uppercase tracking-widest font-bold mb-2">Open Reflection</h2>
                <div className="flex items-center gap-3">
                  <h3 className="text-3xl serif text-natural-heading">What's on your mind?</h3>
                  <AnimatePresence>
                    {isOpenReflectionSubmitted && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="inline-flex items-center gap-1 text-[9px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/30 px-3 py-1 rounded-full shrink-0"
                      >
                        <Check size={10} className="stroke-[3px]" /> Shared
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="bg-natural-sub p-3 rounded-2xl text-natural-muted">
                  <Quote size={20} />
                </span>
              </div>
            </div>
            <p className="text-lg text-natural-muted leading-relaxed mb-6 max-w-2xl">
              Share a choice you're facing today. Whether it's a career shift or a small habit, we'll navigate the crossroads together.
            </p>
            <div className="flex gap-4 items-end">
              <textarea 
                ref={textareaRef}
                value={reflectionInput}
                onChange={(e) => setReflectionInput(e.target.value)}
                placeholder="Type your reflection here..."
                className="flex-1 bg-natural-sub hover:bg-natural-earth px-6 py-4 rounded-3xl text-sm text-natural-text transition-colors border border-transparent hover:border-natural-border focus:outline-none focus:border-natural-sage/50 resize-none overflow-y-auto"
                rows={1}
              />
              <button 
                type="button"
                onClick={handleReflectionSend}
                disabled={!reflectionInput.trim() && !isOpenReflectionSubmitted}
                className={`w-14 h-14 shrink-0 rounded-3xl flex items-center justify-center transition-all duration-300 ${
                  isOpenReflectionSubmitted 
                    ? "bg-emerald-600 text-white shadow-emerald-600/20 shadow-md" 
                    : "bg-natural-heading text-white shadow-lg shadow-natural-heading/10 hover:bg-natural-text disabled:opacity-30 disabled:shadow-none"
                }`}
              >
                {isOpenReflectionSubmitted ? <Check size={20} className="animate-pulse" /> : <Send size={20} />}
              </button>
            </div>
          </div>

          {/* Vault Echo / Flashback */}
          {vaultEcho && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-natural p-10 bg-natural-sage/5 border-natural-sage/20 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:rotate-12 transition-transform duration-700">
                <Database size={80} />
              </div>
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h4 className="text-[10px] uppercase tracking-widest font-black text-natural-sage mb-2">Vault Flashback</h4>
                  <h3 className="text-2xl serif text-natural-heading italic">Resonating from your past...</h3>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-natural-muted bg-white px-3 py-1 rounded-lg shadow-sm border border-natural-border">
                    {vaultEcho.category}
                  </span>
                  <span className="text-[8px] text-natural-muted font-bold opacity-40">{new Date(vaultEcho.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="relative">
                <Quote size={40} className="absolute -top-6 -left-4 text-natural-sage opacity-10" />
                <p className="text-xl serif italic text-natural-text leading-relaxed mb-10 max-w-2xl relative z-10 pl-2">
                  "{vaultEcho.content.replace(/^• /, '')}"
                </p>
              </div>

              <div className="flex flex-wrap gap-4 items-center">
                <button 
                  onClick={() => onStartChat(`I'm thinking about this entry from my memory vault: ${vaultEcho.content}`)}
                  className="px-8 py-3 bg-natural-sage text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-natural-sage/10 flex items-center gap-2 group/btn"
                >
                  <MessageSquare size={14} className="group-hover/btn:scale-110 transition-transform" /> Re-explore this Insight
                </button>
                <button 
                  onClick={() => {
                    const memories = memoryService.getMemories().filter(m => !m.isForgotten && m.category !== 'mood' && m.id !== vaultEcho.id);
                    if (memories.length > 0) {
                      setVaultEcho(memories[Math.floor(Math.random() * memories.length)]);
                    }
                  }}
                  className="text-[10px] font-black uppercase tracking-widest text-natural-muted hover:text-natural-heading transition-colors"
                >
                  <Tooltip content="See a different memory from your vault">
                    Shuffle Flashback
                  </Tooltip>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Global Signals Section (News) */}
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
                  <div key={idx} className="group hover:bg-natural-sub/20 transition-colors">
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
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-6 pb-8 space-y-6"
                        >
                          <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-sm relative overflow-hidden">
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
                <div className="p-4 bg-red-50 text-red-500 text-[10px] font-bold uppercase tracking-widest text-center">
                  {newsError}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div 
          onClick={() => onNavigate("chat")}
          className="p-8 card-natural hover:border-natural-sage/30 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-natural-sub text-natural-muted rounded-xl group-hover:bg-natural-sage group-hover:text-white transition-colors">
              <Brain size={24} />
            </div>
          </div>
          <h4 className="text-2xl serif mb-2">Structure a Choice</h4>
          <p className="text-natural-muted text-sm">Use the Decision Lab inside the Mentor Hub to weigh your options.</p>
        </div>
        <div 
          onClick={() => onNavigate("chat")}
          className="p-8 card-natural hover:border-natural-sage/30 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-natural-sub text-natural-muted rounded-xl group-hover:bg-natural-sage group-hover:text-white transition-colors">
              <MessageSquare size={24} />
            </div>
          </div>
          <h4 className="text-2xl serif mb-2">Start Session</h4>
          <p className="text-natural-muted text-sm">Open an unstructured session for immediate guidance.</p>
        </div>
        <div 
          onClick={() => onNavigate("vault")}
          className="p-8 card-natural hover:border-natural-sage/30 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-natural-sub text-natural-muted rounded-xl group-hover:bg-natural-sage group-hover:text-white transition-colors">
              <Database size={24} />
            </div>
          </div>
          <h4 className="text-2xl serif mb-2">Ground Mentor</h4>
          <p className="text-natural-muted text-sm">Teach Pathfinder about your values and history.</p>
        </div>
      </div>
    </motion.div>
  );
}
