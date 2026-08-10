import React from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { motion } from "motion/react";
import { TrendingUp } from "lucide-react";
import { getMoodById } from "../../constants";
import { Memory } from "../../services/memoryService";

interface MoodChartProps {
  chartData: any[];
  moodTrend: Memory[];
}

export function MoodChart({ chartData, moodTrend }: MoodChartProps) {
  return (
    <div className="lg:col-span-12 card-natural p-10 relative overflow-hidden group hover:bg-white transition-colors duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h3 className="text-2xl serif text-natural-heading italic">Emotional Rhythm</h3>
          <p className="text-[10px] uppercase tracking-widest font-black text-natural-muted mt-1 opacity-60 group-hover:opacity-100 transition-opacity">Your frequency over the last 7 logs</p>
        </div>
        <div className="flex items-center gap-2 text-natural-sage font-black text-[10px] uppercase tracking-widest bg-natural-sage/5 px-4 py-2 rounded-full cursor-default backdrop-blur-sm opacity-60 group-hover:opacity-100 transition-opacity">
          <TrendingUp size={14} /> Fluid Awareness
        </div>
      </div>

      <div className="h-48 w-full mb-10">
        {chartData.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c9082" stopOpacity={0.5}/>
                  <stop offset="95%" stopColor="#7c9082" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '24px', 
                  border: 'none', 
                  boxShadow: '0 20px 40px -10px rgb(0 0 0 / 0.1)',
                  fontSize: '11px',
                  fontFamily: 'inherit',
                  padding: '16px 20px',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(8px)'
                }} 
                labelStyle={{ fontWeight: 900, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.2em', color: '#9ca3af' }}
                itemStyle={{ color: '#7c9082', fontWeight: 600 }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                name="Mood Level"
                stroke="#7c9082" 
                strokeWidth={4}
                fillOpacity={1} 
                fill="url(#colorMood)" 
                animationDuration={2500}
                animationEasing="ease-in-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-natural-muted/20 italic text-sm bg-natural-sub/30 rounded-3xl group-hover:bg-natural-sub/50 transition-colors">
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
                key={`mood-trend-${m.id || i}-${i}`}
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
  );
}
