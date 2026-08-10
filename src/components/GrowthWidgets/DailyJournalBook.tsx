import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, ChevronLeft, ChevronRight, Trash2, Edit3, Save, Sparkles, Clock, Calendar } from "lucide-react";
import { memoryService, Memory } from "../../services/memoryService";
import { mentorService } from "../../services/mentorService";
import AutoExtractModal from "../MentorChatModals/AutoExtractModal";

export function DailyJournalBook() {
  const [entries, setEntries] = useState<Memory[]>([]);
  const [newThought, setNewThought] = useState("");
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Entity extraction states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showArchivedNote, setShowArchivedNote] = useState(false);
  const [autoExtracted, setAutoExtracted] = useState<any | null>(null);

  // Editing state for the right page (view mode)
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState("");

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = () => {
    const all = memoryService.getMemories();
    const journalEntries = all
      .filter(m => m.category === "journal")
      .sort((a, b) => b.createdAt - a.createdAt); // newest first
    setEntries(journalEntries);
    if (journalEntries.length > 0) {
      setCurrentPageIdx(0);
    }
  };

  const analyzeText = async (contentText: string) => {
    setIsAnalyzing(true);
    showToast("Reading between the lines... Pathfinder is listening.");
    try {
      const parsedResults = await mentorService.parseJournalEntry(contentText);
      if (parsedResults && (
        (parsedResults.goals && parsedResults.goals.length > 0) ||
        (parsedResults.people && parsedResults.people.length > 0) ||
        (parsedResults.events && parsedResults.events.length > 0) ||
        (parsedResults.habits && parsedResults.habits.length > 0) ||
        (parsedResults.media && parsedResults.media.length > 0) ||
        (parsedResults.backstory && parsedResults.backstory.length > 0)
      )) {
        setAutoExtracted(parsedResults);
      } else {
        showToast("Thought analyzed. Grounded in quiet memory.");
      }
    } catch (err) {
      console.error("Analysis failed:", err);
      showToast("Grounded locally. Server analysis not available.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleInscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const thoughtText = newThought.trim();
    if (!thoughtText) return;

    try {
      const saved = memoryService.saveMemory(
        thoughtText,
        "journal",
        ["quiet-thoughts", "brain-dump"]
      );

      setNewThought("");
      // Show success toast
      showToast("Thought logged. Pathfinder is quietly aware.");
      
      // Reload and point to newest page
      const updated = [saved, ...entries];
      setEntries(updated);
      setCurrentPageIdx(0);
      setIsEditing(false);

      // Deep scan the newly entered thought to look for structured entities to propose 
      await analyzeText(thoughtText);
    } catch (err) {
      console.error("Failed to save quiet thought:", err);
      showToast("Unable to scribe thought at this moment.");
    }
  };

  const handleUpdate = () => {
    if (!editedContent.trim() || !entries[currentPageIdx]) return;
    try {
      const entryId = entries[currentPageIdx].id;
      memoryService.updateMemory(entryId, editedContent.trim());
      
      const updated = entries.map((entry, idx) => 
        idx === currentPageIdx ? { ...entry, content: editedContent.trim() } : entry
      );
      setEntries(updated);
      setIsEditing(false);
      showToast("Thought revised on page.");
    } catch (err) {
      console.error("Failed to update thought:", err);
      showToast("Unable to update thought.");
    }
  };

  const handleDelete = () => {
    if (!entries[currentPageIdx]) return;
    if (!window.confirm("Do you wish to erase this entry from the chronicle?")) return;
    
    try {
      const entryId = entries[currentPageIdx].id;
      memoryService.deleteMemory(entryId);
      
      const updated = entries.filter((_, idx) => idx !== currentPageIdx);
      setEntries(updated);
      setIsEditing(false);
      showToast("Entry deleted.");
      
      // Adjust page index
      if (currentPageIdx >= updated.length && updated.length > 0) {
        setCurrentPageIdx(updated.length - 1);
      } else if (updated.length === 0) {
        setCurrentPageIdx(0);
      }
    } catch (err) {
      console.error("Failed to delete journal entry:", err);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const currentEntry = entries[currentPageIdx];

  // Sync editing text whenever we browse pages
  useEffect(() => {
    if (currentEntry) {
      setEditedContent(currentEntry.content);
      setIsEditing(false);
    }
  }, [currentPageIdx, entries]);

  // Sync showArchivedNote to toast
  useEffect(() => {
    if (showArchivedNote) {
      showToast("Foundational elements secured to Vault!");
      setShowArchivedNote(false);
    }
  }, [showArchivedNote]);

  // Formatter for dates
  const formatDateStr = (timestamp: number) => {
    const d = new Date(timestamp);
    const datePart = d.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const timePart = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `${datePart} at ${timePart}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2.5">
          <BookOpen className="text-natural-sage" size={18} />
          <h3 className="text-xs uppercase tracking-[0.25em] font-black text-natural-muted">
            The Chronicle of Quiet Thoughts
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-[9px] font-black tracking-tighter uppercase text-natural-muted/60 bg-natural-muted/5 px-2.5 py-1 rounded">
          <Sparkles size={10} className="text-natural-sage" /> Quiet Awareness Active
        </div>
      </div>

      {/* Book Container */}
      <div className="relative">
        <div className="grid grid-cols-1 md:grid-cols-12 bg-white/40 rounded-[40px] shadow-sm hover:shadow-md transition-shadow duration-500 overflow-hidden min-h-[460px]">
          
          {/* Left Page: Scribble/Log thought */}
          <div className="md:col-span-6 p-10 md:p-14 border-b md:border-b-0 md:border-r border-natural-border/20 flex flex-col justify-between relative bg-white/20">
            <div className="space-y-6">
              <span className="text-[9px] uppercase tracking-[0.2em] font-black text-natural-muted/50 block">Inscribe Thoughts</span>
              <h4 className="serif text-3xl font-light italic leading-tight text-natural-heading">
                Brain Dump
              </h4>
              <p className="text-xs text-natural-muted leading-relaxed opacity-70">
                Put down worries, fleeting observations, or reflections. This remains secure on your device, quietly grounding Pathfinder each time you speak.
              </p>
            </div>
            
            <form onSubmit={handleInscribe} className="mt-8 flex-1 flex flex-col justify-between gap-6">
              <textarea
                value={newThought}
                onChange={e => setNewThought(e.target.value)}
                placeholder="Write whatever is running in your mind..."
                className="w-full h-32 md:h-full resize-none bg-transparent hover:bg-white/10 focus:bg-white/25 rounded-2xl p-4 border-0 focus:ring-1 focus:ring-natural-sage/20 text-sm leading-relaxed placeholder:font-light placeholder:italic placeholder:text-natural-muted/40 focus:outline-none transition-all duration-300"
              />
              
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-natural-muted/40">
                  {newThought.length} chars
                </span>
                <button
                  type="submit"
                  disabled={!newThought.trim()}
                  className="px-6 py-2.5 bg-natural-heading text-white text-[10px] uppercase tracking-widest rounded-full hover:bg-natural-sage disabled:bg-natural-muted/10 disabled:text-natural-muted/40 transition-all duration-300"
                >
                  Scribe To Book
                </button>
              </div>
            </form>
          </div>

          {/* Right Page: Read past chapters */}
          <div className="md:col-span-6 p-10 md:p-14 flex flex-col justify-between relative bg-white/10">
            
            {entries.length > 0 && currentEntry ? (
              <div className="flex-1 flex flex-col justify-between h-full">
                
                {/* Entry Meta */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-natural-muted/60 text-[9px] font-black tracking-widest uppercase">
                      <Calendar size={11} className="text-natural-clay" />
                      <span>Page {currentPageIdx + 1} of {entries.length}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <button 
                        disabled={isAnalyzing}
                        onClick={() => analyzeText(currentEntry.content)}
                        className={`p-1.5 text-natural-muted hover:text-natural-sage hover:bg-white/60 rounded-md transition-all flex items-center justify-center disabled:opacity-50 ${isAnalyzing ? "text-natural-sage animate-pulse" : ""}`}
                        title="Scan page for wisdom and foundation updates"
                      >
                        <Sparkles size={11} className={isAnalyzing ? "animate-spin" : ""} />
                      </button>

                      {isEditing ? (
                        <button 
                          onClick={handleUpdate}
                          className="p-1 px-2.5 bg-natural-sage/10 text-natural-sage hover:bg-natural-sage hover:text-white rounded-md text-[9px] uppercase tracking-wider font-bold transition-all flex items-center gap-1"
                        >
                          <Save size={10} /> Save
                        </button>
                      ) : (
                        <button 
                          onClick={() => {
                            setIsEditing(true);
                            setEditedContent(currentEntry.content);
                          }}
                          className="p-1.5 text-natural-muted hover:text-natural-sage hover:bg-white/60 rounded-md transition-all"
                          title="Edit page"
                        >
                          <Edit3 size={11} />
                        </button>
                      )}
                      
                      <button 
                        onClick={handleDelete}
                        className="p-1.5 text-natural-muted hover:text-red-500 hover:bg-red-500/5 rounded-md transition-all"
                        title="Tear page out"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="text-[10px] font-mono text-natural-muted">
                    {formatDateStr(currentEntry.createdAt)}
                  </div>
                </div>

                {/* Entry Content (Editable) */}
                <div className="mt-8 flex-1 select-text">
                  {isEditing ? (
                    <textarea
                      value={editedContent}
                      onChange={e => setEditedContent(e.target.value)}
                      className="w-full h-full min-h-[160px] resize-none bg-white/40 hover:bg-white/60 focus:bg-white rounded-2xl p-4 text-xs font-sans text-natural-text leading-relaxed outline-none transition-all border border-natural-border"
                    />
                  ) : (
                    <div 
                      onClick={() => {
                        setIsEditing(true);
                        setEditedContent(currentEntry.content);
                      }}
                      className="text-xs font-light text-natural-text leading-relaxed whitespace-pre-wrap cursor-text hover:bg-white/30 rounded-2xl p-4 -mx-4 transition-colors min-h-[160px] italic selection:bg-natural-sage/20"
                    >
                      {currentEntry.content}
                    </div>
                  )}
                </div>

                {/* Paging navigation footer */}
                <div className="mt-8 pt-6 border-t border-natural-border/15 flex items-center justify-between">
                  <button
                    disabled={currentPageIdx === entries.length - 1}
                    onClick={() => setCurrentPageIdx(prev => prev + 1)}
                    className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-natural-muted hover:text-natural-clay disabled:text-natural-muted/20 disabled:pointer-events-none transition-colors"
                  >
                    <ChevronLeft size={14} /> Back
                  </button>

                  <div className="flex gap-1">
                    {/* Tiny visual book spine lines */}
                    <div className="w-1.5 h-1.5 rounded-full bg-natural-sage/25" />
                    <div className="w-1.5 h-1.5 rounded-full bg-natural-sage/15" />
                    <div className="w-1.5 h-1.5 rounded-full bg-natural-sage/25" />
                  </div>

                  <button
                    disabled={currentPageIdx === 0}
                    onClick={() => setCurrentPageIdx(prev => prev - 1)}
                    className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-natural-muted hover:text-natural-clay disabled:text-natural-muted/20 disabled:pointer-events-none transition-colors"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>

              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-natural-sub/10 rounded-[30px] my-6 select-none opacity-60">
                <BookOpen size={32} className="text-natural-muted/40 mb-4" />
                <h5 className="text-sm font-semibold serif text-natural-heading">The Pages are Blank</h5>
                <p className="text-[10px] text-natural-muted leading-relaxed mt-2 max-w-sm">
                  Write down any thoughts, stream of consciousness, or brain dumps on the left to begin compiling your dated Leaf chronicle.
                </p>
              </div>
            )}

          </div>

        </div>

        {/* Floating Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key="journal-toast"
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 bg-natural-heading/90 backdrop-blur-sm text-white px-5 py-2 rounded-full text-[10px] uppercase tracking-widest font-black shadow-lg"
            >
              <div className="flex items-center gap-2">
                <Clock size={11} className="text-natural-sage" />
                <span>{toastMessage}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pathfinder Wisdom Extraction Overlay */}
        <AnimatePresence>
          {autoExtracted && (
            <AutoExtractModal
              key="journal-auto-extract-modal"
              autoExtracted={autoExtracted}
              setAutoExtracted={setAutoExtracted}
              setShowArchivedNote={setShowArchivedNote}
              startFreshAfterCommit={false}
              startFreshSession={() => {}}
              setStartFreshAfterCommit={() => {}}
            />
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

// Watch archived note and sync to toasts
export function DailyJournalBookWrapper() {
  return <DailyJournalBook />;
}

