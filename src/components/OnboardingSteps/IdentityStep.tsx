import React from "react";
import { User } from "lucide-react";

export interface IdentityStepProps {
  age: string; setAge: (val: string) => void;
  profession: string; setProfession: (val: string) => void;
  location: string; setLocation: (val: string) => void;
  personalityType: string; setPersonalityType: (val: string) => void;
}

export function IdentityStep({ age, setAge, profession, setProfession, location, setLocation, personalityType, setPersonalityType }: IdentityStepProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-natural-clay/10 text-natural-clay rounded-xl flex items-center justify-center shrink-0">
          <User size={20} />
        </div>
        <div>
          <h2 className="text-2xl serif text-natural-heading">Who are you today?</h2>
          <p className="text-xs text-natural-muted font-sans">Anchoring your primary context so Pathfinder addresses you correctly.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="age">Age</label>
          <input 
            id="age"
            type="text" 
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="e.g. 34" 
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="profession">Profession or Focus</label>
          <input 
            id="profession"
            type="text" 
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
            placeholder="e.g. Architect, Student, parent" 
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="location">Current Location</label>
          <input 
            id="location"
            type="text" 
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Chicago, IL" 
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="personality">Personality Type or Character</label>
          <input 
            id="personality"
            type="text" 
            value={personalityType}
            onChange={(e) => setPersonalityType(e.target.value)}
            placeholder="e.g. INTJ, Reflective thinker, Builder" 
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
