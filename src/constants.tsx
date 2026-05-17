import React from "react";
import { Heart, Zap, Compass, BookOpen, X } from "lucide-react";

export const MOODS = [
  { id: "serene", label: "Serene", icon: <Heart size={18} />, color: "bg-natural-sage/10 text-natural-sage" },
  { id: "focused", label: "Focused", icon: <Zap size={18} />, color: "bg-natural-heading/10 text-natural-heading" },
  { id: "neutral", label: "Neutral", icon: <Compass size={18} />, color: "bg-natural-muted/10 text-natural-muted" },
  { id: "pensive", label: "Pensive", icon: <BookOpen size={18} />, color: "bg-natural-clay/10 text-natural-clay" },
  { id: "drained", icon: <X size={18} />, label: "Drained", color: "bg-natural-muted/20 text-natural-muted" },
];

export const getMoodById = (id: string) => {
  return MOODS.find(m => m.id === id) || MOODS.find(m => m.id === "neutral")!;
};
