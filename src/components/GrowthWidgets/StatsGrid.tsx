import React from "react";
import { Brain, Database, History, MessageSquare, Activity } from "lucide-react";

export interface GrowthStatsData {
  totalReflections: number;
  totalInsights: number;
  booksRead: number;
  lessonsLearned: number;
  moodCount: number;
  sessionCount: number;
}

interface StatsGridProps {
  stats: GrowthStatsData;
}

export function StatsGrid({ stats }: StatsGridProps) {
  const statItems = [
    { label: "Insights", value: stats.totalInsights, icon: <Brain size={18} />, color: "text-natural-sage", bg: "bg-natural-sage/5" },
    { label: "Sessions", value: stats.sessionCount, icon: <MessageSquare size={18} />, color: "text-natural-clay", bg: "bg-natural-clay/5" },
    { label: "Lessons", value: stats.lessonsLearned, icon: <History size={18} />, color: "text-natural-earth", bg: "bg-natural-earth/10" },
    { label: "Reading", value: stats.booksRead, icon: <Database size={18} />, color: "text-natural-heading", bg: "bg-natural-heading/5" }
  ];

  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="text-center group">
        <p className="text-xl md:text-3xl font-serif text-natural-heading/80 leading-relaxed italic px-4">
          Across <span className="font-bold text-natural-clay mx-1 opacity-90 group-hover:opacity-100 transition-opacity">{stats.totalReflections}</span> reflections, 
          you've captured <span className="font-bold text-natural-sage mx-1 opacity-90 group-hover:opacity-100 transition-opacity">{stats.totalInsights}</span> insights 
          and <span className="font-bold text-natural-earth mx-1 opacity-90 group-hover:opacity-100 transition-opacity">{stats.lessonsLearned}</span> lessons. 
          Your overarching rhythm reveals a cadence of steady evolution.
        </p>
      </div>
    </div>
  );
}
