import React from "react";
import { Brain, ChevronRight } from "lucide-react";
import { Memory } from "../../services/memoryService";

interface StrategicMilestonesProps {
  strategicMoves: Memory[];
}

export function StrategicMilestones({ strategicMoves }: StrategicMilestonesProps) {
  if (strategicMoves.length === 0) return null;

  return (
    <div className="pt-8 space-y-6">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xs uppercase tracking-[0.2em] font-black text-natural-muted">Strategic Milestones</h3>
        <Brain size={14} className="text-natural-clay" />
      </div>
      <div className="space-y-4">
        {strategicMoves.map((move, idx) => {
          // Extract dilemma from stored format if possible
          const dilemma = move.content.split('\n')[0].replace('[DILEMMA]: ', '').substring(0, 80);
          return (
            <div key={`smove-${move.id || idx}-${idx}`} className="card-natural p-5 bg-natural-clay/5 flex items-center justify-between group cursor-default transition-colors hover:bg-white/80">
              <div className="flex items-center gap-4">
                <div className="w-1.5 h-8 bg-natural-clay rounded-full opacity-30 group-hover:opacity-100 transition-opacity" />
                <div>
                  <h4 className="text-[13px] font-bold text-natural-heading leading-tight truncate max-w-[200px] sm:max-w-md opacity-80 group-hover:opacity-100 transition-opacity">
                    {dilemma}...
                  </h4>
                  <p className="text-[9px] uppercase tracking-widest text-natural-muted mt-1 opacity-50 group-hover:opacity-100 transition-opacity">Weighed in Decision Lab</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-natural-muted opacity-30 group-hover:opacity-100 group-hover:text-natural-clay transition-all" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
