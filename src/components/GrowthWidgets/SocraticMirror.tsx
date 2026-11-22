import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Compass, ChevronLeft, ChevronRight, BookOpen, Trash2, HelpCircle } from "lucide-react";
import { memoryService } from "../../services/memoryService";

interface MirrorLetter {
  id: string;
  timestamp: number;
  content: string;
}

export function SocraticMirror() {
  const [mirrors, setMirrors] = useState<MirrorLetter[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load existing mirrors from localStorage
    const stored = localStorage.getItem("pathfinder_socratic_mirrors");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMirrors(parsed.sort((a, b) => b.timestamp - a.timestamp));
          setCurrentIdx(0);
          return;
        }
      } catch (e) {
        console.error("Failed to parse local mirrors:", e);
      }
    }
  }, []);

  const saveMirrorsToLocal = (updatedList: MirrorLetter[]) => {
    localStorage.setItem("pathfinder_socratic_mirrors", JSON.stringify(updatedList));
    setMirrors(updatedList);
  };

  const handleGenerateMirror = async () => {
    setLoading(true);
    setError(null);
    try {
      // Compile the full context of their memories
      const fullContext = memoryService.getFormattedContext();

      const response = await fetch("/api/mirror", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ context: fullContext })
      });

      if (!response.ok) {
        throw new Error("The Socratic channel was unable to crystallize.");
      }

      const data = await response.json();
      const text = data.text;

      const newMirror: MirrorLetter = {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: Date.now(),
        content: text
      };

      const updated = [newMirror, ...mirrors];
      saveMirrorsToLocal(updated);
      setCurrentIdx(0);
    } catch (err: any) {
      console.error(err);
      setError("Pathfinder's signal is currently drifting in silence. Please try again soon.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCurrent = () => {
    if (mirrors.length === 0) return;
    if (!window.confirm("Do you wish to dissolve this contemplative mirror from your records?")) return;

    const currentId = mirrors[currentIdx].id;
    const updated = mirrors.filter(m => m.id !== currentId);
    saveMirrorsToLocal(updated);

    if (currentIdx >= updated.length && updated.length > 0) {
      setCurrentIdx(updated.length - 1);
    } else if (updated.length === 0) {
      setCurrentIdx(0);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString([], {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const currentMirror = mirrors[currentIdx];

  return (
    <div className="lg:col-span-12 card-natural p-10 relative overflow-hidden group bg-white/40 hover:bg-white/60 transition-colors duration-700 min-h-[460px] flex flex-col justify-between">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10 border-b border-natural-border/10 pb-6">
        <div>
          <h3 className="text-2xl serif text-natural-heading italic flex items-center gap-2">
            The Socratic Mirror
          </h3>
          <p className="text-[10px] uppercase tracking-widest font-black text-natural-muted mt-1 opacity-60">
            {mirrors.length > 0 ? "Narrative reflections of your soul and progress" : "Draft a personal letter of growth from your mentor"}
          </p>
        </div>
        
        <div className="flex items-center gap-2.5">
          {mirrors.length > 0 && (
            <button
              onClick={handleDeleteCurrent}
              className="p-2 text-natural-muted/40 hover:text-red-500 rounded-full hover:bg-red-500/5 transition-all"
              title="Dissolve this Mirror"
            >
              <Trash2 size={13} />
            </button>
          )}

          <button
            onClick={handleGenerateMirror}
            disabled={loading}
            className="flex items-center gap-2 bg-natural-heading hover:bg-natural-sage text-white disabled:bg-natural-muted/20 disabled:text-natural-muted/40 font-black text-[10px] uppercase tracking-widest px-5 py-2.5 rounded-full shadow-sm hover:shadow transition-all duration-300"
          >
            {loading ? (
              <>
                <Compass size={13} className="animate-spin" />
                Contemplating...
              </>
            ) : (
              <>
                <Sparkles size={13} />
                {mirrors.length > 0 ? "Contemplate Anew" : "Invoke First Mirror"}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading-mirror"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex flex-col items-center justify-center text-center p-10 max-w-lg mx-auto space-y-4 min-h-[220px]"
            >
              <Compass size={32} className="text-natural-sage animate-spin stroke-[1.25]" />
              <p className="serif text-lg italic text-natural-heading animate-pulse">
                Pathfinder is listening to the silence, looking back over your chronicles, and drafting your reflection...
              </p>
              <p className="text-[10px] uppercase tracking-widest text-natural-muted/50 font-black">
                Retrieving your life matrix & RAG context
              </p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error-mirror"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center text-center p-10 max-w-md mx-auto space-y-4"
            >
              <HelpCircle size={32} className="text-red-400 stroke-[1.25]" />
              <p className="text-sm text-natural-muted italic">
                {error}
              </p>
              <button
                onClick={handleGenerateMirror}
                className="text-[10px] font-black uppercase tracking-widest text-natural-sage border-b border-natural-sage/20 hover:border-natural-sage pb-1 transition-all"
              >
                Retry Contemplation
              </button>
            </motion.div>
          ) : currentMirror ? (
            <motion.div
              key={`mirror-${currentMirror.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.8 }}
              className="max-w-2xl mx-auto space-y-8 select-text text-left my-4 p-4 md:p-6"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-natural-border/5 pb-4">
                <span className="text-[10px] font-mono text-natural-muted/60 tracking-wider">
                  Contemplated on {formatDate(currentMirror.timestamp)}
                </span>
                {mirrors.length > 1 && (
                  <span className="text-[9px] uppercase tracking-[0.2em] font-black text-natural-clay bg-natural-clay/5 px-2.5 py-1 rounded">
                    Letter {mirrors.length - currentIdx} of {mirrors.length}
                  </span>
                )}
              </div>

              <div className="serif text-base text-natural-text leading-relaxed font-light space-y-5 italic selection:bg-natural-sage/20">
                {currentMirror.content.split("\n\n").map((para, i) => {
                  if (para.trim().startsWith("#") || para.trim().startsWith("**") || para.trim().startsWith("-")) {
                    // Let Markdown parse basic lines if they are bullet points or headers
                    return (
                      <p key={i} className="font-sans text-xs not-italic leading-relaxed text-natural-text/80 pl-4 border-l-2 border-natural-sage/10 my-4">
                        {para.replace(/\*\*/g, "")}
                      </p>
                    );
                  }
                  return (
                    <p key={i} className="first-letter:text-3xl first-letter:float-left first-letter:mr-2.5 first-letter:font-serif first-letter:text-natural-heading first-letter:font-light">
                      {para}
                    </p>
                  );
                })}
              </div>

              <div className="pt-6 border-t border-natural-border/5 text-right font-serif text-sm italic text-natural-heading opacity-80">
                Your faithful mirror,<br />
                <span className="font-light text-base tracking-wide">Pathfinder</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="blank-mirror"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center text-center p-12 max-w-sm mx-auto space-y-5 my-6 opacity-80"
            >
              <div className="w-12 h-12 rounded-full bg-natural-sub/10 text-natural-muted flex items-center justify-center">
                <BookOpen size={18} strokeWidth={1.5} />
              </div>
              <div>
                <h4 className="text-sm font-semibold serif text-natural-heading">The Mirror is Silent</h4>
                <p className="text-[10px] text-natural-muted leading-relaxed mt-2">
                  Pathfinder can synthesize all aspects of your personal, professional, and social lives into a personalized Socratic growth letter. Click below to begin.
                </p>
              </div>
              <button
                onClick={handleGenerateMirror}
                className="px-6 py-2.5 bg-natural-heading text-white text-[10px] uppercase tracking-widest rounded-full hover:bg-natural-sage transition-all duration-300"
              >
                Invoke Socratic Mirror
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Footer */}
      {mirrors.length > 1 && !loading && (
        <div className="mt-8 pt-6 border-t border-natural-border/10 flex items-center justify-between">
          <button
            disabled={currentIdx === mirrors.length - 1}
            onClick={() => setCurrentIdx(prev => prev + 1)}
            className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-natural-muted hover:text-natural-clay disabled:text-natural-muted/20 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft size={14} /> Older Mirror
          </button>

          <div className="flex gap-1.5">
            {mirrors.slice(0, 10).map((_, idx) => (
              <button
                key={`mirror-dot-${idx}`}
                onClick={() => setCurrentIdx(idx)}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${idx === currentIdx ? 'bg-natural-sage w-3' : 'bg-natural-muted/10 hover:bg-natural-muted/30'}`}
              />
            ))}
          </div>

          <button
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx(prev => prev - 1)}
            className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-natural-muted hover:text-natural-clay disabled:text-natural-muted/20 disabled:pointer-events-none transition-colors"
          >
            Newer Mirror <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
