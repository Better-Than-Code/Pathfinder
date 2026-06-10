import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Compass, CheckCircle2, Clock, X } from "lucide-react";
import { memoryService } from "../../services/memoryService";

interface MeditationFlowProps {
  reflection: string;
  activeFocusId: string | null;
  onStartChat: (initialPrompt: string | null) => void;
  handleSetFocus: (recurrence: "daily" | "weekly") => void;
}

export default function MeditationFlow({
  reflection,
  activeFocusId,
  onStartChat,
  handleSetFocus
}: MeditationFlowProps) {
  const [meditationInput, setMeditationInput] = useState<string>("");
  const [isMeditating, setIsMeditating] = useState(false);
  const [showFocusMenu, setShowFocusMenu] = useState(false);
  const [isReflectionSubmitted, setIsReflectionSubmitted] = useState(false);

  const handleMeditationSend = () => {
    if (!meditationInput.trim()) return;
    
    // Save to memories as well to track growth over time
    memoryService.saveMemory(`${reflection}\nUser Reflection: ${meditationInput}`, "daily_insight");
    
    onStartChat(`MEDITATION_FLOW|||${reflection}|||${meditationInput}`);
    setMeditationInput("");
    setIsMeditating(false);
    setIsReflectionSubmitted(true);
    setTimeout(() => {
      setIsReflectionSubmitted(false);
    }, 4000);
  };

  return (
    <section className={`bg-natural-sage p-8 rounded-[32px] text-white transition-all duration-500 overflow-hidden ${
      activeFocusId 
        ? "shadow-xl shadow-natural-sage/20 ring-1 ring-white/40 border border-white/20" 
        : "shadow-lg shadow-natural-sage/10 border border-transparent"
    }`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-[10px] font-bold uppercase tracking-widest opacity-80">Daily Insight</h2>
        {activeFocusId && (
          <motion.span 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-white text-[9px] font-bold uppercase tracking-wider border border-white/10"
          >
            <Compass size={10} className="animate-spin-slow" /> Core Focus
          </motion.span>
        )}
      </div>
      <p className="text-xl font-serif italic mb-8 leading-relaxed">
        "{reflection || "Clarity is the reward of patience."}"
      </p>
      
      <AnimatePresence mode="wait">
        {isReflectionSubmitted ? (
          <motion.div
            key="saved-confirmation"
            initial={{ opacity: 0, scale: 0.95, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -5 }}
            className="bg-white/15 border border-white/25 rounded-2xl p-4 flex items-center justify-center gap-2"
          >
            <CheckCircle2 size={14} className="text-emerald-300 shrink-0" />
            <p className="text-[10px] font-black uppercase tracking-[0.15em] text-white">Insight Anchored in Vault</p>
          </motion.div>
        ) : !isMeditating ? (
          <div className="flex flex-wrap gap-2 items-center">
            <motion.button 
              key="meditate-btn"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onClick={() => setIsMeditating(true)}
              className="bg-white text-natural-sage px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm hover:scale-105 transition-transform"
            >
              Meditate on This
            </motion.button>
            <div className="relative">
              <motion.button 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onClick={() => setShowFocusMenu(!showFocusMenu)}
                className="bg-white/20 text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm hover:scale-105 transition-transform flex items-center gap-2"
              >
                <Clock size={14} /> Focus
              </motion.button>
              <AnimatePresence>
                {showFocusMenu && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 10 }}
                    className="absolute bottom-full left-0 mb-3 z-50 w-40 bg-white rounded-2xl shadow-2xl overflow-hidden py-1 border border-natural-border"
                  >
                    <button 
                      onClick={() => { handleSetFocus("daily"); setShowFocusMenu(false); }}
                      className="w-full text-left px-4 py-3 text-[10px] font-black uppercase text-natural-muted hover:bg-natural-sage hover:text-white transition-colors"
                    >
                      Daily Recurring
                    </button>
                    <button 
                      onClick={() => { handleSetFocus("weekly"); setShowFocusMenu(false); }}
                      className="w-full text-left px-4 py-3 text-[10px] font-black uppercase text-natural-muted hover:bg-natural-sage hover:text-white transition-colors"
                    >
                      Weekly Recurring
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <motion.div 
            key="meditation-input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="space-y-4"
          >
            <textarea
              value={meditationInput}
              onChange={(e) => setMeditationInput(e.target.value)}
              placeholder="What resonance does this bring up for you?"
              autoFocus
              className="w-full bg-white/20 border border-white/30 rounded-2xl p-4 text-white placeholder:text-white/60 focus:outline-none focus:border-white/50 text-sm resize-none h-24"
            />
            <div className="flex gap-2">
              <button 
                onClick={handleMeditationSend}
                disabled={!meditationInput.trim()}
                className="flex-1 bg-white text-natural-sage py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-sm hover:bg-natural-bg transition-colors disabled:opacity-50"
              >
                Anchor Reflection
              </button>
              <button 
                onClick={() => {
                  setIsMeditating(false);
                  setMeditationInput("");
                }}
                className="px-4 py-3 bg-natural-heading/20 text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-natural-heading/40 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
