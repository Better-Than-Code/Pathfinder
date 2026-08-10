import React from "react";
import { User } from "lucide-react";

export interface IdentityStepProps {
  name: string; setName: (val: string) => void;
  age: string; setAge: (val: string) => void;
  profession: string; setProfession: (val: string) => void;
  location: string; setLocation: (val: string) => void;
  personalityType: string; setPersonalityType: (val: string) => void;
  earlyLife: string; setEarlyLife: (val: string) => void;
}

export function IdentityStep({ name, setName, age, setAge, profession, setProfession, location, setLocation, personalityType, setPersonalityType, earlyLife, setEarlyLife }: IdentityStepProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-natural-clay/10 text-natural-clay rounded-xl flex items-center justify-center shrink-0">
          <User size={20} />
        </div>
        <div>
          <h2 className="text-2xl serif text-natural-heading">Who are you today?</h2>
          <p className="text-xs text-natural-muted font-sans">Anchoring your primary context and background origin story.</p>
        </div>
      </div>

      <div className="space-y-1.5 pt-1">
        <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="userName">Preferred Name / What should Pathfinder call you?</label>
        <input 
          id="userName"
          type="text" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Alex, Morgan, Sam, Dr. Vance..." 
          className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none font-medium text-natural-heading"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="profession">Profession or Vocation</label>
          <input 
            id="profession"
            type="text" 
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
            placeholder="e.g. Architect, Software Engineer, Designer" 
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
            placeholder="e.g. San Francisco, CA" 
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="personality">Personality Type / Archetype</label>
          <input 
            id="personality"
            type="text" 
            value={personalityType}
            onChange={(e) => setPersonalityType(e.target.value)}
            placeholder="e.g. INTJ, Builder, Reflective Thinker" 
            className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1.5 pt-1">
        <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="earlyLife">Origin Story / Defining Early Chapter</label>
        <span className="text-[9px] text-natural-muted block mb-1">Where did you grow up, or what foundational early experience shaped how you view the world?</span>
        <textarea
          id="earlyLife"
          value={earlyLife}
          onChange={(e) => setEarlyLife(e.target.value)}
          placeholder="e.g. Grew up in a quiet coastal town, raised by educators, moved away for university which taught me self-reliance..."
          rows={3}
          className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-4 rounded-2xl transition-all text-xs focus:outline-none resize-none"
        />
      </div>
    </div>
  );
}

