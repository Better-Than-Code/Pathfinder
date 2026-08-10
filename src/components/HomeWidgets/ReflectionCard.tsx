import React from "react";
import { Send, Check, Quote } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ReflectionCardProps {
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  reflectionInput: string;
  setReflectionInput: (val: string) => void;
  handleReflectionSend: () => void;
  isOpenReflectionSubmitted: boolean;
}

export default function ReflectionCard({
  textareaRef,
  reflectionInput,
  setReflectionInput,
  handleReflectionSend,
  isOpenReflectionSubmitted
}: ReflectionCardProps) {
  return (
    <div className="card-natural p-5 sm:p-8 md:p-10 flex flex-col gap-4 sm:gap-6 group">
      <div className="flex justify-between items-start text-natural-muted">
        <div>
          <h2 className="text-[10px] uppercase tracking-widest font-bold mb-1.5 sm:mb-2">Open Reflection</h2>
          <div className="flex items-center gap-3">
            <h3 className="text-2xl sm:text-3xl serif text-natural-heading">What's on your mind?</h3>
            <AnimatePresence>
              {isOpenReflectionSubmitted && (
                <motion.span
                  key="submitted-tag"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="inline-flex items-center gap-1 text-[9px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/30 px-3 py-1 rounded-full shrink-0"
                >
                  <Check size={10} className="stroke-[3px]" /> Shared
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
        <div className="flex gap-2">
          <span className="bg-natural-sub p-2.5 sm:p-3 rounded-2xl text-natural-muted">
            <Quote size={16} className="sm:w-5 sm:h-5" />
          </span>
        </div>
      </div>
      <p className="text-sm sm:text-base md:text-lg text-natural-muted leading-relaxed max-w-2xl">
        Share a choice you're facing today. Whether it's a career shift or a small habit, we'll navigate the crossroads together.
      </p>
      <div className="flex gap-3 sm:gap-4 items-end pt-2">
        <textarea 
          ref={textareaRef}
          value={reflectionInput}
          onChange={(e) => setReflectionInput(e.target.value)}
          placeholder="Type your reflection here..."
          className="flex-1 bg-natural-sub hover:bg-natural-earth px-4 sm:px-6 py-3.5 sm:py-4 rounded-2xl sm:rounded-3xl text-sm text-natural-text transition-colors border border-transparent hover:border-natural-border focus:outline-none focus:border-natural-sage/50 resize-none overflow-y-auto"
          rows={1}
        />
        <button 
          type="button"
          onClick={handleReflectionSend}
          disabled={!reflectionInput.trim() && !isOpenReflectionSubmitted}
          className={`w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-2xl sm:rounded-3xl flex items-center justify-center transition-all duration-300 ${
            isOpenReflectionSubmitted 
              ? "bg-emerald-600 text-white shadow-emerald-600/20 shadow-md" 
              : "bg-natural-heading text-white shadow-lg shadow-natural-heading/10 hover:bg-natural-text disabled:opacity-30 disabled:shadow-none"
          }`}
        >
          {isOpenReflectionSubmitted ? <Check size={16} className="sm:w-5 sm:h-5 animate-pulse" /> : <Send size={16} className="sm:w-5 sm:h-5" />}
        </button>
      </div>
    </div>
  );
}
