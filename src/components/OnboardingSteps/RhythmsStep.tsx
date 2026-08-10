import React from "react";
import { Activity, Sun, Moon, Dumbbell } from "lucide-react";

export interface RhythmsStepProps {
  coreValues: string; setCoreValues: (val: string) => void;
  energyCycles: string; setEnergyCycles: (val: string) => void;
  sleepHabits: string; setSleepHabits: (val: string) => void;
  dietaryPreferences: string; setDietaryPreferences: (val: string) => void;
  workoutRhythm: string; setWorkoutRhythm: (val: string) => void;
}

export function RhythmsStep({
  coreValues, setCoreValues,
  energyCycles, setEnergyCycles,
  sleepHabits, setSleepHabits,
  dietaryPreferences, setDietaryPreferences,
  workoutRhythm, setWorkoutRhythm
}: RhythmsStepProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-natural-sage/10 text-natural-sage rounded-xl flex items-center justify-center shrink-0">
          <Activity size={20} />
        </div>
        <div>
          <h2 className="text-2xl serif text-natural-heading">Health & Life Rhythms</h2>
          <p className="text-xs text-natural-muted">Calibrating your biological energy, sleep, movement, and nutrition.</p>
        </div>
      </div>

      <div className="space-y-4 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-natural-muted">Energy Window / Chronotype</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "Morning Lark", label: "Morning Lark", icon: <Sun size={12} /> },
                { id: "Night Owl", label: "Night Owl", icon: <Moon size={12} /> },
                { id: "Fluid Wave", label: "Fluid Rhythms", icon: <Activity size={12} /> }
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setEnergyCycles(opt.id)}
                  className={`flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-xl transition-all border ${
                    energyCycles === opt.id 
                      ? "bg-natural-heading text-white border-transparent shadow shadow-natural-heading/10" 
                      : "bg-natural-sub/30 text-natural-text border-transparent hover:border-natural-border/30 hover:bg-natural-sub"
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="sleepHabits">Sleep & Recovery Pattern</label>
            <input 
              id="sleepHabits"
              type="text" 
              value={sleepHabits}
              onChange={(e) => setSleepHabits(e.target.value)}
              placeholder="e.g. 7-8 hours, deep rest; 10:30pm sleep schedule" 
              className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-2.5 rounded-xl transition-all text-xs focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="workoutRhythm">Physical Activity & Movement</label>
            <input 
              id="workoutRhythm"
              type="text" 
              value={workoutRhythm}
              onChange={(e) => setWorkoutRhythm(e.target.value)}
              placeholder="e.g. 4x weekly resistance training, daily morning walks" 
              className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-2.5 rounded-xl transition-all text-xs focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="dietary">Dietary Fuel Preferences</label>
            <input 
              id="dietary"
              type="text" 
              value={dietaryPreferences}
              onChange={(e) => setDietaryPreferences(e.target.value)}
              placeholder="e.g. Clean whole foods, high protein, Mediterranean leaning" 
              className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-2.5 rounded-xl transition-all text-xs focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

