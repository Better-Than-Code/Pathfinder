import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle, TrendingUp, Brain, Database, Sparkles, MessageSquare, History, Activity, ChevronRight, Star } from "lucide-react";
import { memoryService, Memory } from "../services/memoryService";
import { mentorService } from "../services/mentorService";
import { getMoodById } from "../constants";

interface GrowthStats {
  totalReflections: number;
  totalInsights: number;
  booksRead: number;
  lessonsLearned: number;
  moodCount: number;
  sessionCount: number;
}

export default function GrowthTab() {
  const [stats, setStats] = useState<GrowthStats>({
    totalReflections: 0,
    totalInsights: 0,
    booksRead: 0,
    lessonsLearned: 0,
    moodCount: 0,
    sessionCount: 0
  });

  const [moodTrend, setMoodTrend] = useState<Memory[]>([]);
  const [recentInsights, setRecentInsights] = useState<Memory[]>([]);

  useEffect(() => {
    const memories = memoryService.getMemories();
    const history = mentorService.getSessionHistory();
    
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

    setMoodTrend(moods.slice(0, 7));
    setRecentInsights(memories.filter(m => ["wisdom", "lesson"].includes(m.category)).slice(0, 3));
  }, []);

  return (
    <motion.div 
      key="growth" 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, y: -10 }} 
      className="space-y-12 pb-20"
    >
      <header className="text-center space-y-4 py-8 border-b border-natural-border">
        <h2 className="text-5xl md:text-6xl serif text-natural-heading italic">The Growth Path</h2>
        <p className="max-w-2xl mx-auto text-natural-muted uppercase tracking-widest text-[10px] font-black">Tracking the unseen metrics of your evolution.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Insights", value: stats.totalInsights, icon: <Brain size={18} />, color: "text-natural-sage", bg: "bg-natural-sage/5" },
          { label: "Sessions", value: stats.sessionCount, icon: <MessageSquare size={18} />, color: "text-natural-clay", bg: "bg-natural-clay/5" },
          { label: "Lessons", value: stats.lessonsLearned, icon: <History size={18} />, color: "text-natural-earth", bg: "bg-natural-earth/10" },
          { label: "Reading", value: stats.booksRead, icon: <Database size={18} />, color: "text-natural-heading", bg: "bg-natural-heading/5" }
        ].map((stat, i) => (
          <div key={i} className={`p-6 rounded-3xl border border-natural-border ${stat.bg} space-y-2`}>
            <div className={`${stat.color} flex justify-between items-start`}>
              {stat.icon}
              <Activity size={12} className="opacity-20" />
            </div>
            <div className="text-3xl font-black text-natural-heading serif italic">{stat.value}</div>
            <div className="text-[10px] font-black uppercase tracking-widest text-natural-muted">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Mood Rhythm */}
        <div className="lg:col-span-12 card-natural p-10 border-natural-border relative overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h3 className="text-2xl serif text-natural-heading italic">Emotional Rhythm</h3>
              <p className="text-[10px] uppercase tracking-widest font-black text-natural-muted mt-1">Your frequency over the last 7 logs</p>
            </div>
            <div className="flex items-center gap-2 text-natural-sage font-black text-[10px] uppercase tracking-widest bg-natural-sage/5 px-4 py-2 rounded-full cursor-default border border-natural-sage/10">
              <TrendingUp size={14} /> Fluid Awareness
            </div>
          </div>

          <div className="flex flex-wrap gap-4 items-center justify-between">
            {moodTrend.length > 0 ? (
              moodTrend.map((m, i) => {
                const mood = getMoodById(m.content);
                return (
                  <motion.div 
                    key={m.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex flex-col items-center gap-3 group"
                  >
                    <div className={`p-4 rounded-3xl ${mood.color} transition-all duration-500 group-hover:scale-110 shadow-lg border-2 border-white`}>
                      {React.cloneElement(mood.icon as React.ReactElement, { size: 28 } as any)}
                    </div>
                    <span className="text-[9px] uppercase tracking-widest font-black text-natural-muted">
                      {new Date(m.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </motion.div>
                );
              })
            ) : (
              <div className="w-full py-12 text-center text-natural-muted italic text-sm">No mood data captured yet. Reflect more on the Home tab.</div>
            )}
          </div>
        </div>

        {/* Recent Wisdom */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xs uppercase tracking-[0.2em] font-black text-natural-muted">Emergent Wisdom</h3>
            <Sparkles size={14} className="text-natural-sage" />
          </div>
          
          <div className="space-y-4">
            {recentInsights.length > 0 ? (
              recentInsights.map((insight, i) => (
                <div key={insight.id} className="card-natural p-6 flex gap-6 group hover:translate-x-1 transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-natural-sage/10 text-natural-sage flex items-center justify-center shrink-0">
                    <Star size={20} />
                  </div>
                  <div className="space-y-1">
                     <p className="text-[8px] uppercase tracking-widest font-black text-natural-muted">
                      {insight.category === "wisdom" ? "Universal Insight" : "Personal Lesson"}
                    </p>
                    <p className="text-natural-text text-sm italic leading-relaxed">"{insight.content}"</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 border-2 border-dashed border-natural-border rounded-[40px] text-center">
                <p className="text-natural-muted italic text-sm">Extract insights from your chat sessions to see them here.</p>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Focus */}
        <div className="lg:col-span-5 space-y-6">
          <h3 className="text-xs uppercase tracking-[0.2em] font-black text-natural-muted px-2">The Active Journal</h3>
          <div className="card-natural p-10 border-natural-clay/20 bg-natural-clay/5">
             <span className="inline-block px-3 py-1 bg-natural-clay/10 text-natural-clay rounded-lg text-[10px] uppercase tracking-widest font-black mb-6">Current Focus</span>
             <h3 className="text-3xl serif mb-4 italic">Radical Authenticity</h3>
             <p className="text-natural-muted mb-8 text-sm leading-relaxed">Where are you saying 'yes' when your spirit says 'no'? Identify one boundary you need to set this week to protect your energy.</p>
             <div className="space-y-4">
               {[
                 "List 3 energetic drains",
                 "Practice saying no with grace",
                 "Observe the resulting space"
               ].map((task, i) => (
                 <div key={i} className="flex items-center gap-3 text-xs text-natural-text group cursor-pointer">
                   <div className="w-5 h-5 rounded-md border border-natural-border bg-white flex items-center justify-center group-hover:border-natural-clay transition-colors">
                     <CheckCircle size={14} className="text-natural-clay opacity-0 group-hover:opacity-40" />
                   </div>
                   {task}
                 </div>
               ))}
             </div>
             
             <button className="w-full mt-10 py-4 bg-natural-clay text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-natural-clay/20 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2">
               Log Progress <ChevronRight size={14} />
             </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
