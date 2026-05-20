import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, Book, Shield, FileText, Upload, Sparkles, Search, Filter, Ghost, Eye, Link as LinkIcon, AlertCircle, Loader2, Edit2, Save, X, Bookmark, ChevronDown, ChevronUp, Quote, History, Heart, MessageSquare, Tag as TagIcon, Brain, Activity, Flame, Ban, Coffee, TrendingUp } from "lucide-react";
import { Tooltip } from "./Tooltip";
import { memoryService, Memory } from "../services/memoryService";
import { mentorService } from "../services/mentorService";
import Fuse from "fuse.js";
import { getMoodById } from "../constants";

export function parseHabitText(content: string) {
  const lowercase = content.toLowerCase();
  let action: "practicing" | "building" | "breaking" | "stopped" | "neutral" = "neutral";
  let text = content;
  let frequency = "Daily";

  const freqMatch = content.match(/\(frequency:\s*([^)]+)\)/i) || content.match(/\(freq:\s*([^)]+)\)/i);
  if (freqMatch) {
    frequency = freqMatch[1].trim();
    text = text.replace(/\s*\([^)]+\)/, "").trim();
  }

  if (lowercase.startsWith("trying to break:") || lowercase.startsWith("breaking:")) {
    action = "breaking";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else if (lowercase.startsWith("trying to build:") || lowercase.startsWith("building:")) {
    action = "building";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else if (lowercase.startsWith("stopped:") || lowercase.startsWith("broken:") || lowercase.startsWith("quit:")) {
    action = "stopped";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else if (lowercase.startsWith("practicing:") || lowercase.startsWith("doing:") || lowercase.startsWith("habit:")) {
    action = "practicing";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else {
    // keyword matching
    if (lowercase.includes("quit") || lowercase.includes("stopped") || lowercase.includes("broke") || lowercase.includes("quit ")) {
      action = "stopped";
    } else if (lowercase.includes("building") || lowercase.includes("start")) {
      action = "building";
    } else if (lowercase.includes("break") || lowercase.includes("stop")) {
      action = "breaking";
    } else {
      action = "practicing";
    }
  }

  if (text.includes(" (Frequency:")) {
    text = text.split(" (Frequency:")[0].trim();
  }

  return { action, text, frequency };
}

export default function MemoryVault() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [newContent, setNewContent] = useState("");
  const [category, setCategory] = useState<Memory["category"]>("personal");
  const [subCategory, setSubCategory] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [bookData, setBookData] = useState({ title: "", author: "", insight: "", link: "" });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<Memory["category"] | "all">("all");
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [isUrlLoading, setIsUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [bookSuggestions, setBookSuggestions] = useState<{ title: string, authors: string[], description: string }[]>([]);
  const [isBookSearching, setIsBookSearching] = useState(false);
  const [bookSearchError, setBookSearchError] = useState<string | null>(null);
  const [pendingSummary, setPendingSummary] = useState<{ source: string, content: string } | null>(null);
  const [pendingResume, setPendingResume] = useState<{ source: string, content: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [editingTags, setEditingTags] = useState("");
  const [editingSubCategory, setEditingSubCategory] = useState("");
  const [generatingImageUrl, setGeneratingImageUrl] = useState<string | null>(null);
  const [deletedMemory, setDeletedMemory] = useState<Memory | null>(null);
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
  const textareaRef = useRef<HTMLTextAreaElement>(null);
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

  const fuse = useMemo(() => {
    return new Fuse(bookSuggestions, {
      keys: ["title", "authors"],
      threshold: 0.4,
      includeScore: true
    });
  }, [bookSuggestions]);

  const rankedSuggestions = useMemo(() => {
    if (!newContent.trim() || category !== "book") return bookSuggestions;
    const results = fuse.search(newContent);
    if (results.length > 0) {
      return results.map(r => r.item);
    }
    return bookSuggestions;
  }, [newContent, bookSuggestions, fuse, category]);

  const isDuplicate = useMemo(() => {
    if (category === "book") {
      if (!bookData.title.trim()) return false;
      const contentToCheck = JSON.stringify({
        title: bookData.title.trim(),
        author: bookData.author.trim(),
        insight: bookData.insight.trim() || newContent.trim(),
        link: bookData.link.trim()
      });
      return memoryService.checkIsDuplicate(contentToCheck, "book");
    } else {
      if (!newContent.trim()) return false;
      return memoryService.checkIsDuplicate(newContent, category);
    }
  }, [newContent, category, bookData]);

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

  useEffect(() => {
    const searchBooks = async () => {
      if (category !== "book" || !newContent.trim() || newContent.length < 3 || newContent.includes("\n")) {
        setBookSuggestions([]);
        setBookSearchError(null);
        return;
      }

      setIsBookSearching(true);
      setBookSearchError(null);
      try {
        const response = await fetch(`/api/search-books?q=${encodeURIComponent(newContent)}`);
        const data = await response.json();
        if (response.ok) {
          setBookSuggestions(data.books || []);
        } else {
          setBookSearchError(data.error || "Search error");
          setBookSuggestions([]);
        }
      } catch (error) {
        console.error("Book search error:", error);
        setBookSearchError("Connection error");
      } finally {
        setIsBookSearching(false);
      }
    };

    const timeoutId = setTimeout(searchBooks, 1000);
    return () => clearTimeout(timeoutId);
  }, [newContent, category]);

  const handleSave = () => {
    let contentToSave = newContent;
    const tags = tagsInput.split(",").map(t => t.trim()).filter(t => t !== "");
    
    if (category === "book") {
      if (!bookData.title.trim()) return;
      contentToSave = JSON.stringify({
        title: bookData.title.trim(),
        author: bookData.author.trim(),
        insight: bookData.insight.trim() || newContent.trim(),
        link: bookData.link.trim()
      });
    } else {
      if (!newContent.trim()) return;
    }

    const memo = memoryService.saveMemory(contentToSave, category, tags, subCategory);
    
    setMemories(prev => {
      const exists = prev.find(m => m.id === memo.id);
      if (exists) {
        return prev.map(m => m.id === memo.id ? memo : m);
      }
      return [memo, ...prev];
    });
    
    setNewContent("");
    setTagsInput("");
    setSubCategory("");
    setBookData({ title: "", author: "", insight: "", link: "" });
    setIsAdding(false);
  };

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

  const handleConfirmSummary = async () => {
    if (!pendingSummary) return;
    setIsUrlLoading(true);
    setUrlError(null);
    try {
      const summary = await mentorService.summarizeWebContent(pendingSummary.source, pendingSummary.content);
      
      setNewContent(`Source: ${pendingSummary.source}\n\nSummary:\n${summary}`);
      setCategory("site");
      setIsAdding(true);
      setUrl("");
      
      setTimeout(() => textareaRef.current?.focus(), 100);
    } catch (error) {
      console.error("Summarization Error:", error);
      setUrlError(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsUrlLoading(false);
      setPendingSummary(null);
    }
  };

  const handleConfirmResume = () => {
    if (!pendingResume) return;
    
    setNewContent(`### Professional Narrative extracted from ${pendingResume.source}\n\n${pendingResume.content}`);
    setCategory("personal");
    setSubCategory("Professional History");
    setTagsInput("resume, career, history");
    setIsAdding(true);
    setPendingResume(null);
    
    setTimeout(() => textareaRef.current?.focus(), 100);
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

  const handleGenerateImage = (memo: Memory) => {
    let prompt = `A visual representation of: ${memo.content}`;

    switch (memo.category) {
      case "goal":
        prompt = `A visual representation of achieving the goal: ${memo.content}`;
        break;
      case "personal":
        prompt = `A visual representation reflecting this part of my identity: ${memo.content}`;
        break;
      case "lesson":
        prompt = `A visual representation of this lesson: ${memo.content}`;
        break;
      case "value":
        prompt = `A visual representation of the value: ${memo.content}`;
        break;
      case "book":
        try {
          const parsed = JSON.parse(memo.content);
          prompt = `A visual illustration based on the book "${parsed.title}" by ${parsed.author} about: ${parsed.insight}`;
        } catch {
          prompt = `A visual representation inspired by this book: ${memo.content}`;
        }
        break;
      case "wisdom":
        prompt = `A visual representation of this piece of wisdom: "${memo.content}"`;
        break;
    }
    
    setImagePromptModal({ memo, prompt });
  };

  const [imagePromptModal, setImagePromptModal] = useState<{ memo: Memory; prompt: string } | null>(null);

  const confirmGenerateImage = async () => {
    if (!imagePromptModal) return;
    const { memo, prompt } = imagePromptModal;
    setImagePromptModal(null);
    setGeneratingImageUrl(memo.id);
    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Image generation failed");
      }
      
      const data = await response.json();
      const imageUrl = data.imageUrl.startsWith("http") 
        ? data.imageUrl 
        : `data:image/png;base64,${data.imageUrl}`;
      
      memoryService.upsertMemory(memo.id, memo.content, memo.category, imageUrl);
      setMemories(memories.map(m => m.id === memo.id ? { ...m, imageUrl } : m));
    } catch (error: any) {
      console.error("Image generation failed:", error);
      alert(error.message || "Image generation failed. Please try again.");
    } finally {
      setGeneratingImageUrl(null);
    }
  };

  const handleUrlGrounding = async () => {
    if (!url.trim()) return;
    setIsUrlLoading(true);
    setUrlError(null);
    try {
      const response = await fetch("/api/fetch-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to reach the URL");
      
      // Confirmation step
      setPendingSummary({ source: url, content: data.content });

    } catch (error) {
      console.error("URL Grounding Error:", error);
      setUrlError(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsUrlLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUrlLoading(true);
    setUrlError(null);
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/extract-document", {
        method: "POST",
        body: formData
      });
      
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}...`);
      }

      if (!response.ok) throw new Error(data.error || "Failed to extract text");
      
      // Confirmation step
      if (data.resumeData && data.resumeData.type === "resume") {
        setPendingResume({ source: file.name, content: data.resumeData.extractedNarrative });
      } else {
        setPendingSummary({ source: file.name, content: data.content });
      }

    } catch (error) {
      console.error("File Upload Error:", error);
      setUrlError(error instanceof Error ? error.message : "Failed to process document");
    } finally {
      setIsUrlLoading(false);
      // Reset input
      e.target.value = "";
    }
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
      {pendingResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-natural-text/20 backdrop-blur-sm p-4">
          <div className="bg-white p-8 rounded-3xl max-w-sm w-full space-y-6 shadow-2xl border border-natural-border">
            <div className="flex items-center gap-3 text-natural-sage">
              <FileText size={24} />
              <h3 className="font-black text-natural-heading uppercase tracking-widest text-sm">Resume Detected</h3>
            </div>
            <p className="text-sm text-natural-muted leading-relaxed">
              Pathfinder has analyzed <span className="font-bold text-natural-text">{pendingResume.source}</span> and extracted a professional narrative. 
              Would you like to add this work history to your Knowledge Vault to provide deeper context for your journey?
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                  setPendingSummary({ source: pendingResume.source, content: pendingResume.content });
                  setPendingResume(null);
                }} 
                className="flex-1 py-3 rounded-xl bg-natural-sub text-natural-text font-black text-[10px] uppercase tracking-widest hover:bg-natural-earth"
              >
                Treat as Document
              </button>
              <button 
                onClick={handleConfirmResume} 
                className="flex-1 py-3 rounded-xl bg-natural-sage text-white font-black text-[10px] uppercase tracking-widest hover:brightness-110 shadow-lg shadow-natural-sage/20"
              >
                Integrate History
              </button>
            </div>
          </div>
        </div>
      )}
      {pendingSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-natural-text/20 backdrop-blur-sm p-4">
          <div className="bg-white p-8 rounded-3xl max-w-sm w-full space-y-6 shadow-2xl border border-natural-border">
            <h3 className="font-black text-natural-heading uppercase tracking-widest text-sm">Confirm Summarization</h3>
            <p className="text-sm text-natural-muted leading-relaxed">Do you want to proceed with summarizing content from <span className="font-bold text-natural-text">{pendingSummary.source}</span>?</p>
            <div className="flex gap-3">
              <button onClick={() => setPendingSummary(null)} className="flex-1 py-3 rounded-xl bg-natural-sub text-natural-text font-black text-xs uppercase tracking-widest hover:bg-natural-earth">Cancel</button>
              <button onClick={handleConfirmSummary} className="flex-1 py-3 rounded-xl bg-natural-sage text-white font-black text-xs uppercase tracking-widest hover:brightness-110">Proceed</button>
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
        <div className="lg:col-span-4 space-y-6">
          <div className="card-natural p-8 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xs uppercase tracking-widest font-black text-natural-muted">Commit to Memory</h3>
              <Book className="text-natural-sage" size={18} />
            </div>
            
            <div className="relative space-y-4">
              {category === "book" ? (
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Book Title"
                      value={bookData.title}
                      onChange={(e) => setBookData(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full text-sm p-4 bg-natural-sub/30 border border-natural-border rounded-xl focus:outline-none focus:border-natural-sage transition-all text-natural-text font-bold"
                    />
                    
                    <AnimatePresence>
                      {(bookData.title.length >= 3 && (rankedSuggestions.length > 0 || isBookSearching || bookSearchError)) && (
                        <motion.div 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute z-20 left-0 right-0 top-full mt-2 bg-white border border-natural-border rounded-2xl shadow-xl overflow-hidden max-h-64 overflow-y-auto"
                        >
                          {rankedSuggestions.map((book, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                setBookData({
                                  title: book.title,
                                  author: book.authors.join(", "),
                                  insight: bookData.insight,
                                  link: ""
                                });
                                setBookSuggestions([]);
                              }}
                              className="w-full p-4 hover:bg-natural-sub/10 transition-colors border-b border-natural-border last:border-0 text-left flex items-center justify-between gap-4 group"
                            >
                              <div className="flex flex-col gap-1 min-w-0">
                                <span className="text-xs font-black text-natural-heading group-hover:text-natural-sage transition-colors line-clamp-1">{book.title}</span>
                                <span className="text-[10px] text-natural-muted uppercase tracking-widest font-bold truncate">
                                  {book.authors.join(", ")}
                                </span>
                              </div>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  <input
                    type="text"
                    placeholder="Author"
                    value={bookData.author}
                    onChange={(e) => setBookData(prev => ({ ...prev, author: e.target.value }))}
                    className="w-full text-[10px] p-3 bg-natural-sub/30 border border-natural-border rounded-xl focus:outline-none focus:border-natural-sage transition-all text-natural-text uppercase tracking-widest font-bold"
                  />
                  
                  <textarea
                    value={bookData.insight}
                    onChange={(e) => setBookData(prev => ({ ...prev, insight: e.target.value }))}
                    placeholder="Capture an insight or quote from this book..."
                    className="w-full text-sm p-4 bg-natural-sub/30 border border-natural-border rounded-xl focus:outline-none focus:border-natural-sage transition-all h-24 text-natural-text italic leading-relaxed"
                  />
                  
                  <div className="relative">
                    <LinkIcon size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-natural-muted" />
                    <input
                      type="url"
                      placeholder="Book URL (optional)"
                      value={bookData.link}
                      onChange={(e) => setBookData(prev => ({ ...prev, link: e.target.value }))}
                      className="w-full text-[9px] pl-9 pr-3 py-2 bg-natural-sub/30 border border-natural-border rounded-xl focus:outline-none focus:border-natural-sage transition-all text-natural-text"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <textarea
                    ref={textareaRef}
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="What should the mentor remember? (e.g., 'I value autonomy over high salary')"
                    className="w-full text-sm p-5 bg-natural-sub/30 border border-natural-border rounded-2xl focus:outline-none focus:border-natural-sage transition-all h-32 text-natural-text"
                  />
                  
                  {category !== "mood" && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="relative">
                        <Bookmark size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-natural-muted" />
                        <input
                          type="text"
                          placeholder="Sub-category"
                          value={subCategory}
                          onChange={(e) => setSubCategory(e.target.value)}
                          className="w-full text-[10px] pl-9 pr-3 py-2 bg-natural-sub/30 border border-natural-border rounded-xl focus:outline-none focus:border-natural-sage transition-all text-natural-text"
                        />
                      </div>
                      <div className="relative">
                        <TagIcon size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-natural-muted" />
                        <input
                          type="text"
                          placeholder="Tags (comma separated)"
                          value={tagsInput}
                          onChange={(e) => setTagsInput(e.target.value)}
                          className="w-full text-[10px] pl-9 pr-3 py-2 bg-natural-sub/30 border border-natural-border rounded-xl focus:outline-none focus:border-natural-sage transition-all text-natural-text"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <Tooltip key={cat.id} content={`Categorize as ${cat.label}`}>
                  <button
                    onClick={() => setCategory(cat.id as any)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] uppercase font-bold tracking-widest transition-all ${
                      category === cat.id ? "bg-natural-sage text-white" : "bg-natural-sub text-natural-muted hover:bg-natural-earth"
                    }`}
                  >
                    {cat.icon} {cat.label}
                  </button>
                </Tooltip>
              ))}
            </div>

            <AnimatePresence>
              {isDuplicate && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-3.5 bg-natural-sub/60 border border-natural-border/50 rounded-2xl text-[11px] text-natural-text/90 leading-relaxed flex items-start gap-2.5 overflow-hidden"
                >
                  <AlertCircle size={14} className="text-natural-sage shrink-0 mt-0.5" />
                  <span>
                    <strong>Knowledge Synced:</strong> This exact memory already exists in your vault. Storing it will update or enrich the existing record rather than duplicating it.
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={handleSave}
              disabled={category === "book" ? !bookData.title.trim() : !newContent.trim()}
              className="w-full py-4 bg-natural-heading text-white rounded-3xl font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-natural-heading/10 hover:bg-natural-text transition-all disabled:opacity-30"
            >
              Store Knowledge
            </button>

            <div className="pt-4 border-t border-natural-border space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-1">
                  <LinkIcon size={12} className="text-natural-muted" />
                  <span className="text-[10px] uppercase tracking-widest font-bold text-natural-muted">Ground from URL</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://example.com/article"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="flex-1 text-[10px] p-3 bg-natural-sub/30 border border-natural-border rounded-xl focus:outline-none focus:border-natural-sage transition-all text-natural-text"
                  />
                  <button
                    onClick={handleUrlGrounding}
                    disabled={isUrlLoading || !url.trim()}
                    className="px-4 bg-natural-sage/10 text-natural-sage rounded-xl hover:bg-natural-sage hover:text-white transition-all disabled:opacity-30"
                  >
                    {isUrlLoading ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  </button>
                </div>
                {urlError && (
                  <div className="flex items-center gap-2 p-2 bg-red-50 text-red-600 rounded-lg text-[9px] font-medium border border-red-100">
                    <AlertCircle size={10} /> {urlError}
                  </div>
                )}
              </div>

              <label className={`flex flex-col items-center justify-center p-6 border-2 border-dashed border-natural-border rounded-2xl cursor-pointer hover:bg-natural-sub/5 transition-all group ${isUrlLoading ? "opacity-50 pointer-events-none" : ""}`}>
                {isUrlLoading ? (
                  <Loader2 size={24} className="text-natural-sage animate-spin mb-2" />
                ) : (
                  <Upload size={24} className="text-natural-muted group-hover:text-natural-sage transition-colors mb-2" />
                )}
                <span className="text-[10px] uppercase tracking-widest font-bold text-natural-muted px-2 text-center">
                  {isUrlLoading ? "Analyzing Knowledge..." : "Ground from Document"}
                </span>
                {!isUrlLoading && <span className="text-[8px] text-natural-muted/60 mt-1">Supports PDF, DOCX, TXT, MD</span>}
                <input 
                  type="file" 
                  className="hidden" 
                  disabled={isUrlLoading}
                  accept=".txt,.md,.pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword" 
                  onChange={handleFileUpload} 
                />
              </label>
            </div>
          </div>

          <div className="p-6 bg-natural-clay/10 rounded-[32px] border border-natural-clay/20">
            <p className="text-[10px] uppercase tracking-widest font-black text-natural-clay mb-2">Privacy Note</p>
            <p className="text-xs text-natural-text leading-relaxed italic">
              Memories are stored locally in your browser. Pathfinder accesses them strictly to contextualize your sessions.
            </p>
          </div>
        </div>

        {/* Memory List */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-2">
            <h3 className="text-xs uppercase tracking-[0.2em] font-black text-natural-muted">Synchronized Knowledge</h3>
            <span className="text-[10px] text-natural-muted italic">{filteredMemories.length} anchors found</span>
          </div>

          <div className="flex flex-col gap-4">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-natural-muted group-focus-within:text-natural-sage transition-colors" size={16} />
              <input
                type="text"
                placeholder="Search memories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-natural-border rounded-2xl focus:outline-none focus:border-natural-sage transition-all text-sm shadow-sm"
              />
            </div>

            <div className="relative group">
              <AnimatePresence>
                {showLeftCat && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute left-0 top-0 bottom-0 w-12 z-10 pointer-events-none rounded-l-lg bg-gradient-to-r from-white via-white/40 to-transparent md:w-16"
                  />
                )}
              </AnimatePresence>
              <div 
                ref={catScrollRef}
                onScroll={checkCatScroll}
                className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth pb-1"
              >
                <button
                  onClick={() => setFilterCategory("all")}
                  className={`px-3 py-1.5 rounded-lg text-[9px] uppercase font-black tracking-[0.1em] transition-all flex items-center gap-1.5 whitespace-nowrap flex-none ${
                    filterCategory === "all" ? "bg-natural-heading text-white" : "bg-natural-sub text-natural-muted hover:bg-natural-earth"
                  }`}
                >
                  <Filter size={10} /> All
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setFilterCategory(cat.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] uppercase font-black tracking-[0.1em] transition-all flex items-center gap-1.5 whitespace-nowrap flex-none ${
                      filterCategory === cat.id ? "bg-natural-sage text-white" : "bg-natural-sub text-natural-muted hover:bg-natural-earth"
                    }`}
                  >
                    {cat.icon} {cat.label}
                  </button>
                ))}
              </div>
              <AnimatePresence>
                {showRightCat && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute right-0 top-0 bottom-0 w-12 z-10 pointer-events-none rounded-r-lg bg-gradient-to-l from-white via-white/40 to-transparent md:w-16"
                  />
                )}
              </AnimatePresence>
            </div>

            {allTags.length > 0 && (
              <div className="pt-2 border-t border-natural-border/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[8px] uppercase tracking-widest font-black text-natural-muted flex items-center gap-1"><TagIcon size={8}/> Tags</span>
                </div>
                <div className="relative">
                  <AnimatePresence>
                    {showLeftTag && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute left-0 top-0 bottom-0 w-12 z-10 pointer-events-none bg-gradient-to-r from-white via-white/40 to-transparent md:w-16"
                      />
                    )}
                  </AnimatePresence>
                  <div 
                    ref={tagScrollRef}
                    onScroll={checkTagScroll}
                    className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth pb-1"
                  >
                    <button
                      onClick={() => setFilterTag(null)}
                      className={`px-2 py-1 rounded-md text-[8px] uppercase font-bold tracking-widest transition-all whitespace-nowrap flex-none ${
                        !filterTag ? "bg-natural-sage/20 text-natural-sage" : "text-natural-muted hover:bg-natural-sub"
                      }`}
                    >
                      Any
                    </button>
                    {allTags.map(tag => (
                      <button
                        key={tag}
                        onClick={() => setFilterTag(filterTag === tag ? null : tag)}
                        className={`px-2 py-1 rounded-md text-[8px] uppercase font-bold tracking-widest transition-all whitespace-nowrap flex-none ${
                          filterTag === tag ? "bg-natural-sage text-white" : "bg-natural-sage/10 text-natural-sage hover:bg-natural-sage/20"
                        }`}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                  <AnimatePresence>
                    {showRightTag && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute right-0 top-0 bottom-0 w-12 z-10 pointer-events-none bg-gradient-to-l from-white via-white/40 to-transparent md:w-16"
                      />
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>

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
                <div key={cat.id} className={`card-natural overflow-hidden ${info.border} shadow-xl ${info.shadow}`}>
                  <button 
                    onClick={() => toggleSection(cat.id)}
                    className={`w-full flex items-center justify-between p-6 ${info.bg} hover:brightness-95 transition-all`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={info.color}>{info.icon}</div>
                      <div className="text-left">
                        <h4 className={`text-xs font-black uppercase tracking-[0.2em] ${info.color}`}>{info.label}</h4>
                        <p className="text-[10px] text-natural-muted uppercase tracking-widest font-bold mt-1">{info.subtitle}</p>
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp size={20} className="text-natural-muted" /> : <ChevronDown size={20} className="text-natural-muted" />}
                  </button>
                  
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-8 bg-white space-y-6">
                          {catMemories.map(memo => (
                            <div key={memo.id} className={`group relative p-4 rounded-xl transition-all ${memo.isForgotten ? "bg-natural-sub/10 opacity-70" : "hover:bg-natural-sub/5"}`}>
                              {memo.imageUrl && (
                                <img src={memo.imageUrl} alt="Memory reflection" className="w-full h-48 object-cover rounded-lg mb-4 shadow-sm" />
                              )}
                              <div className={`absolute left-0 top-2 bottom-2 w-1 ${info.color.replace('text', 'bg')}/20 rounded-full group-hover:${info.color.replace('text', 'bg')}/40 transition-colors`} />
                              <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-2">
                                  <div className="flex flex-col">
                                    <span className="text-[8px] uppercase tracking-widest font-black text-natural-muted">
                                      {cat.label} Anchor
                                      {memo.subCategory && <span className="text-natural-sage ml-1 opacity-70">/ {memo.subCategory}</span>}
                                    </span>
                                    <span className="text-[7px] text-natural-muted/60 font-bold uppercase tracking-widest mt-0.5">
                                      {new Date(memo.createdAt).toLocaleDateString()} • {new Date(memo.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    {memo.tags && memo.tags.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-1.5">
                                        {memo.tags.map((t, idx) => (
                                          <span key={idx} className="text-[7px] px-1.5 py-0.5 bg-natural-sage/10 text-natural-sage rounded font-bold uppercase tracking-widest">
                                            #{t}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                  {memo.isForgotten && (
                                    <span className="flex items-center gap-1 text-[8px] uppercase font-bold text-natural-clay bg-natural-clay/10 px-1.5 py-0.5 rounded">
                                      <Ghost size={8} /> Forgotten
                                    </span>
                                  )}
                                </div>
                  <div className="flex items-center gap-1">
                                  <Tooltip content={memo.isForgotten ? "Pathfinder will no longer use this for context" : "Pathfinder will use this for context"}>
                                    <button 
                                      onClick={() => handleToggleForget(memo.id)}
                                      className={`p-1.5 rounded-lg transition-all ${memo.isForgotten ? "text-natural-clay bg-natural-clay/5" : "text-natural-muted hover:text-natural-sage hover:bg-natural-sage/5"}`}
                                    >
                                      {memo.isForgotten ? <Eye size={12} /> : <Ghost size={12} />}
                                    </button>
                                  </Tooltip>
                                  {["personal", "goal"].includes(memo.category) && (
                                    <Tooltip content="Generate a visual anchor for this memory">
                                      <button 
                                        onClick={() => handleGenerateImage(memo)}
                                        className={`p-1.5 transition-all ${generatingImageUrl === memo.id ? "text-natural-heading" : "text-natural-muted hover:text-natural-sage hover:bg-natural-sage/5 rounded-lg"}`}
                                        disabled={generatingImageUrl === memo.id}
                                      >
                                        {generatingImageUrl === memo.id ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                                      </button>
                                    </Tooltip>
                                  )}
                                  <Tooltip content="Refine this knowledge anchor">
                                    <button 
                                      onClick={() => handleStartEdit(memo)}
                                      className="p-1.5 text-natural-muted hover:text-natural-sage hover:bg-natural-sage/5 rounded-lg transition-all"
                                    >
                                      <Edit2 size={12} />
                                    </button>
                                  </Tooltip>
                                  {confirmDeleteId === memo.id ? (
                                    <button 
                                      onClick={() => {
                                        handleDelete(memo.id);
                                        setConfirmDeleteId(null);
                                      }}
                                      onMouseLeave={() => setConfirmDeleteId(null)}
                                      className="p-1.5 text-white bg-red-500 rounded-lg transition-all"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  ) : (
                                    <Tooltip content="Remove permanently">
                                      <button 
                                        onClick={() => setConfirmDeleteId(memo.id)}
                                        className="p-1.5 text-natural-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    </Tooltip>
                                  )}
                                </div>
                              </div>

                              {editingId === memo.id ? (
                                <div className="space-y-3">
                                  <textarea
                                    value={editingContent}
                                    onChange={(e) => setEditingContent(e.target.value)}
                                    className={`w-full text-sm p-4 bg-white border ${info.border} rounded-xl focus:outline-none focus:border-natural-sage transition-all h-32 text-natural-text resize-none shadow-inner`}
                                    autoFocus
                                  />
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="relative">
                                      <Bookmark size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-natural-muted" />
                                      <input
                                        type="text"
                                        placeholder="Sub-category"
                                        value={editingSubCategory}
                                        onChange={(e) => setEditingSubCategory(e.target.value)}
                                        className="w-full text-[9px] pl-8 pr-2 py-1.5 bg-natural-sub/20 border border-natural-border rounded-lg focus:outline-none focus:border-natural-sage transition-all text-natural-text"
                                      />
                                    </div>
                                    <div className="relative">
                                      <TagIcon size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-natural-muted" />
                                      <input
                                        type="text"
                                        placeholder="Tags"
                                        value={editingTags}
                                        onChange={(e) => setEditingTags(e.target.value)}
                                        className="w-full text-[9px] pl-8 pr-2 py-1.5 bg-natural-sub/20 border border-natural-border rounded-lg focus:outline-none focus:border-natural-sage transition-all text-natural-text"
                                      />
                                    </div>
                                  </div>
                                  <div className="flex justify-end gap-2 text-[9px] uppercase font-bold tracking-widest">
                                    <button onClick={() => setEditingId(null)} className="px-3 py-1.5 bg-natural-sub text-natural-muted rounded-lg hover:bg-natural-earth">Cancel</button>
                                    <button onClick={handleUpdate} className="px-3 py-1.5 bg-natural-heading text-white rounded-lg hover:brightness-110">Save Changes</button>
                                  </div>
                                </div>
                              ) : memo.category === "mood" ? (
                                <div className="flex items-center gap-3 pl-2">
                                  <div className={`p-1.5 rounded-lg ${getMoodById(memo.content).color}`}>
                                    {React.cloneElement(getMoodById(memo.content).icon as React.ReactElement, { size: 14 } as any)}
                                  </div>
                                  <span className="text-sm font-black uppercase tracking-wider text-natural-heading">{getMoodById(memo.content).label}</span>
                                </div>
                              ) : memo.category === "book" ? (
                                (() => {
                                  try {
                                    const parsed = JSON.parse(memo.content);
                                    return (
                                      <div className="flex flex-col gap-3 pl-2">
                                        <div>
                                          <h5 className="text-sm font-black text-natural-heading">{parsed.title}</h5>
                                          {parsed.author && <p className="text-[10px] text-natural-muted uppercase tracking-widest font-bold mt-1">By {parsed.author}</p>}
                                        </div>
                                        {parsed.insight && (
                                          <div className="p-4 bg-natural-sage/5 border-l-2 border-natural-sage/30 italic text-sm text-natural-text leading-relaxed">
                                            "{parsed.insight}"
                                          </div>
                                        )}
                                        {parsed.link && (
                                          <a 
                                            href={parsed.link} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 text-[9px] text-natural-muted hover:text-natural-sage transition-colors uppercase font-bold tracking-widest self-start"
                                          >
                                            <LinkIcon size={10} /> View Source
                                          </a>
                                        )}
                                      </div>
                                    );
                                  } catch (e) {
                                    return <div className="text-sm italic text-natural-text pl-2">{memo.content}</div>;
                                  }
                                })()
                              ) : (memo.subCategory === "Habits" || memo.tags?.includes("habit")) ? (
                                (() => {
                                  const { action, text, frequency } = parseHabitText(memo.content);
                                  
                                  let styles = {
                                    bg: "bg-emerald-500/[0.02] border-emerald-500/10 text-emerald-700",
                                    badge: "bg-emerald-500/10 text-emerald-700",
                                    icon: <Coffee size={14} className="text-emerald-500 shrink-0" />,
                                    label: "Ongoing Routine"
                                  };
                                  
                                  if (action === "building") {
                                    styles = {
                                      bg: "bg-amber-500/[0.02] border-amber-500/10 text-amber-700",
                                      badge: "bg-amber-500/10 text-amber-700",
                                      icon: <Flame size={14} className="text-amber-500 shrink-0" />,
                                      label: "Trying to Build"
                                    };
                                  } else if (action === "breaking") {
                                    styles = {
                                      bg: "bg-rose-500/[0.02] border-rose-500/10 text-rose-700",
                                      badge: "bg-rose-500/10 text-rose-700",
                                      icon: <TrendingUp size={14} className="text-rose-500 shrink-0" />,
                                      label: "Trying to Break"
                                    };
                                  } else if (action === "stopped") {
                                    styles = {
                                      bg: "bg-slate-400/[0.015] border-slate-400/10 text-slate-600",
                                      badge: "bg-slate-100 text-slate-600",
                                      icon: <Ban size={14} className="text-slate-400 shrink-0" />,
                                      label: "Stopped / Quit"
                                    };
                                  }

                                  return (
                                    <div className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 ${styles.bg}`}>
                                      <div className="flex gap-2.5 items-center">
                                        {styles.icon}
                                        <div className="space-y-0.5">
                                          <span className={`text-xs font-bold text-natural-text block ${action === 'stopped' ? 'line-through text-natural-muted' : ''}`}>
                                            {text}
                                          </span>
                                          <div className="flex gap-2 items-center">
                                            <span className={`text-[8px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded ${styles.badge}`}>
                                              {styles.label}
                                            </span>
                                            {frequency && (
                                              <span className="text-[8px] uppercase tracking-wider font-semibold px-1.5 py-0.5 bg-natural-sub text-natural-muted rounded">
                                                {frequency}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })()
                              ) : (
                                <div className={`whitespace-pre-wrap text-sm leading-relaxed pl-2 ${memo.isForgotten ? "text-natural-muted italic line-through decoration-natural-muted/30" : "text-natural-text"}`}>
                               {memo.content}
                                </div>
                              )}
                            </div>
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
