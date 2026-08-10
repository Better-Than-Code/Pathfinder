import { useMemoryImages } from '../hooks/useMemoryImages';
import MemoryEditorModal from './MemoryVault/MemoryEditorModal';
import { parseProfileMemory, parseHabitText } from '../utils/memoryParsing';
import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, Book, Shield, FileText, Upload, Sparkles, Search, Filter, Ghost, Eye, Link as LinkIcon, AlertCircle, Loader2, Edit2, Save, X, Bookmark, ChevronDown, ChevronUp, Quote, History, Heart, MessageSquare, Tag as TagIcon, Brain, Activity, Flame, Ban, Coffee, TrendingUp, MapPin, Briefcase, Calendar, Users, Target } from "lucide-react";
import { Tooltip } from "./Tooltip";
import MemoryFilterBar from "./MemoryVault/MemoryFilterBar";
import MemoryCard from "./MemoryVault/MemoryCard";

import { memoryService, Memory } from "../services/memoryService";
import { mentorService } from "../services/mentorService";
import { getMoodById } from "../constants";



export default function MemoryVault() {
  const [memories, setMemories] = useState<Memory[]>([]);
              const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<Memory["category"] | "all">("all");
  const [filterTag, setFilterTag] = useState<string | null>(null);
                  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [editingTags, setEditingTags] = useState("");
  const [editingSubCategory, setEditingSubCategory] = useState("");
  const [highlightedMemoryId, setHighlightedMemoryId] = useState<string | null>(null);
  const [deletedMemory, setDeletedMemory] = useState<Memory | null>(null);

  const handleNavigateToEntity = (id: string, type: "person" | "memory", label: string) => {
    if (type === "person") {
      setSearchTerm(label);
      setFilterCategory("all");
      setFilterTag(null);
    } else if (type === "memory") {
      const targetId = id.replace("memory:", "");
      const found = memories.find(m => m.id === targetId);
      if (found) {
        // Expand target section
        setExpandedSections(prev => ({ ...prev, [found.category]: true }));
        setSearchTerm("");
        setFilterCategory("all"); // Ensure visible regardless of active filters
        setFilterTag(null);
        setHighlightedMemoryId(targetId);
        
        setTimeout(() => {
          const el = document.getElementById(`memo-card-${targetId}`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, 150);

        setTimeout(() => {
          setHighlightedMemoryId(null);
        }, 4000);
      }
    }
  };
  const { imagePromptModal, setImagePromptModal, generatingImageUrl, handleGenerateImage, confirmGenerateImage } = useMemoryImages(setMemories);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const undoTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    personal: true,
    book: true,
    wisdom: true,
    goal: true,
    constraint: true,
    value: true,
    lesson: true,
    site: true,
    mood: true
  });
    const catScrollRef = useRef<HTMLDivElement>(null);
  const tagScrollRef = useRef<HTMLDivElement>(null);
  const [showLeftCat, setShowLeftCat] = useState(false);
  const [showRightCat, setShowRightCat] = useState(false);
  const [showLeftTag, setShowLeftTag] = useState(false);
  const [showRightTag, setShowRightTag] = useState(false);

  const checkCatScroll = () => {
    if (catScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = catScrollRef.current;
      setShowLeftCat(scrollLeft > 10);
      setShowRightCat(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const checkTagScroll = () => {
    if (tagScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tagScrollRef.current;
      setShowLeftTag(scrollLeft > 10);
      setShowRightTag(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const toggleSection = (cat: string) => {
    setExpandedSections(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  useEffect(() => {
    setMemories(memoryService.getMemories());
    
    setTimeout(() => {
      checkCatScroll();
      checkTagScroll();
    }, 100);

    window.addEventListener('resize', checkCatScroll);
    window.addEventListener('resize', checkTagScroll);
    return () => {
      window.removeEventListener('resize', checkCatScroll);
      window.removeEventListener('resize', checkTagScroll);
    };
  }, []);

  
  
  const handleDelete = (id: string) => {
    const memoryToDelete = memories.find(m => m.id === id);
    if (!memoryToDelete) return;
    
    memoryService.deleteMemory(id);
    setMemories(memories.filter(m => m.id !== id));
    setDeletedMemory(memoryToDelete);
    
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
    }
    
    undoTimeoutRef.current = setTimeout(() => {
      setDeletedMemory(null);
    }, 5000);
  };

  const handleUndoDelete = () => {
    if (deletedMemory) {
      memoryService.restoreMemory(deletedMemory);
      setMemories(prev => [deletedMemory, ...prev]);
      setDeletedMemory(null);
      if (undoTimeoutRef.current) {
        clearTimeout(undoTimeoutRef.current);
      }
    }
  };

  const handleToggleForget = (id: string) => {
    memoryService.toggleForget(id);
    setMemories(memories.map(m => m.id === id ? { ...m, isForgotten: !m.isForgotten } : m));
  };

  const handleStartEdit = (memo: Memory) => {
    setEditingId(memo.id);
    setEditingContent(memo.content);
    setEditingTags(memo.tags?.join(", ") || "");
    setEditingSubCategory(memo.subCategory || "");
  };

  const handleUpdate = () => {
    if (!editingId || !editingContent.trim()) return;
    const memo = memories.find(m => m.id === editingId);
    if (!memo) return;

    const tags = editingTags.split(",").map(t => t.trim()).filter(t => t !== "");
    
    memoryService.upsertMemory(editingId, editingContent, memo.category, memo.imageUrl, tags, editingSubCategory);
    setMemories(memories.map(m => m.id === editingId ? { ...m, content: editingContent, tags, subCategory: editingSubCategory } : m));
    setEditingId(null);
    setEditingContent("");
    setEditingTags("");
    setEditingSubCategory("");
  };

  
  
  
  
  
  const categories = [
    { id: "personal", label: "Identity", icon: <Shield size={14}/>, color: "clay" },
    { id: "value", label: "Values", icon: <BrainCircle size={14}/>, color: "sage" },
    { id: "lesson", label: "Lessons", icon: <History size={14}/>, color: "clay" },
    { id: "goal", label: "Aspirations", icon: <Sparkles size={14}/>, color: "heading" },
    { id: "constraint", label: "Constraints", icon: <FileText size={14}/>, color: "muted" },
    { id: "session", label: "Sessions", icon: <MessageSquare size={14}/>, color: "clay" },
    { id: "book", label: "Books", icon: <Book size={14}/>, color: "sage" },
    { id: "wisdom", label: "Wisdom", icon: <Quote size={14}/>, color: "clay" },
    { id: "site", label: "Sites", icon: <LinkIcon size={14}/>, color: "muted" },
    { id: "mood", label: "Moods", icon: <Heart size={14}/>, color: "sage" },
  ];

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    memories.forEach(m => {
      if (m.tags) m.tags.forEach(t => tags.add(t));
    });
    return Array.from(tags).sort();
  }, [memories]);

  const filteredMemories = memories
    .filter(m => {
      const matchesSearch = m.content.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === "all" || m.category === filterCategory;
      const matchesTag = !filterTag || (m.tags && m.tags.includes(filterTag));
      return matchesSearch && matchesCategory && matchesTag;
    })
    .sort((a, b) => b.createdAt - a.createdAt);

  const getSectionInfo = (cat: string) => {
    switch(cat) {
      case "personal": return { label: "Identity Profile", subtitle: "Core Self & Personal History", icon: <Shield size={20}/>, color: "text-natural-clay", bg: "bg-natural-clay/5", border: "border-natural-clay/20", shadow: "shadow-natural-clay/5" };
      case "wisdom": return { label: "Universal Wisdom", subtitle: "Insights & Quotes", icon: <Quote size={20}/>, color: "text-natural-clay", bg: "bg-natural-clay/5", border: "border-natural-clay/20", shadow: "shadow-natural-clay/5" };
      case "mood": return { label: "Mood Patterns", subtitle: "Emotional History", icon: <Heart size={20}/>, color: "text-natural-sage", bg: "bg-natural-sage/5", border: "border-natural-sage/20", shadow: "shadow-natural-sage/5" };
      case "value": return { label: "Guiding Principles", subtitle: "Values & Philosophy", icon: <BrainCircle size={20}/>, color: "text-natural-sage", bg: "bg-natural-sage/5", border: "border-natural-sage/20", shadow: "shadow-natural-sage/5" };
      case "lesson": return { label: "Lessons Learned", subtitle: "Key Takeaways & Growth", icon: <History size={20}/>, color: "text-natural-clay", bg: "bg-natural-clay/5", border: "border-natural-clay/20", shadow: "shadow-natural-clay/5" };
      case "goal": return { label: "Aspirations", subtitle: "Strategic Direction", icon: <Sparkles size={20}/>, color: "text-natural-heading", bg: "bg-natural-heading/5", border: "border-natural-heading/20", shadow: "shadow-natural-heading/5" };
      case "book": return { label: "Influential Library", subtitle: "External Perspectives", icon: <Book size={20}/>, color: "text-natural-sage", bg: "bg-natural-sage/5", border: "border-natural-sage/20", shadow: "shadow-natural-sage/5" };
      case "site": return { label: "Digital References", subtitle: "Grounded Web Knowledge", icon: <LinkIcon size={20}/>, color: "text-natural-muted", bg: "bg-natural-sub/20", border: "border-natural-border/50", shadow: "shadow-natural-muted/5" };
      case "session": return { label: "Session Insights", subtitle: "Pathfinder Transcripts", icon: <MessageSquare size={20}/>, color: "text-natural-clay", bg: "bg-natural-clay/5", border: "border-natural-clay/20", shadow: "shadow-natural-clay/5" };
      case "constraint": return { label: "Limitations & Constraints", subtitle: "Boundaries & Realities", icon: <FileText size={20}/>, color: "text-natural-muted", bg: "bg-natural-sub/20", border: "border-natural-border/50", shadow: "shadow-natural-muted/5" };
      default: return { label: "Knowledge Node", subtitle: "General Insight", icon: <FileText size={20}/>, color: "text-natural-muted", bg: "bg-natural-sub/20", border: "border-natural-border/50", shadow: "shadow-natural-muted/5" };
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-10 relative">
      <AnimatePresence>
        {deletedMemory && (
          <motion.div
            key="undo-delete-toast"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 bg-natural-text text-white p-4 rounded-xl shadow-2xl flex items-center gap-4 min-w-[300px]"
          >
            <div className="flex-1">
              <p className="text-sm font-medium">Memory deleted</p>
              <p className="text-xs opacity-70 truncate">{deletedMemory.content}</p>
            </div>
            <button
              onClick={handleUndoDelete}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-bold tracking-wide transition-colors"
            >
              Undo
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {imagePromptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-natural-text/20 backdrop-blur-sm p-4">
          <div className="bg-white p-8 rounded-3xl max-w-sm w-full space-y-6 shadow-2xl border border-natural-border">
            <h3 className="font-black text-natural-heading uppercase tracking-widest text-sm">Generate Image</h3>
            <textarea
              className="w-full text-sm p-4 bg-natural-sub/30 border border-natural-border rounded-xl focus:outline-none focus:border-natural-sage transition-all h-24"
              value={imagePromptModal.prompt}
              onChange={(e) => setImagePromptModal({ ...imagePromptModal, prompt: e.target.value })}
            />
            <div className="flex gap-3">
              <button onClick={() => setImagePromptModal(null)} className="flex-1 py-3 rounded-xl bg-natural-sub text-natural-text font-black text-xs uppercase tracking-widest hover:bg-natural-earth">Cancel</button>
              <button onClick={confirmGenerateImage} className="flex-1 py-3 rounded-xl bg-natural-sage text-white font-black text-xs uppercase tracking-widest hover:brightness-110">Generate</button>
            </div>
          </div>
        </div>
      )}
      <header className="text-center space-y-4">
        <h2 className="text-4xl serif md:text-5xl lg:text-6xl text-natural-heading">Knowledge Vault</h2>
        <p className="text-natural-muted max-w-xl mx-auto italic leading-relaxed">
          Ground Pathfinder in your reality. The more the mentor knows about your values and history, the more precise the guidance.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Memory Form / File Upload */}
        <MemoryEditorModal setMemories={setMemories} />

        {/* Memory List */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-2">
            <h3 className="text-xs uppercase tracking-[0.2em] font-black text-natural-muted">Synchronized Knowledge</h3>
            <span className="text-[10px] text-natural-muted italic">{filteredMemories.length} anchors found</span>
          </div>

          <MemoryFilterBar
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filterCategory={filterCategory}
            setFilterCategory={setFilterCategory}
            filterTag={filterTag}
            setFilterTag={setFilterTag}
            categories={categories}
            allTags={allTags}
          />

          <div className="space-y-8">
            {filteredMemories.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-16 border-2 border-dashed border-natural-border/30 rounded-[40px] text-center space-y-4"
              >
                <div className="w-16 h-16 bg-natural-sub/30 rounded-full flex items-center justify-center mx-auto text-natural-muted">
                  <Ghost size={32} />
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-black uppercase tracking-widest text-natural-heading">The Vault is Silent</h4>
                  <p className="text-xs text-natural-muted italic max-w-xs mx-auto leading-relaxed">
                    Start pinning your principles, lessons, and aspirations using the sidebar. This knowledge will guide your future sessions.
                  </p>
                </div>
              </motion.div>
            ) : categories.map(cat => {
              const catMemories = filteredMemories.filter(m => m.category === cat.id);
              if (catMemories.length === 0) return null;
              const info = getSectionInfo(cat.id);
              const isExpanded = expandedSections[cat.id] ?? true;

              return (
                <div key={cat.id} className="space-y-4">
                  <button 
                    onClick={() => toggleSection(cat.id)}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl ${info.bg} hover:bg-natural-sub/30 transition-all`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={info.color}>{info.icon}</div>
                      <div className="text-left">
                        <h4 className={`text-xs font-black uppercase tracking-[0.2em] ${info.color}`}>{info.label}</h4>
                        <p className="text-[10px] text-natural-muted uppercase tracking-widest font-bold mt-1 opacity-70">{info.subtitle}</p>
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp size={20} className={`opacity-50 ${info.color}`} /> : <ChevronDown size={20} className={`opacity-50 ${info.color}`} />}
                  </button>
                  
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        key={`cat-expand-${cat.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-8 bg-white space-y-6">
                          {catMemories.map((memo, mIdx) => (
                            <MemoryCard
                              key={`cat-${cat.id}-memo-${memo.id}-${mIdx}`}
                              memo={memo}
                              info={info}
                              cat={cat}
                              generatingImageUrl={generatingImageUrl}
                              editingId={editingId}
                              confirmDeleteId={confirmDeleteId}
                              editingContent={editingContent}
                              editingSubCategory={editingSubCategory}
                              editingTags={editingTags}
                              setEditingContent={setEditingContent}
                              setEditingSubCategory={setEditingSubCategory}
                              setEditingTags={setEditingTags}
                              handleToggleForget={handleToggleForget}
                              handleGenerateImage={handleGenerateImage}
                              handleStartEdit={handleStartEdit}
                              handleDelete={handleDelete}
                              setConfirmDeleteId={setConfirmDeleteId}
                              handleUpdate={handleUpdate}
                              setEditingId={setEditingId}
                              onNavigateToEntity={handleNavigateToEntity}
                              isHighlighted={highlightedMemoryId === memo.id}
                            />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {filteredMemories.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="h-64 card-natural border-dashed flex flex-col items-center justify-center text-natural-muted/40 italic p-8 text-center"
              >
                <BrainCircle size={48} className="mb-4 opacity-20" />
                {searchTerm || filterCategory !== "all" 
                  ? "No memories match your active filters." 
                  : "Pathfinder is currently ungrounded. Provide your first memory to begin personalized mentorship."}
              </motion.div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

const BrainCircle = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4" /><path d="M12 8h.01" />
  </svg>
);
