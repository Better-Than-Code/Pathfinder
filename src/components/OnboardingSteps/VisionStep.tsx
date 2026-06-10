import React from "react";
import { Target } from "lucide-react";

export interface VisionStepProps {
  missionStatement: string; setMissionStatement: (val: string) => void;
  visionShort: string; setVisionShort: (val: string) => void;
  visionLong: string; setVisionLong: (val: string) => void;
}

export function VisionStep({ missionStatement, setMissionStatement, visionShort, setVisionShort, visionLong, setVisionLong }: VisionStepProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-natural-sage/10 text-natural-sage rounded-xl flex items-center justify-center shrink-0">
          <Target size={20} />
        </div>
        <div>
          <h2 className="text-2xl serif text-natural-heading">North Star & Horizons</h2>
          <p className="text-xs text-natural-muted">Defining your current chapter mission and vision targets.</p>
        </div>
      </div>

      <div className="space-y-3 pt-1">
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="mission">Current Mission Statement</label>
          <span className="text-[9px] text-natural-muted block mb-1">A simple, powerful sentence defining what this current life chapter is for.</span>
          <textarea 
            id="mission"
            value={missionStatement}
            onChange={(e) => setMissionStatement(e.target.value)}
            placeholder="e.g. To architect secure independence, support my household's baseline vitality, and remain continuously curious." 
            rows={2}
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-4 rounded-2xl transition-all text-xs focus:outline-none resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="visionShort">Short-term Goal (6-12 Months)</label>
            <span className="text-[8px] text-natural-muted block mb-1">Your core, actionable milestone.</span>
            <textarea 
              id="visionShort"
              value={visionShort}
              onChange={(e) => setVisionShort(e.target.value)}
              placeholder="e.g. Build out a consistent 4-day workout cadence, complete technical transition project, establish savings baseline..." 
              rows={3}
              className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-3 rounded-2xl transition-all text-xs focus:outline-none resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="visionLong">Long-term Vision (10 Years)</label>
            <span className="text-[8px] text-natural-muted block mb-1">Your ultimate legacy or lifestyle goal.</span>
            <textarea 
              id="visionLong"
              value={visionLong}
              onChange={(e) => setVisionLong(e.target.value)}
              placeholder="e.g. Launching an independent design collective, cultivating a remote off-grid homestead, lecturing incoming builders..." 
              rows={3}
              className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-3 rounded-2xl transition-all text-xs focus:outline-none resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
