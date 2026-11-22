import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle, TrendingUp, Brain, Database, Sparkles, MessageSquare, History, Activity, ChevronRight, ChevronLeft, Star, Clock, Compass } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { memoryService, Memory } from "../services/memoryService";
import { mentorService } from "../services/mentorService";
import { focusService, FocusItem } from "../services/focusService";
import { getMoodById } from "../constants";
import { MoodChart } from "./GrowthWidgets/MoodChart";
import { SocraticMirror } from "./GrowthWidgets/SocraticMirror";
import { StrategicMilestones } from "./GrowthWidgets/StrategicMilestones";
import { ActiveJournal } from "./GrowthWidgets/ActiveJournal";
import { StatsGrid, GrowthStatsData } from "./GrowthWidgets/StatsGrid";
import { DailyJournalBook } from "./GrowthWidgets/DailyJournalBook";

const moodToValue: Record<string, number> = {
  serene: 5,
  focused: 4,
  neutral: 3,
  pensive: 2,
  drained: 1
};

const valueToMood: Record<number, string> = {
  5: "Serene",
  4: "Focused",
  3: "Neutral",
  2: "Pensive",
  1: "Drained"
};



export default function GrowthTab() {
  const [viewMode, setViewMode] = useState<"mirror" | "rhythm">("mirror");
  const [stats, setStats] = useState<GrowthStatsData>({
    totalReflections: 0,
    totalInsights: 0,
    booksRead: 0,
    lessonsLearned: 0,
    moodCount: 0,
    sessionCount: 0
  });

  const [moodTrend, setMoodTrend] = useState<Memory[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [recentInsights, setRecentInsights] = useState<Memory[]>([]);
  const [currentInsightIndex, setCurrentInsightIndex] = useState(0);
  const [strategicMoves, setStrategicMoves] = useState<Memory[]>([]);
  const [activeFocus, setActiveFocus] = useState<FocusItem | null>(null);
  const [allFocuses, setAllFocuses] = useState<FocusItem[]>([]);

  useEffect(() => {
    const memories = memoryService.getMemories();
    const history = mentorService.getSessionHistory();
    const focus = focusService.getFocusItems();
    
    setAllFocuses(focus);
    if (focus.length > 0) {
      setActiveFocus(focus[0]);
    }
    
    const books = memories.filter(m => m.category === "book").length;
    const lessons = memories.filter(m => m.category === "lesson").length;
    const moods = memories.filter(m => m.category === "mood");
    const insights = memories.filter(m => ["wisdom", "lesson", "site"].includes(m.category)).length;
    
    setStats({
      totalReflections: memories.length,
      totalInsights: insights,
      booksRead: books,
      lessonsLearned: lessons,
      moodCount: moods.length,
      sessionCount: history.length
    });

    const recentMoods = moods.slice(0, 7);
    setMoodTrend(recentMoods);

    const data = [...recentMoods].reverse().map(m => ({
      date: new Date(m.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      value: moodToValue[m.content] || 3,
      mood: getMoodById(m.content).label
    }));
    setChartData(data);

    // Dynamic filtering for wisdom and strategy
    setRecentInsights(memories.filter(m => m.category === "wisdom" && !m.tags?.includes("decision-lab")).slice(0, 4));
    setStrategicMoves(memories.filter(m => m.tags?.includes("decision-lab")).slice(0, 3));
  }, []);

  return (
    <motion.div 
      key="growth" 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, y: -10 }} 
      className="space-y-12 pb-20"
    >
      <header className="text-center space-y-4 py-8 mb-8 relative">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-[1px] bg-natural-border opacity-50" />
        <h2 className="text-5xl md:text-6xl serif text-natural-heading italic">The Growth Path</h2>
        <p className="max-w-2xl mx-auto text-natural-muted uppercase tracking-widest text-[10px] font-black">Tracking the unseen metrics of your evolution.</p>
      </header>

      <StatsGrid stats={stats} />

      {/* Dynamic View Selector */}
      <div className="flex justify-center gap-8 text-[10px] uppercase tracking-[0.25em] font-black pb-4 border-b border-natural-border/5">
        <button
          onClick={() => setViewMode("mirror")}
          className={`pb-2 transition-all relative ${viewMode === "mirror" ? "text-natural-heading font-black" : "text-natural-muted/40 hover:text-natural-muted"}`}
        >
          The Socratic Mirror
          {viewMode === "mirror" && (
            <motion.div layoutId="activeGrowthView" className="absolute bottom-0 left-0 right-0 h-[2px] bg-natural-sage" />
          )}
        </button>
        <button
          onClick={() => setViewMode("rhythm")}
          className={`pb-2 transition-all relative ${viewMode === "rhythm" ? "text-natural-heading font-black" : "text-natural-muted/40 hover:text-natural-muted"}`}
        >
          Emotional Rhythm
          {viewMode === "rhythm" && (
            <motion.div layoutId="activeGrowthView" className="absolute bottom-0 left-0 right-0 h-[2px] bg-natural-sage" />
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {viewMode === "mirror" ? (
          <SocraticMirror />
        ) : (
          <MoodChart chartData={chartData} moodTrend={moodTrend} />
        )}

        {/* Recent Wisdom */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xs uppercase tracking-[0.2em] font-black text-natural-muted">Emergent Wisdom</h3>
            <div className="flex items-center gap-1 text-[9px] font-black tracking-tighter uppercase text-natural-sage bg-natural-sage/5 px-2 py-1 rounded">
              <Sparkles size={10} /> Pattern Found
            </div>
          </div>
          
          <div className="relative">
            {recentInsights.length > 0 ? (
              <div className="card-natural p-10 md:p-16 flex flex-col items-center justify-center min-h-[300px] text-center bg-white/40 group hover:bg-white transition-colors duration-700">
                <div className="absolute inset-y-0 left-0 flex items-center">
                  <button 
                    onClick={() => setCurrentInsightIndex(prev => prev === 0 ? recentInsights.length - 1 : prev - 1)}
                    className="p-4 text-natural-muted/20 hover:text-natural-clay transition-colors duration-300 opacity-0 group-hover:opacity-100"
                  >
                    <ChevronLeft size={24} strokeWidth={1} />
                  </button>
                </div>
                
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`insight-${recentInsights[currentInsightIndex]?.id || currentInsightIndex}`}
                    initial={{ opacity: 0, filter: "blur(4px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, filter: "blur(4px)" }}
                    transition={{ duration: 0.8 }}
                    className="max-w-md space-y-6"
                  >
                    <div className="mx-auto w-12 h-12 rounded-full bg-natural-sage/5 text-natural-sage flex items-center justify-center mb-6">
                      <Star size={16} strokeWidth={1.5} />
                    </div>
                    <h4 className="text-xl md:text-2xl serif text-natural-heading italic leading-relaxed">
                      "{recentInsights[currentInsightIndex].content}"
                    </h4>
                    <p className="text-[9px] uppercase tracking-widest font-black text-natural-muted/40">
                      {new Date(recentInsights[currentInsightIndex].createdAt).toLocaleDateString()}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="absolute inset-y-0 right-0 flex items-center">
                  <button 
                    onClick={() => setCurrentInsightIndex(prev => prev === recentInsights.length - 1 ? 0 : prev + 1)}
                    className="p-4 text-natural-muted/20 hover:text-natural-clay transition-colors duration-300 opacity-0 group-hover:opacity-100"
                  >
                    <ChevronRight size={24} strokeWidth={1} />
                  </button>
                </div>
                
                <div className="absolute bottom-6 flex gap-2">
                  {recentInsights.map((_, idx) => (
                    <div 
                      key={`insight-dot-${idx}`} 
                      className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${idx === currentInsightIndex ? 'bg-natural-clay/40 w-3' : 'bg-natural-muted/10'}`} 
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-12 md:p-16 bg-natural-sub/30 rounded-[40px] text-center flex flex-col items-center justify-center min-h-[300px]">
                <Sparkles size={24} className="text-natural-muted/20 mb-4" />
                <p className="text-natural-muted italic text-sm opacity-60 max-w-xs">Universal insights will crystallize here as you capture wisdom.</p>
              </div>
            )}
          </div>

          <StrategicMilestones strategicMoves={strategicMoves} />

        </div>

        <ActiveJournal activeFocus={activeFocus} allFocuses={allFocuses} />
      </div>

      <div className="pt-8 border-t border-natural-border/10">
        <DailyJournalBook />
      </div>
    </motion.div>
  );
}
