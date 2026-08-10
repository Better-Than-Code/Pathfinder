import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface DecisionOption {
  id: string;
  value: string;
}

interface DecisionOptionsListProps {
  options: DecisionOption[];
  updateOption: (id: string, value: string) => void;
  removeOption: (id: string) => void;
  addOption: () => void;
}

export function DecisionOptionsList({ options, updateOption, removeOption, addOption }: DecisionOptionsListProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <label className="text-[10px] uppercase tracking-[0.2em] text-natural-muted font-bold">Options to Weigh</label>
        <span className="text-[10px] text-natural-muted italic">{options.length} options added</span>
      </div>
      
      <div className="space-y-3 max-h-[320px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-natural-border">
        <AnimatePresence initial={false}>
          {options.map((option, idx) => (
            <motion.div 
              key={`option-${option.id || idx}-${idx}`}
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 12 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="flex gap-3 items-center group"
            >
              <div className="w-6 h-6 rounded-full bg-natural-sub flex items-center justify-center text-[10px] font-bold text-natural-muted shrink-0">
                {idx + 1}
              </div>
              <input
                type="text"
                value={option.value}
                onChange={(e) => updateOption(option.id, e.target.value)}
                placeholder={`Describe option ${idx + 1}...`}
                className="flex-1 p-4 bg-white/50 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:shadow-sm focus:border-natural-sage/30 transition-all text-sm group-hover:bg-white"
              />
              {options.length > 2 && (
                <button
                  onClick={() => removeOption(option.id)}
                  className="p-2 text-natural-muted hover:text-natural-clay transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="Remove option"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      
      <button
        onClick={addOption}
        className="w-full py-4 bg-natural-sub/30 rounded-2xl flex items-center justify-center gap-2 text-natural-muted/60 text-[10px] font-bold uppercase tracking-widest hover:bg-natural-sage/10 hover:text-natural-sage transition-all mt-4"
      >
        <Plus size={16} /> Add another path
      </button>
    </div>
  );
}
