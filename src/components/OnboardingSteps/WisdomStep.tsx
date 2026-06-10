import React from "react";
import { BookOpen } from "lucide-react";

export interface WisdomStepProps {
  influences: string; setInfluences: (val: string) => void;
}

export function WisdomStep({ influences, setInfluences }: WisdomStepProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-natural-clay/10 text-natural-clay rounded-xl flex items-center justify-center shrink-0">
          <BookOpen size={20} />
        </div>
        <div>
          <h2 className="text-2xl serif text-natural-heading">Philosophical Echoes</h2>
          <p className="text-xs text-natural-muted">Which thinkers, essays, or codes of conduct anchor your philosophy?</p>
        </div>
      </div>

      <div className="space-y-2 pt-2">
        <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="influences">Influences & Guides</label>
        <textarea 
          id="influences"
          value={influences}
          onChange={(e) => setInfluences(e.target.value)}
          placeholder="e.g. Marcus Aurelius' Meditations, Stoicism, Peter Drucker’s essays, my grandmother’s quiet persistence—the simple daily codes that shape how I respond to conflict." 
          rows={5}
          className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-5 rounded-3xl transition-all text-sm focus:outline-none resize-none"
        />
        <p className="text-[9px] text-natural-muted italic">This anchors inside your Wisdom Vault memories, allowing Pathfinder to reference these ideas in guidance.</p>
      </div>
    </div>
  );
}
