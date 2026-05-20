import React from "react";
import { Cloud, Target, Circle, ScrollText, Wind, Sparkles, Activity, Minus } from "lucide-react";

export const MOODS = [
  { id: "serene", label: "Serene", icon: <Cloud size={18} />, color: "bg-natural-sage/10 text-natural-sage" },
  { id: "focused", label: "Focused", icon: <Target size={18} />, color: "bg-natural-heading/10 text-natural-heading" },
  { id: "neutral", label: "Neutral", icon: <Circle size={18} />, color: "bg-natural-muted/10 text-natural-muted" },
  { id: "pensive", label: "Pensive", icon: <ScrollText size={18} />, color: "bg-natural-clay/10 text-natural-clay" },
  { id: "drained", label: "Drained", icon: <Wind size={18} />, color: "bg-natural-muted/20 text-natural-muted" },
  { id: "inspired", label: "Inspired", icon: <Sparkles size={18} />, color: "bg-natural-sage/20 text-natural-sage" },
  { id: "anxious", label: "Anxious", icon: <Activity size={18} />, color: "bg-natural-clay/20 text-natural-clay" },
  { id: "bored", label: "Bored", icon: <Minus size={18} />, color: "bg-natural-muted/20 text-natural-muted" },
];

export const getMoodById = (id: string) => {
  return MOODS.find(m => m.id === id) || MOODS.find(m => m.id === "neutral")!;
};
