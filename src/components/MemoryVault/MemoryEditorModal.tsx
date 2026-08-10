import React, { useState, useMemo, useRef, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Book, Tag as TagIcon, Bookmark, AlertCircle, Plus, Loader2, Upload, FileText, Shield, Brain, History, Sparkles, MessageSquare, Quote, Link as LinkIcon, Heart } from "lucide-react";
import { Tooltip } from "../Tooltip";
import { memoryService, Memory } from "../../services/memoryService";
import { mentorService } from "../../services/mentorService";
import { useMemorySearch } from "../../hooks/useMemorySearch";
import { AckContext } from "../../App";

interface MemoryEditorModalProps {
  setMemories: React.Dispatch<React.SetStateAction<Memory[]>>;
}

const categories = [
  { id: "personal", label: "Identity", icon: <Shield size={14}/>, color: "clay" },
  { id: "value", label: "Values", icon: <Brain size={14}/>, color: "sage" }, // assuming Brain since BrainCircle was local
  { id: "lesson", label: "Lessons", icon: <History size={14}/>, color: "clay" },
  { id: "goal", label: "Aspirations", icon: <Sparkles size={14}/>, color: "heading" },
  { id: "constraint", label: "Constraints", icon: <FileText size={14}/>, color: "muted" },
  { id: "session", label: "Sessions", icon: <MessageSquare size={14}/>, color: "clay" },
  { id: "book", label: "Books", icon: <Book size={14}/>, color: "sage" },
  { id: "wisdom", label: "Wisdom", icon: <Quote size={14}/>, color: "clay" },
  { id: "site", label: "Sites", icon: <LinkIcon size={14}/>, color: "muted" },
  { id: "mood", label: "Moods", icon: <Heart size={14}/>, color: "sage" },
];

export default function MemoryEditorModal({ setMemories }: MemoryEditorModalProps) {
  const [newContent, setNewContent] = useState("");
  const [category, setCategory] = useState<Memory["category"]>("personal");
  const [subCategory, setSubCategory] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [bookData, setBookData] = useState({ title: "", author: "", insight: "", link: "" });
  const [url, setUrl] = useState("");
  const [isUrlLoading, setIsUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [pendingSummary, setPendingSummary] = useState<{ source: string, content: string } | null>(null);
  const [pendingResume, setPendingResume] = useState<{ source: string, content: string } | null>(null);
  
  const triggerAck = useContext(AckContext);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { bookSuggestions, setBookSuggestions, isBookSearching, bookSearchError, rankedSuggestions } = useMemorySearch(newContent, category);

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
    triggerAck('vault', 'celebratory');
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
      e.target.value = "";
    }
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

  return (
    <div className="lg:col-span-4 space-y-6">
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
                          key={`book-sug-${idx}-${book.title}`}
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
  );
}
