import React, { useState, useEffect } from "react";
import { Compass, Clock, ChevronLeft, ChevronRight, Edit2, Check, X, Sparkles, BookOpen } from "lucide-react";
import { FocusItem } from "../../services/focusService";

interface ActiveJournalProps {
  activeFocus: FocusItem | null;
  allFocuses: FocusItem[];
}

export function ActiveJournal({ activeFocus, allFocuses = [] }: ActiveJournalProps) {
  const [customFocus, setCustomFocus] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [useCustom, setUseCustom] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Load from localStorage on mount
  useEffect(() => {
    const savedCustom = localStorage.getItem("pathfinder_custom_journal_focus");
    const savedPinnedId = localStorage.getItem("pathfinder_pinned_focus_id");
    const mode = localStorage.getItem("pathfinder_journal_focus_mode");

    if (savedCustom) {
      setCustomFocus(savedCustom);
    }
    
    if (mode === "custom") {
      setUseCustom(true);
    } else {
      setUseCustom(false);
    }

    if (allFocuses.length > 0) {
      if (savedPinnedId) {
        const foundIdx = allFocuses.findIndex(f => f.id === savedPinnedId);
        if (foundIdx !== -1) {
          setCurrentIndex(foundIdx);
        } else {
          setCurrentIndex(0);
        }
      } else {
        setCurrentIndex(0);
      }
    }
  }, [allFocuses]);

  const handleSaveCustom = () => {
    if (customFocus.trim()) {
      localStorage.setItem("pathfinder_custom_journal_focus", customFocus.trim());
      localStorage.setItem("pathfinder_journal_focus_mode", "custom");
      setUseCustom(true);
      setIsEditing(false);
    } else {
      handleClearCustom();
    }
  };

  const handleClearCustom = () => {
    setCustomFocus("");
    localStorage.removeItem("pathfinder_custom_journal_focus");
    localStorage.setItem("pathfinder_journal_focus_mode", "habit");
    setUseCustom(false);
    setIsEditing(false);
  };

  const handleNextFocus = () => {
    if (allFocuses.length === 0) return;
    const nextIdx = (currentIndex + 1) % allFocuses.length;
    setCurrentIndex(nextIdx);
    localStorage.setItem("pathfinder_pinned_focus_id", allFocuses[nextIdx].id);
    localStorage.setItem("pathfinder_journal_focus_mode", "habit");
    setUseCustom(false);
  };

  const handlePrevFocus = () => {
    if (allFocuses.length === 0) return;
    const prevIdx = (currentIndex - 1 + allFocuses.length) % allFocuses.length;
    setCurrentIndex(prevIdx);
    localStorage.setItem("pathfinder_pinned_focus_id", allFocuses[prevIdx].id);
    localStorage.setItem("pathfinder_journal_focus_mode", "habit");
    setUseCustom(false);
  };

  const currentHabitFocus = allFocuses[currentIndex] || activeFocus;

  return (
    <div className="lg:col-span-5 space-y-6">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xs uppercase tracking-[0.2em] font-black text-natural-muted">The Active Journal</h3>
        <div className="flex gap-2">
          {useCustom ? (
            <button
              onClick={() => {
                localStorage.setItem("pathfinder_journal_focus_mode", "habit");
                setUseCustom(false);
              }}
              className="text-[9px] font-black uppercase tracking-widest text-natural-clay/60 hover:text-natural-clay transition-colors"
            >
              Use Habits
            </button>
          ) : (
            customFocus && (
              <button
                onClick={() => {
                  localStorage.setItem("pathfinder_journal_focus_mode", "custom");
                  setUseCustom(true);
                }}
                className="text-[9px] font-black uppercase tracking-widest text-natural-sage/60 hover:text-natural-sage transition-colors"
              >
                Use Custom
              </button>
            )
          )}
          <button
            onClick={() => setIsEditing(true)}
            className="text-[9px] font-black uppercase tracking-widest text-natural-muted hover:text-natural-clay transition-colors flex items-center gap-1"
          >
            <Edit2 size={10} /> Custom Focus
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className="card-natural p-10 bg-natural-clay/5 transition-all duration-500 space-y-6">
          <span className="inline-block px-3 py-1 bg-natural-clay/10 text-natural-clay rounded-lg text-[10px] uppercase tracking-widest font-black">
            Define Socratic Intention
          </span>
          <div className="space-y-4">
            <p className="text-xs text-natural-muted leading-relaxed italic">
              Set a high-level, deeply reflective focal point for your journaling sessions (e.g. "Identify operational bottlenecks or psychological resistance in scaling").
            </p>
            <textarea
              value={customFocus}
              onChange={(e) => setCustomFocus(e.target.value)}
              placeholder="e.g. Identify operational bottlenecks or psychological resistance..."
              className="w-full bg-white/60 border border-natural-border/20 rounded-2xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-natural-clay/30 font-serif italic text-natural-heading"
              rows={3}
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={handleClearCustom}
                className="px-4 py-2 text-[10px] uppercase tracking-widest font-black text-natural-muted hover:text-natural-heading transition-colors"
              >
                Clear
              </button>
              <button
                onClick={handleSaveCustom}
                className="px-4 py-2 bg-natural-clay text-white rounded-xl text-[10px] uppercase tracking-widest font-black hover:bg-natural-clay-dark transition-colors"
              >
                Save & Pin
              </button>
            </div>
          </div>
        </div>
      ) : useCustom && customFocus ? (
        <div className="card-natural p-10 bg-natural-clay/5 h-full group hover:bg-natural-clay/10 transition-colors duration-500">
          <div className="flex justify-between items-start mb-6">
            <span className="inline-block px-3 py-1 bg-natural-sage/10 text-natural-sage rounded-lg text-[10px] uppercase tracking-widest font-black">
              Pinned Intention
            </span>
            <span className="flex items-center gap-1 text-[9px] font-black tracking-widest uppercase text-natural-sage">
              <Sparkles size={11} className="text-natural-sage" /> Deep Work
            </span>
          </div>
          <h3 className="text-2xl md:text-3xl serif mb-4 italic leading-tight text-natural-heading">
            {customFocus}
          </h3>
          <p className="text-natural-muted mb-8 text-sm leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity duration-300">
            This custom intention is currently acting as your active journal prompt. Use the chat page to reflect SOCRATICALLY on this focal point.
          </p>
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest font-black text-natural-clay bg-white/50 backdrop-blur-sm px-4 py-3 rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity self-start inline-flex">
            <BookOpen size={14} /> Active Focus
          </div>
        </div>
      ) : currentHabitFocus ? (
        <div className="card-natural p-10 bg-natural-clay/5 h-full group hover:bg-natural-clay/10 transition-colors duration-500 relative">
          <div className="flex justify-between items-start mb-6">
            <span className="inline-block px-3 py-1 bg-natural-clay/10 text-natural-clay rounded-lg text-[10px] uppercase tracking-widest font-black">
              {currentHabitFocus.recurrence} Focus
            </span>
            
            {allFocuses.length > 1 && (
              <div className="flex items-center gap-1 bg-white/40 backdrop-blur-sm px-2 py-1 rounded-lg">
                <button 
                  onClick={handlePrevFocus}
                  className="p-1 text-natural-muted/60 hover:text-natural-heading transition-colors"
                  title="Previous focus"
                >
                  <ChevronLeft size={12} />
                </button>
                <span className="text-[9px] font-bold text-natural-muted/80">
                  {currentIndex + 1}/{allFocuses.length}
                </span>
                <button 
                  onClick={handleNextFocus}
                  className="p-1 text-natural-muted/60 hover:text-natural-heading transition-colors"
                  title="Next focus"
                >
                  <ChevronRight size={12} />
                </button>
              </div>
            )}
          </div>
          
          <h3 className="text-2xl md:text-3xl serif mb-4 italic leading-tight text-natural-heading">{currentHabitFocus.content}</h3>
          <p className="text-natural-muted mb-8 text-sm leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity duration-300">
            {currentHabitFocus.recurrence === "daily" 
              ? "This is your anchor for today. Check in with yourself throughout the day to ensure your actions align with this intention."
              : "This is your strategic focus for the week. Let it guide your larger decisions and help you filter out non-essential noise."}
          </p>
          
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest font-black text-natural-clay bg-white/50 backdrop-blur-sm px-4 py-3 rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity self-start inline-flex">
            <Clock size={14} /> Established {new Date(currentHabitFocus.createdAt).toLocaleDateString()}
          </div>
        </div>
      ) : (
        <div className="card-natural p-10 bg-natural-sub/10 flex flex-col items-center justify-center text-center h-full group transition-colors hover:bg-white/40">
          <Compass size={40} className="text-natural-muted/20 mb-6 drop-shadow-sm group-hover:text-natural-muted/40 transition-colors" />
          <p className="text-natural-muted italic text-sm mb-2 opacity-50 group-hover:opacity-100 transition-opacity">No active focus set.</p>
          <p className="text-[10px] uppercase tracking-widest font-black text-natural-muted/40 group-hover:text-natural-muted/60 transition-colors">Define a recurring focus on the Home tab or set a custom intention above.</p>
        </div>
      )}
    </div>
  );
}
