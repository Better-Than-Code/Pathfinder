import React, { useState, useMemo, useRef, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Book, Tag as TagIcon, Bookmark, AlertCircle, Plus, Loader2, Upload, FileText, Shield, Brain, History, Sparkles, MessageSquare, Quote, Link as LinkIcon, Heart, Trash2 } from "lucide-react";
import { Tooltip } from "../Tooltip";
import { memoryService, Memory } from "../../services/memoryService";
import { mentorService } from "../../services/mentorService";
import { useMemorySearch } from "../../hooks/useMemorySearch";
import { AckContext } from "../../App";
import { parseBulletList } from "../../utils/memoryParsing";

import { KNOWLEDGE_CATEGORIES } from "../../constants";

interface MemoryEditorModalProps {
  setMemories: React.Dispatch<React.SetStateAction<Memory[]>>;
}

const categories = KNOWLEDGE_CATEGORIES;

const getPlaceholdersByCategory = (cat: string) => {
  switch (cat) {
    case "personal":
      return {
        paragraphPlaceholder: "What personal history, childhood roots, or profile details should the mentor remember? (e.g., 'Born in Portland, fascinated by engineering since building a crystal radio at age 10.')",
        titlePlaceholder: "Concept / Keyword (e.g., Portland Roots)",
        detailPlaceholder: "Detailed background, childhood memories, family lineage, or core biographical facts..."
      };
    case "value":
      return {
        paragraphPlaceholder: "What core values or guiding principles shape your decisions? (e.g., 'I value intellectual autonomy over high salary' or 'Radical truth over comfortable lies.')",
        titlePlaceholder: "Guiding Principle Name (e.g., Intellectual Autonomy)",
        detailPlaceholder: "Detailed philosophical explanation of how this value guides your daily decisions..."
      };
    case "goal":
      return {
        paragraphPlaceholder: "What are your high-level strategic aspirations or goals? (e.g., 'Publish a collection of essays by Winter 2026' or 'Run a sub-4 hour marathon.')",
        titlePlaceholder: "Aspiration / Milestone (e.g., Essay Publication)",
        detailPlaceholder: "Detailed milestone description, steps to achievement, or definition of success..."
      };
    case "wisdom":
      return {
        paragraphPlaceholder: "Enter a philosophical quote or extracted piece of universal wisdom. (e.g., 'The obstacle in the path becomes the path.' - Marcus Aurelius)",
        titlePlaceholder: "Author / Quote Source (e.g., Marcus Aurelius)",
        detailPlaceholder: "The exact quote or wisdom principle, with brief context or application rules..."
      };
    case "lesson":
      return {
        paragraphPlaceholder: "What hard-won lesson or insight did you gain from experience? (e.g., 'Relying solely on passion leads to burnout; sustainable systems are better.')",
        titlePlaceholder: "Key Lesson Learned (e.g., Systems Over Passion)",
        detailPlaceholder: "Detailed takeaway, what went wrong, and concrete rules to prevent repeating the mistake..."
      };
    case "book":
      return {
        paragraphPlaceholder: "Add a book insight, core summary, or key thesis. (e.g., 'Man's Search for Meaning: He who has a why to live can bear almost any how.')",
        titlePlaceholder: "Book Core Concept (e.g., Logotherapy Thesis)",
        detailPlaceholder: "Detailed summary of a key chapter, psychological premise, or specific author lesson..."
      };
    case "site":
      return {
        paragraphPlaceholder: "Provide a digital reference, useful bookmark, or web knowledge link. (e.g., 'Standard Stanford Encyclopedia entry on Stoicism')",
        titlePlaceholder: "Digital Resource Title (e.g., SEP Stoicism Entry)",
        detailPlaceholder: "Key highlights of this online resource, URL note, or why this link is highly trusted..."
      };
    case "journal":
      return {
        paragraphPlaceholder: "Write a journal reflection, emotional entry, or raw daily thought. (e.g., 'Felt peaceful after the morning breathing flow. Noticed a sense of calm resilience.')",
        titlePlaceholder: "Daily Reflection Theme (e.g., Resilience Check)",
        detailPlaceholder: "Full text of your daily journal reflection, mood context, or sensory notes..."
      };
    case "session":
      return {
        paragraphPlaceholder: "Enter dialogue insights or notes from a mentoring/Pathfinder session. (e.g., 'Identified a cognitive loop where planning serves as a form of procrastination.')",
        titlePlaceholder: "Session Key Insight (e.g., Planning Loop)",
        detailPlaceholder: "Detailed transcription snippet, Socratic breakdown, or breakthrough discovery from the conversation..."
      };
    case "constraint":
      return {
        paragraphPlaceholder: "What are your fixed real-world boundaries, limitations, or constraints? (e.g., 'Deep-focus window is strictly capped at 3 hours per day' or 'No meetings before 11 AM.')",
        titlePlaceholder: "Boundary / Constraint (e.g., Morning Focus Window)",
        detailPlaceholder: "Detailed rule, energy threshold, physiological limitation, or physical time constraint..."
      };
    case "daily_insight":
      return {
        paragraphPlaceholder: "Enter an emergent daily discovery or focus room insight. (e.g., 'Caffeine past 2 PM correlates directly with rapid evening breathing cycles.')",
        titlePlaceholder: "Emergent Correlation (e.g., Caffeine Past 2 PM)",
        detailPlaceholder: "Observation description, supporting metrics, or action items based on this new insight..."
      };
    case "mood":
      return {
        paragraphPlaceholder: "Reflect on a mood pattern or emotional baseline. (e.g., 'Evening exhaustion regularly peaks on Wednesdays due to back-to-back reviews.')",
        titlePlaceholder: "Mood Pattern / Trigger (e.g., Mid-week Drainage)",
        detailPlaceholder: "Detailed notes on environmental triggers, physical feelings, and recommended recovery strategies..."
      };
    default:
      return {
        paragraphPlaceholder: "What should the mentor remember? (e.g., 'I value autonomy over high salary')",
        titlePlaceholder: "Concept / Keyword (e.g., Autonomy)",
        detailPlaceholder: "Detailed principle, goal nuance, or lesson takeaway..."
      };
  }
};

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
  
  const [isStructuredMode, setIsStructuredMode] = useState(false);
  const [structuredItems, setStructuredItems] = useState<{ id: string; title: string; detail: string; tags: string }[]>([
    { id: Math.random().toString(36).substring(2, 11), title: "", detail: "", tags: "" }
  ]);

  const triggerAck = useContext(AckContext);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { bookSuggestions, setBookSuggestions, isBookSearching, bookSearchError, rankedSuggestions } = useMemorySearch(newContent, category);

  const handleAutoStructure = () => {
    if (!newContent.trim()) return;
    const parsed = parseBulletList(newContent);
    if (parsed.length > 0) {
      const editorItems = parsed.map(b => ({
        id: Math.random().toString(36).substring(2, 11),
        title: b.title,
        detail: b.detail,
        tags: b.tags.join(", ")
      }));
      setStructuredItems(editorItems);
      setIsStructuredMode(true);
    } else {
      const lines = newContent.split("\n").map(l => l.trim()).filter(Boolean);
      const editorItems = lines.map(line => {
        let title = "";
        let detail = line;
        const colonIdx = line.indexOf(":");
        if (colonIdx !== -1 && colonIdx < 40) {
          title = line.substring(0, colonIdx).trim();
          detail = line.substring(colonIdx + 1).trim();
        }
        return {
          id: Math.random().toString(36).substring(2, 11),
          title,
          detail,
          tags: ""
        };
      });
      setStructuredItems(editorItems);
      setIsStructuredMode(true);
    }
  };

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
      memoryService.saveMemory(contentToSave, category, tags, subCategory);
      setMemories(memoryService.getMemories());
    } else if (isStructuredMode) {
      const validItems = structuredItems.filter(item => item.detail.trim() !== "");
      if (validItems.length === 0) return;
      
      for (const item of validItems) {
        const itemTags = item.tags.split(",").map(t => t.trim()).filter(Boolean);
        const combinedTags = Array.from(new Set([...tags, ...itemTags]));
        const titlePart = item.title.trim() ? `${item.title.trim()}: ` : "";
        const itemContent = `${titlePart}${item.detail.trim()}`;
        
        memoryService.saveMemory(itemContent, category, combinedTags, subCategory);
      }
      setMemories(memoryService.getMemories());
    } else {
      if (!newContent.trim()) return;
      memoryService.saveMemory(contentToSave, category, tags, subCategory);
      setMemories(memoryService.getMemories());
    }
    
    setNewContent("");
    setTagsInput("");
    setSubCategory("");
    setBookData({ title: "", author: "", insight: "", link: "" });
    setIsStructuredMode(false);
    setStructuredItems([{ id: Math.random().toString(36).substring(2, 11), title: "", detail: "", tags: "" }]);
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
              {isStructuredMode ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-[10px] text-natural-muted font-bold uppercase tracking-wider px-1">
                    <span>Structured Entry Rows ({structuredItems.length})</span>
                    <button 
                      onClick={() => {
                        const serialized = structuredItems
                          .filter(item => item.detail.trim() !== "")
                          .map(item => {
                            const titlePart = item.title.trim() ? `${item.title.trim()}: ` : "";
                            const tagsPart = item.tags.trim() ? ` [tags: ${item.tags.trim()}]` : "";
                            return `• ${titlePart}${item.detail.trim()}${tagsPart}`;
                          })
                          .join("\n");
                        if (serialized) setNewContent(serialized);
                        setIsStructuredMode(false);
                      }}
                      className="text-natural-sage hover:underline"
                    >
                      Switch to Paragraph Input
                    </button>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {structuredItems.map((item, idx) => {
                      const placeholders = getPlaceholdersByCategory(category);
                      return (
                        <div key={item.id} className="relative p-3.5 bg-natural-sub/20 border border-natural-border/35 rounded-xl space-y-2.5">
                          <div className="grid grid-cols-12 gap-2 items-center">
                            <div className="col-span-11 relative">
                              <input
                                type="text"
                                placeholder={placeholders.titlePlaceholder}
                                value={item.title}
                                onChange={(e) => {
                                  const updated = [...structuredItems];
                                  updated[idx].title = e.target.value;
                                  setStructuredItems(updated);
                                }}
                                className="w-full text-xs font-black p-2.5 bg-white border border-natural-border/50 rounded-lg focus:outline-none focus:border-natural-sage text-natural-heading"
                              />
                            </div>
                            <div className="col-span-1 flex justify-center">
                              {structuredItems.length > 1 && (
                                <button
                                  onClick={() => {
                                    setStructuredItems(structuredItems.filter(x => x.id !== item.id));
                                  }}
                                  className="p-1 text-natural-clay/50 hover:text-natural-clay hover:bg-natural-clay/5 rounded-md transition-colors"
                                  title="Delete Row"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                          </div>

                          <textarea
                            placeholder={placeholders.detailPlaceholder}
                            value={item.detail}
                            onChange={(e) => {
                              const updated = [...structuredItems];
                              updated[idx].detail = e.target.value;
                              setStructuredItems(updated);
                            }}
                            className="w-full text-xs p-2.5 bg-white border border-natural-border/50 rounded-lg focus:outline-none focus:border-natural-sage text-natural-text h-16 resize-none"
                          />

                          <div className="relative">
                            <TagIcon size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-natural-muted" />
                            <input
                              type="text"
                              placeholder="Item tags (comma separated, optional)"
                              value={item.tags}
                              onChange={(e) => {
                                const updated = [...structuredItems];
                                updated[idx].tags = e.target.value;
                                setStructuredItems(updated);
                              }}
                              className="w-full text-[9px] pl-7 pr-2 py-1 bg-white border border-natural-border/50 rounded-md focus:outline-none focus:border-natural-sage text-natural-text"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => {
                      setStructuredItems([...structuredItems, { id: Math.random().toString(36).substring(2, 11), title: "", detail: "", tags: "" }]);
                    }}
                    className="w-full py-2.5 border border-dashed border-natural-border hover:border-natural-sage/50 text-natural-muted hover:text-natural-sage bg-natural-sub/10 hover:bg-natural-sage/5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus size={12} /> Add Another Entry
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <textarea
                    ref={textareaRef}
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder={getPlaceholdersByCategory(category).paragraphPlaceholder}
                    className="w-full text-sm p-5 bg-natural-sub/30 border border-natural-border rounded-2xl focus:outline-none focus:border-natural-sage transition-all h-32 text-natural-text"
                  />
                  
                  <div className="flex flex-wrap gap-2 justify-between items-center px-1 text-[10px] font-bold text-natural-muted uppercase tracking-wider">
                    <button
                      onClick={() => {
                        setIsStructuredMode(true);
                        setStructuredItems([{ id: Math.random().toString(36).substring(2, 11), title: "", detail: "", tags: "" }]);
                      }}
                      className="text-natural-sage hover:underline"
                    >
                      Create as Multi-Item List
                    </button>
                    {newContent.trim() && (
                      <button
                        onClick={handleAutoStructure}
                        className="text-natural-clay hover:underline flex items-center gap-1 animate-pulse"
                      >
                        <Sparkles size={10} /> Auto-Structure This Text
                      </button>
                    )}
                  </div>
                </div>
              )}
                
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
