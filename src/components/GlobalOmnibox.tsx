import React, { useState, useEffect, useRef } from "react";
import { Search, Brain, History, User, X, ChevronRight, MessageSquare, Database } from "lucide-react";
import { memoryService, Memory } from "../services/memoryService";
import { mentorService } from "../services/mentorService";
import { socialService } from "../services/socialService";
import { motion, AnimatePresence } from "motion/react";

interface SearchResult {
  id: string;
  type: "memory" | "habit" | "dialogue" | "person";
  title: string;
  subtitle: string;
  content: string;
  date?: string;
  icon: React.ReactNode;
}

export default function GlobalOmnibox({ 
  isOpen, 
  onClose,
  onNavigate
}: { 
  isOpen: boolean; 
  onClose: () => void;
  onNavigate: (tab: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // CMD+K to open handled in App.tsx
      if (!isOpen) return;

      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : 0));
      } else if (e.key === "Enter" && results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, results, selectedIndex, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const lowerQuery = query.toLowerCase();
    const searchResults: SearchResult[] = [];

    // Search Memories & Habits
    const memories = memoryService.getMemories();
    memories.forEach(mem => {
      if (mem.content.toLowerCase().includes(lowerQuery) || (mem.tags && mem.tags.some(t => t.toLowerCase().includes(lowerQuery)))) {
        const isHabit = mem.tags?.includes("habit");
        searchResults.push({
          id: `mem-${mem.id}`,
          type: isHabit ? "habit" : "memory",
          title: isHabit ? "Habit" : (mem.subCategory || mem.category.charAt(0).toUpperCase() + mem.category.slice(1)),
          subtitle: new Date(mem.createdAt).toLocaleDateString(),
          content: mem.content,
          icon: isHabit ? <Brain size={14} className="text-natural-sage" /> : <Database size={14} className="text-natural-clay" />
        });
      }
    });

    // Search People
    const people = socialService.getPeople();
    people.forEach(p => {
      if (p.name.toLowerCase().includes(lowerQuery) || p.context.toLowerCase().includes(lowerQuery)) {
        searchResults.push({
          id: `person-${p.id}`,
          type: "person",
          title: p.name,
          subtitle: `Social • ${p.tag}`,
          content: p.context,
          icon: <User size={14} className="text-natural-muted" />
        });
      }
    });

    // Search Dialogue History
    const history = mentorService.getSessionHistory();
    history.forEach((session, sIdx) => {
      session.forEach((msg, mIdx) => {
        if (msg.role === "user" && msg.content.toLowerCase().includes(lowerQuery)) {
          searchResults.push({
            id: `msg-${sIdx}-${mIdx}`,
            type: "dialogue",
            title: "Dialogue Snippet",
            subtitle: new Date(msg.timestamp).toLocaleDateString(),
            content: msg.content,
            icon: <MessageSquare size={14} className="text-indigo-400" />
          });
        }
      });
    });

    // Sort by relevance (basic text length/matching) and then date (not easy without date objects for people)
    // We'll just limit to top 10
    setResults(searchResults.slice(0, 10));
    setSelectedIndex(0);

  }, [query]);

  const handleSelect = (result: SearchResult) => {
    if (result.type === 'memory' || result.type === 'habit') {
      onNavigate('vault');
    } else if (result.type === 'person') {
      onNavigate('profile'); // Social tab inside
    } else if (result.type === 'dialogue') {
      onNavigate('chat');
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] sm:pt-[20vh] px-4 backdrop-blur-sm bg-natural-bg/40">
      <div className="absolute inset-0" onClick={onClose} />
      
      <motion.div 
        key="omnibox-card"
        initial={{ opacity: 0, y: -20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.98 }}
        className="relative w-full max-w-2xl bg-white shadow-2xl rounded-3xl overflow-hidden border border-natural-border/60"
      >
        <div className="flex items-center px-6 py-4 border-b border-natural-border/30">
          <Search size={20} className="text-natural-muted mr-3" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent border-none outline-none text-lg text-natural-heading placeholder:text-natural-muted/50"
            placeholder="Search memories, habits, history..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button onClick={onClose} className="p-2 bg-natural-sub/50 hover:bg-natural-sub rounded-xl text-natural-muted transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {query.trim() === "" ? (
            <div className="p-8 text-center text-natural-muted/50 text-sm">
              <Search size={32} className="mx-auto mb-3 opacity-20" />
              Start typing to search your vault, dialogue history, and social circle.
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-natural-muted text-sm">
              No results found for "{query}".
            </div>
          ) : (
            <div className="py-2">
              {results.map((result, idx) => (
                <div 
                  key={`${result.id}-${idx}`}
                  onClick={() => handleSelect(result)}
                  className={`px-6 py-4 flex items-start gap-4 cursor-pointer transition-colors ${idx === selectedIndex ? "bg-natural-clay/5 border-l-2 border-natural-clay" : "hover:bg-natural-sub/30 border-l-2 border-transparent"}`}
                >
                  <div className={`mt-1 p-2 rounded-xl shrink-0 ${idx === selectedIndex ? "bg-white shadow-sm" : "bg-natural-sub"}`}>
                    {result.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-natural-clay">{result.title}</span>
                      <span className="text-[10px] font-mono text-natural-muted/60">{result.subtitle}</span>
                    </div>
                    <p className="text-sm text-natural-heading line-clamp-2 leading-relaxed">
                      {result.content}
                    </p>
                  </div>
                  <ChevronRight size={16} className={`shrink-0 mt-3 ${idx === selectedIndex ? "text-natural-clay" : "text-natural-muted/30"}`} />
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="px-6 py-3 border-t border-natural-border/30 bg-natural-sub/20 flex items-center justify-between">
          <div className="flex items-center gap-4 text-[10px] text-natural-muted font-mono">
            <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-white border border-natural-border/50 rounded shadow-sm text-natural-heading">↑</kbd> <kbd className="px-1.5 py-0.5 bg-white border border-natural-border/50 rounded shadow-sm text-natural-heading">↓</kbd> to navigate</span>
            <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-white border border-natural-border/50 rounded shadow-sm text-natural-heading">↵</kbd> to select</span>
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-natural-muted/30">Omnibox</span>
        </div>
      </motion.div>
    </div>
  );
}
