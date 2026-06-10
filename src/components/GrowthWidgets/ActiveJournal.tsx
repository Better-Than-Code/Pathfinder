import React from "react";
import { Compass, Clock } from "lucide-react";
import { FocusItem } from "../../services/focusService";

interface ActiveJournalProps {
  activeFocus: FocusItem | null;
}

export function ActiveJournal({ activeFocus }: ActiveJournalProps) {
  return (
    <div className="lg:col-span-5 space-y-6">
      <h3 className="text-xs uppercase tracking-[0.2em] font-black text-natural-muted px-2">The Active Journal</h3>
      {activeFocus ? (
        <div className="card-natural p-10 bg-natural-clay/5 h-full group hover:bg-natural-clay/10 transition-colors duration-500">
          <span className="inline-block px-3 py-1 bg-natural-clay/10 text-natural-clay rounded-lg text-[10px] uppercase tracking-widest font-black mb-6">
            {activeFocus.recurrence} Focus
          </span>
          <h3 className="text-3xl serif mb-4 italic leading-tight">{activeFocus.content}</h3>
          <p className="text-natural-muted mb-8 text-sm leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity duration-300">
            {activeFocus.recurrence === "daily" 
              ? "This is your anchor for today. Check in with yourself throughout the day to ensure your actions align with this intention."
              : "This is your strategic focus for the week. Let it guide your larger decisions and help you filter out non-essential noise."}
          </p>
          
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest font-black text-natural-clay bg-white/50 backdrop-blur-sm px-4 py-3 rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity self-start inline-flex">
            <Clock size={14} /> Established {new Date(activeFocus.createdAt).toLocaleDateString()}
          </div>
        </div>
      ) : (
        <div className="card-natural p-10 bg-natural-sub/10 flex flex-col items-center justify-center text-center h-full group transition-colors hover:bg-white/40">
          <Compass size={40} className="text-natural-muted/20 mb-6 drop-shadow-sm group-hover:text-natural-muted/40 transition-colors" />
          <p className="text-natural-muted italic text-sm mb-2 opacity-50 group-hover:opacity-100 transition-opacity">No active focus set.</p>
          <p className="text-[10px] uppercase tracking-widest font-black text-natural-muted/40 group-hover:text-natural-muted/60 transition-colors">Define a recurring focus on the Home tab to anchor your path.</p>
        </div>
      )}
    </div>
  );
}
