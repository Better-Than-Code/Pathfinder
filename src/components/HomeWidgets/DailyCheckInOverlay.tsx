import React, { useState, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, AlignLeft } from "lucide-react";
import { AckContext } from "../../App";

interface DailyCheckInOverlayProps {
  onComplete: (skipped: boolean) => void;
}

export default function DailyCheckInOverlay({ onComplete }: DailyCheckInOverlayProps) {
  const [focus, setFocus] = useState("");
  const [isVisible, setIsVisible] = useState(true);
  const triggerAck = useContext(AckContext);

  // Focus logged acknowledgment logic
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!focus.trim()) return;
    
    // Process input (store to memory/vault optionally)
    setIsVisible(false);
    
    // Pass elegant acknowledgement tone
    triggerAck('focus', 'celebratory');
    
    setTimeout(() => {
      onComplete(false);
    }, 600);
  };

  const handleSkip = () => {
    // Record skip
    setIsVisible(false);
    setTimeout(() => {
      onComplete(true);
    }, 600);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div 
          key="daily-overlay-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-natural-bg/95 backdrop-blur-md"
        >
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-full max-w-lg"
          >
            <div className="text-center mb-12">
              <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-natural-muted">Daily Mapping</span>
              <h1 className="serif text-4xl text-natural-heading mt-4 font-light tracking-wide">
                Where should we focus today?
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col items-center w-full relative">
              <input 
                type="text"
                autoFocus
                value={focus}
                onChange={e => setFocus(e.target.value)}
                placeholder="Write your primary intent..."
                className="w-full bg-transparent border-b border-natural-border/60 text-center text-xl pb-4 focus:outline-none focus:border-natural-sage transition-colors text-natural-text placeholder:text-natural-muted/50 placeholder:font-light"
              />
              
              <AnimatePresence>
                {focus.length > 0 && (
                  <motion.button
                    key="overlay-submit-btn"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    type="submit"
                    className="mt-12 px-8 py-3 bg-natural-heading text-white text-xs uppercase tracking-widest rounded-full hover:bg-natural-sage transition-colors"
                  >
                    Set Intention
                  </motion.button>
                )}
              </AnimatePresence>
            </form>

            <div className="mt-20 flex justify-center text-center">
               <button 
                  type="button" 
                  onClick={handleSkip}
                  className="text-[10px] uppercase tracking-widest text-natural-muted/60 hover:text-natural-muted transition-colors"
               >
                  Skip to Dashboard
               </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
