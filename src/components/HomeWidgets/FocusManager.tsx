import React from "react";
import { motion } from "motion/react";
import { Clock, Compass, X } from "lucide-react";
import { Tooltip } from "../Tooltip";
import { FocusItem } from "../../services/focusService";

interface FocusManagerProps {
  focusItems: FocusItem[];
  activeFocusId: string | null;
  toggleFocusStatus: (id: string) => void;
  handleDeleteFocus: (id: string) => void;
}

export default function FocusManager({
  focusItems,
  activeFocusId,
  toggleFocusStatus,
  handleDeleteFocus,
}: FocusManagerProps) {
  return (
    <section className="card-natural p-8 space-y-6">
      <div className="flex justify-between items-center text-natural-muted">
        <h2 className="text-[10px] font-bold uppercase tracking-widest">Recurring Focus</h2>
        <Clock size={14} className="opacity-30" />
      </div>

      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
        {focusItems.length === 0 ? (
          <div className="text-center py-6 border-2 border-dashed border-natural-border rounded-3xl">
            <p className="text-[8px] uppercase tracking-widest font-bold text-natural-muted">No scheduled focus items.</p>
          </div>
        ) : (
          focusItems.map((item) => (
            <motion.div 
              layout
              key={item.id} 
              className={`p-6 rounded-[24px] transition-all duration-300 relative group overflow-hidden ${
                item.isActive 
                  ? "bg-white shadow-[0_4px_20px_rgba(0,0,0,0.02)]" 
                  : "bg-natural-sub/35 hover:bg-white/60"
              }`}
            >
              {item.isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 bg-natural-sage rounded-r-md" />
              )}
              <div className="flex justify-between items-start gap-3 mb-4 pl-2">
                <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-tighter opacity-50 group-hover:opacity-100 transition-opacity ${item.recurrence === 'daily' ? 'bg-natural-sage/10 text-natural-sage' : 'bg-natural-clay/10 text-natural-clay'}`}>
                  {item.recurrence}
                </span>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                   <Tooltip content={item.isActive ? "Active Focus" : "Set as Active Focus"}>
                     <button 
                      onClick={() => toggleFocusStatus(item.id)}
                      className="p-1 hover:text-natural-sage transition-colors"
                    >
                      <Compass size={14} className={item.isActive ? "text-natural-sage" : "text-natural-muted"} />
                    </button>
                  </Tooltip>
                  <Tooltip content="Remove from focus list">
                    <button 
                      onClick={() => handleDeleteFocus(item.id)}
                      className="p-1 text-natural-muted hover:text-red-400 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </Tooltip>
                </div>
              </div>
              <p className={`text-sm italic serif leading-relaxed pl-2 ${item.isActive ? "text-natural-heading font-medium" : "text-natural-muted font-normal"}`}>"{item.content}"</p>
            </motion.div>
          ))
        )}
      </div>
    </section>
  );
}
