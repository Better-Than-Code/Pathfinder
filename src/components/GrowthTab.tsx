import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle, TrendingUp, Brain, Database, Sparkles, MessageSquare, History, Activity, ChevronRight, Star, Clock, Compass } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { memoryService, Memory } from "../services/memoryService";
import { mentorService } from "../services/mentorService";
import { focusService, FocusItem } from "../services/focusService";
import { getMoodById } from "../constants";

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
  const [chartData, setChartData] = useState<any[]>([]);
  const [recentInsights, setRecentInsights] = useState<Memory[]>([]);
  const [strategicMoves, setStrategicMoves] = useState<Memory[]>([]);
  const [activeFocus, setActiveFocus] = useState<FocusItem | null>(null);

  useEffect(() => {
    const memories = memoryService.getMemories();
    const history = mentorService.getSessionHistory();
    const focus = focusService.getFocusItems();
    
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

          <div className="h-48 w-full mb-10">
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c9082" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#7c9082" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 9, fontWeight: 700, fill: '#6B7280' }}
                    dy={10}
                  />
                  <YAxis 
                    hide 
                    domain={[0, 6]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: '1px solid #7c908220', 
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.05)',
                      fontSize: '10px',
                      fontFamily: 'inherit'
                    }} 
                    labelStyle={{ fontWeight: 900, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                    itemStyle={{ color: '#7c9082', fontWeight: 600 }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    name="Mood Level"
                    stroke="#7c9082" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorMood)" 
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-natural-muted/30 italic text-sm border border-dashed border-natural-border rounded-3xl">
                Insufficient data for rhythm visualization.
              </div>
            )}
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
            <div className="flex items-center gap-1 text-[9px] font-black tracking-tighter uppercase text-natural-sage bg-natural-sage/5 px-2 py-1 rounded">
              <Sparkles size={10} /> Pattern Found
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentInsights.length > 0 ? (
              recentInsights.map((insight, i) => (
                <div key={insight.id} className="card-natural p-6 flex flex-col gap-4 group hover:-translate-y-1 transition-all border-natural-border/40 shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-natural-sage/10 text-natural-sage flex items-center justify-center shrink-0">
                    <Star size={16} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-natural-text text-[13px] italic leading-relaxed line-clamp-4">"{insight.content}"</p>
                    <p className="text-[8px] uppercase tracking-widest font-black text-natural-muted opacity-50">
                      {new Date(insight.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 p-12 border-2 border-dashed border-natural-border/30 rounded-[40px] text-center">
                <p className="text-natural-muted italic text-sm">Universal insights will appear here as you log them.</p>
              </div>
            )}
          </div>

          {/* Strategic Milestones Section */}
          {strategicMoves.length > 0 && (
            <div className="pt-8 space-y-6">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xs uppercase tracking-[0.2em] font-black text-natural-muted">Strategic Milestones</h3>
                <Brain size={14} className="text-natural-clay" />
              </div>
              <div className="space-y-4">
                {strategicMoves.map((move) => {
                  // Extract dilemma from stored format if possible
                  const dilemma = move.content.split('\n')[0].replace('[DILEMMA]: ', '').substring(0, 80);
                  return (
                    <div key={move.id} className="card-natural p-5 bg-natural-clay/5 border-natural-clay/10 flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                        <div className="w-1.5 h-8 bg-natural-clay rounded-full opacity-30 group-hover:opacity-100 transition-opacity" />
                        <div>
                          <h4 className="text-[13px] font-bold text-natural-heading leading-tight truncate max-w-[200px] sm:max-w-md">
                            {dilemma}...
                          </h4>
                          <p className="text-[9px] uppercase tracking-widest text-natural-muted mt-1">Weighed in Decision Lab</p>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-natural-muted group-hover:text-natural-clay transition-colors" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Focus */}
        <div className="lg:col-span-5 space-y-6">
          <h3 className="text-xs uppercase tracking-[0.2em] font-black text-natural-muted px-2">The Active Journal</h3>
          {activeFocus ? (
            <div className="card-natural p-10 border-natural-clay/20 bg-natural-clay/5 h-full">
              <span className="inline-block px-3 py-1 bg-natural-clay/10 text-natural-clay rounded-lg text-[10px] uppercase tracking-widest font-black mb-6">
                {activeFocus.recurrence} Focus
              </span>
              <h3 className="text-3xl serif mb-4 italic leading-tight">{activeFocus.content}</h3>
              <p className="text-natural-muted mb-8 text-sm leading-relaxed">
                {activeFocus.recurrence === "daily" 
                  ? "This is your anchor for today. Check in with yourself throughout the day to ensure your actions align with this intention."
                  : "This is your strategic focus for the week. Let it guide your larger decisions and help you filter out non-essential noise."}
              </p>
              
              <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest font-black text-natural-clay bg-white px-4 py-3 rounded-2xl border border-natural-clay/20 shadow-sm self-start inline-flex">
                <Clock size={14} /> Established {new Date(activeFocus.createdAt).toLocaleDateString()}
              </div>
            </div>
          ) : (
            <div className="card-natural p-10 border-dashed border-natural-border bg-natural-sub/30 flex flex-col items-center justify-center text-center h-full">
              <Compass size={40} className="text-natural-muted/30 mb-6" />
              <p className="text-natural-muted italic text-sm mb-2">No active focus set.</p>
              <p className="text-[10px] uppercase tracking-widest font-black text-natural-muted/60">Define a recurring focus on the Home tab to anchor your path.</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
