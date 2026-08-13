import React from "react";
import { Cloud, Target, Circle, ScrollText, Wind, Sparkles, Activity, Minus, Shield, Brain, Quote, History, Book, Link as LinkIcon, Feather, MessageSquare, FileText, Heart } from "lucide-react";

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

export interface CategoryConfig {
  id: string;
  label: string;
  fullTitle: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  border: string;
  shadow: string;
}

export const KNOWLEDGE_CATEGORIES: CategoryConfig[] = [
  { id: "personal", label: "Identity", fullTitle: "Identity Profile", subtitle: "Core Self & Personal History", icon: <Shield size={14} />, color: "text-natural-clay", bg: "bg-natural-clay/10", border: "border-natural-clay/20", shadow: "shadow-natural-clay/5" },
  { id: "value", label: "Values", fullTitle: "Guiding Principles", subtitle: "Values & Philosophy", icon: <Brain size={14} />, color: "text-natural-sage", bg: "bg-natural-sage/10", border: "border-natural-sage/20", shadow: "shadow-natural-sage/5" },
  { id: "goal", label: "Aspirations", fullTitle: "Aspirations", subtitle: "Strategic Goals & Direction", icon: <Sparkles size={14} />, color: "text-natural-heading", bg: "bg-natural-heading/10", border: "border-natural-heading/20", shadow: "shadow-natural-heading/5" },
  { id: "wisdom", label: "Wisdom", fullTitle: "Universal Wisdom", subtitle: "Extracted Insights & Quotes", icon: <Quote size={14} />, color: "text-natural-clay", bg: "bg-natural-clay/10", border: "border-natural-clay/20", shadow: "shadow-natural-clay/5" },
  { id: "lesson", label: "Lessons", fullTitle: "Lessons Learned", subtitle: "Key Takeaways & Growth", icon: <History size={14} />, color: "text-natural-clay", bg: "bg-natural-clay/10", border: "border-natural-clay/20", shadow: "shadow-natural-clay/5" },
  { id: "book", label: "Books", fullTitle: "Influential Library", subtitle: "External Perspectives & Books", icon: <Book size={14} />, color: "text-natural-sage", bg: "bg-natural-sage/10", border: "border-natural-sage/20", shadow: "shadow-natural-sage/5" },
  { id: "site", label: "Sites", fullTitle: "Digital References", subtitle: "Grounded Web Knowledge & Links", icon: <LinkIcon size={14} />, color: "text-natural-muted", bg: "bg-natural-sub/30", border: "border-natural-border/50", shadow: "shadow-natural-muted/5" },
  { id: "journal", label: "Journal", fullTitle: "Journal Entries", subtitle: "Daily Reflections & Thoughts", icon: <Feather size={14} />, color: "text-natural-clay", bg: "bg-natural-clay/10", border: "border-natural-clay/20", shadow: "shadow-natural-clay/5" },
  { id: "session", label: "Sessions", fullTitle: "Session Insights", subtitle: "Pathfinder Transcripts & Dialogues", icon: <MessageSquare size={14} />, color: "text-natural-clay", bg: "bg-natural-clay/10", border: "border-natural-clay/20", shadow: "shadow-natural-clay/5" },
  { id: "constraint", label: "Constraints", fullTitle: "Limitations & Constraints", subtitle: "Boundaries & Realities", icon: <FileText size={14} />, color: "text-natural-muted", bg: "bg-natural-sub/30", border: "border-natural-border/50", shadow: "shadow-natural-muted/5" },
  { id: "daily_insight", label: "Insights", fullTitle: "Emergent Insights", subtitle: "Daily Focus Room Discoveries", icon: <Sparkles size={14} />, color: "text-natural-sage", bg: "bg-natural-sage/10", border: "border-natural-sage/20", shadow: "shadow-natural-sage/5" },
  { id: "mood", label: "Moods", fullTitle: "Mood Patterns", subtitle: "Emotional History & Reflections", icon: <Heart size={14} />, color: "text-natural-sage", bg: "bg-natural-sage/10", border: "border-natural-sage/20", shadow: "shadow-natural-sage/5" },
];

export const getCategoryConfig = (catId: string): CategoryConfig => {
  const found = KNOWLEDGE_CATEGORIES.find(c => c.id === catId);
  if (found) return found;
  return {
    id: catId,
    label: catId,
    fullTitle: `${catId.charAt(0).toUpperCase() + catId.slice(1)} Node`,
    subtitle: "Knowledge Item",
    icon: <FileText size={14} />,
    color: "text-natural-muted",
    bg: "bg-natural-sub/30",
    border: "border-natural-border/50",
    shadow: "shadow-natural-muted/5"
  };
};

