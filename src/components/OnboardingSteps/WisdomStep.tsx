import React from "react";
import { BookOpen, ShieldCheck, Sparkles } from "lucide-react";

export interface WisdomStepProps {
  coreValues: string; setCoreValues: (val: string) => void;
  influences: string; setInfluences: (val: string) => void;
  dailyCode: string; setDailyCode: (val: string) => void;
}

export function WisdomStep({ coreValues, setCoreValues, influences, setInfluences, dailyCode, setDailyCode }: WisdomStepProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-natural-clay/10 text-natural-clay rounded-xl flex items-center justify-center shrink-0">
          <BookOpen size={20} />
        </div>
        <div>
          <h2 className="text-2xl serif text-natural-heading">Philosophical Echoes & Wisdom</h2>
          <p className="text-xs text-natural-muted">Anchoring your core principles, literature, and daily codes of conduct.</p>
        </div>
      </div>

      <div className="space-y-3 pt-1 max-h-[420px] overflow-y-auto pr-1">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="coreValues">Core Guiding Values</label>
          <input 
            id="coreValues"
            type="text" 
            value={coreValues}
            onChange={(e) => setCoreValues(e.target.value)}
            placeholder="e.g. Intellectual Integrity, Quiet Mastery, Family Freedom, Unapologetic Focus" 
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-2.5 rounded-xl transition-all text-xs focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="influences">Influential Books, Essays or Thinkers</label>
          <textarea 
            id="influences"
            value={influences}
            onChange={(e) => setInfluences(e.target.value)}
            placeholder="e.g. Marcus Aurelius' Meditations, Atomic Habits by James Clear, Naval Ravikant's Almanac, Epictetus..." 
            rows={2}
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-3 rounded-2xl transition-all text-xs focus:outline-none resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="dailyCode">Daily Non-Negotiable Rule / Code of Conduct</label>
          <textarea 
            id="dailyCode"
            value={dailyCode}
            onChange={(e) => setDailyCode(e.target.value)}
            placeholder="e.g. 'Never react in anger; pause for 3 deep breaths.' or 'Protect 2 hours of deep work before opening messages.'" 
            rows={2}
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-3 rounded-2xl transition-all text-xs focus:outline-none resize-none"
          />
          <p className="text-[9px] text-natural-muted italic">These populate the Books & Wisdom Vault categories to guide Pathfinder's responses.</p>
        </div>
      </div>
    </div>
  );
}

