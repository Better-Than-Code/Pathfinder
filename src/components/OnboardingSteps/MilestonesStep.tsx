import React from "react";
import { Award, Calendar, Sparkles } from "lucide-react";

export interface MilestonesStepProps {
  milestoneTitle: string; setMilestoneTitle: (val: string) => void;
  milestoneYear: string; setMilestoneYear: (val: string) => void;
  milestoneDescription: string; setMilestoneDescription: (val: string) => void;
}

export function MilestonesStep({
  milestoneTitle, setMilestoneTitle,
  milestoneYear, setMilestoneYear,
  milestoneDescription, setMilestoneDescription
}: MilestonesStepProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-natural-sage/10 text-natural-sage rounded-xl flex items-center justify-center shrink-0">
          <Award size={20} />
        </div>
        <div>
          <h2 className="text-2xl serif text-natural-heading">Chronicle & Epochs</h2>
          <p className="text-xs text-natural-muted">Anchoring a defining recent achievement or turning point in your journey.</p>
        </div>
      </div>

      <div className="space-y-4 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="milestoneTitle">Recent Milestone / Chapter Title</label>
            <input 
              id="milestoneTitle"
              type="text" 
              value={milestoneTitle}
              onChange={(e) => setMilestoneTitle(e.target.value)}
              placeholder="e.g. Launched Independent Studio, Completed Marathon" 
              className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="milestoneYear">Year / Timeline</label>
            <input 
              id="milestoneYear"
              type="text" 
              value={milestoneYear}
              onChange={(e) => setMilestoneYear(e.target.value)}
              placeholder="e.g. 2025" 
              className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="milestoneDesc">Why it mattered / What it unlocked</label>
          <textarea 
            id="milestoneDesc"
            value={milestoneDescription}
            onChange={(e) => setMilestoneDescription(e.target.value)}
            placeholder="e.g. Transitioning from corporate employee to agency owner allowed me to prove I could manage my own schedule and deliver for clients directly..." 
            rows={4}
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-4 rounded-2xl transition-all text-xs focus:outline-none resize-none"
          />
          <p className="text-[9px] text-natural-muted italic">This anchors inside your Living Chronicle and Knowledge Vault Milestones.</p>
        </div>
      </div>
    </div>
  );
}
