import React, { useState, useEffect } from "react";
import { User, Target, Save, CheckCircle2, ChevronRight, ChevronDown, AlertCircle, Pencil, Check, X, Shield, Users, Heart, Bookmark, MessageSquare, Sparkles, Plus, Clock, Trash2, Briefcase, GraduationCap, CircleUserRound, Quote, Activity, Flame, Ban, Coffee, TrendingUp } from "lucide-react";
import { memoryService, Memory } from "../../services/memoryService";
import { UserDemographics } from "../../types";
import { parseHabitText } from '../../utils/memoryParsing';

interface CoreIdentityTabProps {
  demographics: UserDemographics;
  setDemographics: React.Dispatch<React.SetStateAction<UserDemographics>>;
  isEditingDemographics: boolean;
  setIsEditingDemographics: React.Dispatch<React.SetStateAction<boolean>>;
  earlyLife: string;
  setEarlyLife: React.Dispatch<React.SetStateAction<string>>;
  handleSave: () => void;
  isSaving: boolean;
  demographicsError: string | null;
}

export default function CoreIdentityTab({
  demographics, setDemographics,
  isEditingDemographics, setIsEditingDemographics,
  earlyLife, setEarlyLife,
  handleSave, isSaving, demographicsError
}: CoreIdentityTabProps) {

  // Habits & Life Rhythms state
  const [habits, setHabits] = useState<Memory[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [habitName, setHabitName] = useState("");
  const [habitAction, setHabitAction] = useState<"practicing" | "building" | "breaking" | "stopped">("practicing");
  const [habitFrequency, setHabitFrequency] = useState("Daily");
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);

  const loadHabits = () => {
    const list = memoryService.getMemories().filter(m => 
      m.category === "personal" && 
      (m.subCategory === "Habits" || m.tags?.includes("habit")) &&
      !m.isForgotten
    );
    setHabits(list);
  };

  useEffect(() => {
    loadHabits();
  }, []);

  const groupedHabits = {
    ongoing: habits.filter((h) => {
      const { action } = parseHabitText(h.content);
      return action === "practicing";
    }),
    building: habits.filter((h) => parseHabitText(h.content).action === "building"),
    breaking: habits.filter((h) => parseHabitText(h.content).action === "breaking"),
    stopped: habits.filter((h) => parseHabitText(h.content).action === "stopped")
  };

  const handleSaveHabit = () => {
    if (!habitName.trim()) return;

    const actionPrefix = habitAction === "building" ? "trying to build: " :
                        habitAction === "breaking" ? "trying to break: " :
                        habitAction === "stopped" ? "stopped: " : "practicing: ";

    const content = `${actionPrefix}${habitName} (Frequency: ${habitFrequency})`;

    if (editingHabitId) {
      memoryService.upsertMemory(editingHabitId, content, "personal", undefined, ["habit"], "Habits");
      setEditingHabitId(null);
    } else {
      memoryService.saveMemory(content, "personal", ["habit"], "Habits");
    }

    setHabitName("");
    setHabitAction("practicing");
    setHabitFrequency("Daily");
    setIsAddingHabit(false);
    loadHabits();
  };

  const handleEditHabit = (memo: Memory) => {
    setEditingHabitId(memo.id);
    
    // Parse it so we can pre-populate form
    const lowercase = memo.content.toLowerCase();
    let cleanName = memo.content;
    let act: "practicing" | "building" | "breaking" | "stopped" = "practicing";
    let freq = "Daily";

    // Extract frequency if any
    const freqMatch = memo.content.match(/\(frequency:\s*([^)]+)\)/i) || memo.content.match(/\(freq:\s*([^)]+)\)/i);
    if (freqMatch) {
      freq = freqMatch[1].trim();
      cleanName = cleanName.replace(/\s*\([^)]+\)/, "");
    }

    if (lowercase.startsWith("trying to break:") || lowercase.startsWith("breaking:")) {
      act = "breaking";
      cleanName = memo.content.substring(memo.content.indexOf(":") + 1).trim();
    } else if (lowercase.startsWith("trying to build:") || lowercase.startsWith("building:")) {
      act = "building";
      cleanName = memo.content.substring(memo.content.indexOf(":") + 1).trim();
    } else if (lowercase.startsWith("stopped:") || lowercase.startsWith("broken:") || lowercase.startsWith("quit:")) {
      act = "stopped";
      cleanName = memo.content.substring(memo.content.indexOf(":") + 1).trim();
    } else if (lowercase.startsWith("practicing:") || lowercase.startsWith("doing:") || lowercase.startsWith("habit:")) {
      act = "practicing";
      cleanName = memo.content.substring(memo.content.indexOf(":") + 1).trim();
    }

    // Filter secondary frequency trigger if still there
    if (cleanName.includes(" (Frequency:")) {
      cleanName = cleanName.split(" (Frequency:")[0].trim();
    }

    setHabitName(cleanName);
    setHabitAction(act);
    setHabitFrequency(freq);
    setIsAddingHabit(true);
  };

  const handleDeleteHabit = (id: string) => {
    memoryService.deleteMemory(id);
    loadHabits();
  };

  return (
    <div className="w-full max-w-3xl space-y-6 md:space-y-8 animate-fade-in">
      <section className="space-y-4 md:space-y-6">
        <div className="flex justify-between items-center group px-1">
          <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted">Core Identity Architecture</h3>
          <button 
            onClick={() => setIsEditingDemographics(!isEditingDemographics)}
            className="text-[10px] font-black uppercase text-natural-clay transition-opacity flex items-center gap-1"
          >
            {isEditingDemographics ? <X size={12}/> : <Pencil size={12} />} {isEditingDemographics ? "Cancel" : "Refine Identifiers"}
          </button>
        </div>

        <div className="space-y-4 md:space-y-6">
          {/* CORE IDENTITY CARD */}
          <div className={`card-natural p-5 sm:p-8 transition-all duration-500 rounded-2xl md:rounded-3xl ${isEditingDemographics ? "ring-2 ring-natural-clay/20 bg-white shadow-xl" : "bg-white/50 border-natural-border/30"}`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 md:gap-y-8 animate-fade-in">
              <div className="space-y-1 md:col-span-2 pb-2 border-b border-natural-border/20">
                <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted/60 font-mono">Preferred Call Name (Identity Anchor)</label>
                {isEditingDemographics ? (
                  <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-xl serif text-natural-heading font-medium" value={demographics.name} onChange={e => setDemographics(prev => ({ ...prev, name: e.target.value }))} placeholder="e.g. Alex, Morgan, Sam" />
                ) : (
                  <p className="text-2xl serif font-semibold text-natural-heading">{demographics.name || <span className="text-natural-muted/30 italic text-lg">Not specified</span>}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted/60 font-mono">Chronicle (Age)</label>
                {isEditingDemographics ? (
                  <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading" value={demographics.age} onChange={e => setDemographics(prev => ({ ...prev, age: e.target.value }))} placeholder="e.g. 34" />
                ) : (
                  <p className="text-xl serif text-natural-heading">{demographics.age || <span className="text-natural-muted/20">...</span>}</p>
                )}
              </div>
              
              <div className="space-y-1">
                <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted/60 font-mono">Current Meridian (Location)</label>
                {isEditingDemographics ? (
                  <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading" value={demographics.location} onChange={e => setDemographics(prev => ({ ...prev, location: e.target.value }))} placeholder="e.g. Kyoto, Japan" />
                ) : (
                  <p className="text-xl serif text-natural-heading">{demographics.location || <span className="text-natural-muted/20">...</span>}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted/60 font-mono">Lifework (Profession)</label>
                {isEditingDemographics ? (
                  <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading" value={demographics.profession} onChange={e => setDemographics(prev => ({ ...prev, profession: e.target.value }))} placeholder="e.g. Independent Craft" />
                ) : (
                  <p className="text-xl serif text-natural-heading">{demographics.profession || <span className="text-natural-muted/20">...</span>}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted/60 font-mono">Personality Archetype</label>
                {isEditingDemographics ? (
                  <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading" value={demographics.personalityType} onChange={e => setDemographics(prev => ({ ...prev, personalityType: e.target.value }))} placeholder="e.g. INFJ-A" />
                ) : (
                  <p className="text-xl serif text-natural-heading">{demographics.personalityType || <span className="text-natural-muted/20">...</span>}</p>
                )}
              </div>
            </div>
          </div>

          {/* FOUNDATIONAL SELF-NARRATIVE (ORIGINS) */}
          <div className={`p-5 sm:p-8 transition-all duration-500 rounded-2xl md:rounded-3xl ${isEditingDemographics ? "bg-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] ring-1 ring-natural-clay/10" : "bg-white/40 group hover:bg-white/60"} animate-fade-in`}>
            <div className="flex items-center gap-2.5 mb-4 border-b border-natural-border/10 pb-3 opacity-80 group-hover:opacity-100 transition-opacity">
              <Quote size={14} className="text-natural-clay rotate-180 shrink-0" />
              <h4 className="text-[9px] uppercase tracking-[0.2em] font-black text-natural-muted">Format & Origin Story</h4>
            </div>
            {isEditingDemographics ? (
              <div className="space-y-2">
                <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted/60 font-mono block">Foundational Roots & Early Heritage</label>
                <textarea 
                  className="w-full bg-natural-sub/20 border border-transparent hover:bg-natural-sub/30 p-4 rounded-xl text-xs serif italic text-natural-heading leading-relaxed focus:outline-none focus:bg-white focus:border-natural-clay/30 min-h-[140px] resize-none transition-all"
                  value={earlyLife}
                  onChange={e => setEarlyLife(e.target.value)}
                  placeholder="Introduce your early beginnings, key upbringing aspects, and heritage memories..."
                />
              </div>
            ) : (
              <div className="prose prose-sm max-w-none">
                <p className="text-xs serif italic text-natural-heading leading-relaxed opacity-90 whitespace-pre-wrap">
                  {earlyLife || <span className="text-natural-muted/40">Formulate your narrative background here or edit markers to enter your roots story...</span>}
                </p>
              </div>
            )}
          </div>

          {/* BIOLOGICAL RHYTHM CARD */}
          <div className={`p-5 sm:p-8 transition-all duration-500 rounded-2xl md:rounded-3xl ${isEditingDemographics ? "bg-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] ring-1 ring-natural-clay/10" : "bg-white/40 group hover:bg-white/60"} animate-fade-in`}>
            <div className="flex items-center gap-2 mb-4 md:mb-6 border-b border-natural-border/10 pb-3 opacity-80 group-hover:opacity-100 transition-opacity">
              <Activity size={14} className="text-natural-clay shrink-0" />
              <h4 className="text-[9px] uppercase tracking-[0.2em] font-black text-natural-muted">Biological Anchors</h4>
            </div>
            {isEditingDemographics ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
                <div className="bg-natural-sub/10 p-4 rounded-2xl border border-natural-border/5 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Coffee size={12} className="text-natural-sage shrink-0" />
                    <label className="text-[8px] uppercase tracking-widest font-black text-natural-muted/60 font-mono">Dietary Standard</label>
                  </div>
                  <select className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-sm serif text-natural-heading" value={demographics.dietaryPreferences} onChange={e => setDemographics(prev => ({ ...prev, dietaryPreferences: e.target.value }))}>
                    <option value="">Select...</option>
                    {["Omnivore", "Plant-based", "Pescatarian", "Vegan", "Keto", "Paleo", "Other"].map(op => <option key={op} value={op}>{op}</option>)}
                  </select>
                </div>

                <div className="bg-natural-sub/10 p-4 rounded-2xl border border-natural-border/5 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Flame size={12} className="text-natural-clay shrink-0" />
                    <label className="text-[8px] uppercase tracking-widest font-black text-natural-muted/60 font-mono">Energy Cycles</label>
                  </div>
                  <select className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-sm serif text-natural-heading" value={demographics.energyCycles} onChange={e => setDemographics(prev => ({ ...prev, energyCycles: e.target.value }))}>
                    <option value="">Select...</option>
                    {["Morning Lark", "Night Owl", "Balanced", "Fluctuating"].map(op => <option key={op} value={op}>{op}</option>)}
                  </select>
                </div>

                <div className="bg-natural-sub/10 p-4 rounded-2xl border border-natural-border/5 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} className="text-natural-sage shrink-0" />
                    <label className="text-[8px] uppercase tracking-widest font-black text-natural-muted/60 font-mono">Sleep Architecture</label>
                  </div>
                  <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-sm serif italic text-natural-heading" value={demographics.sleepHabits} onChange={e => setDemographics(prev => ({ ...prev, sleepHabits: e.target.value }))} placeholder="e.g. 7h, Consistent" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
                <div className="bg-natural-sub/10 p-4 rounded-2xl border border-natural-border/5 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Coffee size={12} className="text-natural-sage shrink-0" />
                    <label className="text-[8px] uppercase tracking-widest font-black text-natural-muted/60 font-mono">Dietary Standard</label>
                  </div>
                  <p className="text-sm serif font-medium text-natural-heading pl-4.5">{demographics.dietaryPreferences || <span className="text-natural-muted/20">None specified</span>}</p>
                </div>

                <div className="bg-natural-sub/10 p-4 rounded-2xl border border-natural-border/5 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Flame size={12} className="text-natural-clay shrink-0" />
                    <label className="text-[8px] uppercase tracking-widest font-black text-natural-muted/60 font-mono">Energy Cycles</label>
                  </div>
                  <p className="text-sm serif font-medium text-natural-heading pl-4.5">{demographics.energyCycles || <span className="text-natural-muted/20">None specified</span>}</p>
                </div>

                <div className="bg-natural-sub/10 p-4 rounded-2xl border border-natural-border/5 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} className="text-natural-sage shrink-0" />
                    <label className="text-[8px] uppercase tracking-widest font-black text-natural-muted/60 font-mono">Sleep Architecture</label>
                  </div>
                  <p className="text-sm serif font-medium text-natural-heading pl-4.5">{demographics.sleepHabits || <span className="text-natural-muted/20">None specified</span>}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4 animate-fade-in">
        <div className={`card-natural p-6 sm:p-8 md:p-12 transition-all duration-500 rounded-2xl md:rounded-3xl bg-natural-heading text-white selection:bg-white/20`}>
            <div className="space-y-4 md:space-y-6">
              <div className="flex items-center gap-3">
                <Sparkles size={14} className="text-natural-sage" />
                <label className="text-[10px] uppercase tracking-[0.4em] font-black text-white/40 font-mono">Moral Compass & Core Truths</label>
              </div>
              {isEditingDemographics ? (
                <textarea 
                  className="w-full bg-white/5 border border-white/10 p-6 focus:outline-none focus:border-natural-sage rounded-2xl text-[11px] text-white resize-none h-40 placeholder:text-white/20 font-bold uppercase tracking-[0.2em] leading-loose"
                  value={demographics.coreValues}
                  onChange={e => setDemographics(prev => ({ ...prev, coreValues: e.target.value }))}
                  placeholder="WHAT ARE YOUR DEEPEST TRUTHS AND VALUES?..."
                />
              ) : (
                <p className="text-xs uppercase tracking-[0.3em] font-black leading-[2.5] text-center max-w-xl mx-auto">
                  {demographics.coreValues || "DEFINE YOUR DEEPEST CORE TRUTHS"}
                </p>
              )}
            </div>
        </div>
      </section>

      {/* HABITS & LIFE RHYTHMS */}
      <section className="space-y-4 md:space-y-6">
        <div className={`p-5 sm:p-8 md:p-10 transition-all duration-500 bg-white/40 hover:bg-white shadow-[0_4px_20px_rgba(0,0,0,0.02)] ${isAddingHabit ? "ring-1 ring-natural-sage/20 bg-white" : ""} rounded-2xl md:rounded-3xl`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative pb-4 md:pb-6 mb-4 md:mb-6">
            <div className="absolute bottom-0 left-0 w-full h-[1px] bg-natural-border/10" />
            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-natural-heading flex items-center gap-2">
                <Activity size={16} className="text-natural-sage animate-pulse" /> Habits & Life Rhythms
              </h3>
              <p className="text-[10px] text-natural-muted uppercase tracking-widest font-bold mt-1">Core behavioral routines & behavioral anchors for grounding Pathfinder</p>
            </div>
            <button 
              onClick={() => {
                setEditingHabitId(null);
                setHabitName("");
                setHabitAction("practicing");
                setHabitFrequency("Daily");
                setIsAddingHabit(!isAddingHabit);
              }}
              className={`px-4 py-2.5 rounded-xl text-[9px] uppercase font-black tracking-widest transition-all flex items-center gap-1.5 ${
                isAddingHabit 
                  ? "bg-natural-sub text-natural-muted hover:bg-natural-earth" 
                  : "bg-natural-sage text-white hover:bg-natural-sage/90 shadow-sm"
              }`}
            >
              {isAddingHabit ? <X size={10} /> : <Plus size={10} />}
              {isAddingHabit ? "Cancel" : "Add Routine"}
            </button>
          </div>

          {isAddingHabit && (
            <div className="bg-natural-sub/10 rounded-2xl p-6 border border-natural-border/20 mb-6 space-y-4">
              <h4 className="text-[9px] uppercase tracking-widest font-black text-natural-heading">
                {editingHabitId ? "Edit Identity Anchor" : "Log Behavioral Anchor"}
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[8px] uppercase tracking-widest font-bold text-natural-muted">Routine / Habit Name</label>
                  <input 
                    type="text" 
                    value={habitName}
                    onChange={(e) => setHabitName(e.target.value)}
                    placeholder="e.g. 15m mindfulness, Smoking, Morning espresso..."
                    className="w-full text-xs px-3 py-2 bg-white border border-natural-border rounded-xl focus:outline-none focus:border-natural-sage text-natural-text font-medium"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[8px] uppercase tracking-widest font-bold text-natural-muted">Frequency / Periodicity</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {["Daily", "Weekly", "Cycle-based", "Occasional"].map((freq) => (
                      <button 
                        key={freq}
                        type="button"
                        onClick={() => setHabitFrequency(freq)}
                        className={`py-1.5 px-3 rounded-lg text-[9px] uppercase font-black tracking-wider transition-all text-center border ${
                          habitFrequency === freq 
                            ? "bg-natural-heading text-white border-natural-heading" 
                            : "bg-white text-natural-muted border-natural-border/60 hover:bg-natural-sub/15"
                        }`}
                      >
                        {freq}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[8px] uppercase tracking-widest font-bold text-natural-muted">Anchor Status / Nature</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "practicing", label: "Ongoing Routine", color: "border-emerald-500/20 text-emerald-700 bg-emerald-500/5 hover:bg-emerald-500/10", active: "bg-emerald-500 text-white border-emerald-500" },
                    { id: "building", label: "Trying to Build", color: "border-amber-500/20 text-amber-700 bg-amber-500/5 hover:bg-amber-500/10", active: "bg-amber-500 text-white border-amber-500" },
                    { id: "breaking", label: "Trying to Break", color: "border-rose-500/20 text-rose-700 bg-rose-500/5 hover:bg-rose-500/10", active: "bg-rose-500 text-white border-rose-500" },
                    { id: "stopped", label: "Stopped / Quit", color: "border-slate-500/20 text-slate-700 bg-slate-500/5 hover:bg-slate-500/10", active: "bg-slate-500 text-white border-slate-500" }
                  ].map((st) => (
                    <button 
                      key={st.id}
                      type="button"
                      onClick={() => setHabitAction(st.id as any)}
                      className={`py-2 px-3 border rounded-xl text-[9px] uppercase font-bold tracking-widest transition-all text-center ${
                        habitAction === st.id ? st.active : st.color
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 text-[9px] uppercase font-black tracking-widest pt-2">
                <button 
                  type="button" 
                  onClick={() => {
                    setIsAddingHabit(false);
                    setEditingHabitId(null);
                  }} 
                  className="px-4 py-2 bg-natural-sub text-natural-muted rounded-xl hover:bg-natural-earth transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  onClick={handleSaveHabit}
                  className="px-4 py-2 bg-natural-heading text-white rounded-xl hover:brightness-110 transition-all shadow-sm"
                >
                  {editingHabitId ? "Update Anchor" : "Secure Anchor"}
                </button>
              </div>
            </div>
          )}                     {habits.length === 0 ? (
            <div className="text-center py-10 px-4 bg-natural-sub/5 rounded-2xl border border-dashed border-natural-border/50">
              <Activity size={24} className="mx-auto text-natural-muted/30 mb-2" />
              <p className="text-xs text-natural-muted italic">No distinct habits or life rhythms recorded yet.</p>
              <p className="text-[10px] text-natural-muted/60 mt-1 max-w-sm mx-auto leading-relaxed">
                Pathfinder can automatically extract these from your dialogs when you mention starting, breaking, or practicing routines. You can also add them manually above.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {[
                {
                  id: "ongoing",
                  title: "Ongoing Routines",
                  count: groupedHabits.ongoing.length,
                  items: groupedHabits.ongoing,
                  icon: <Coffee size={16} className="text-emerald-500" />,
                  badgeClass: "bg-emerald-500/10 text-emerald-700",
                  borderClass: "border-emerald-500/10",
                  panelClass: "bg-emerald-500/[0.01]",
                  emptyText: "No active ongoing routines logged."
                },
                {
                  id: "building",
                  title: "Habits to Build",
                  count: groupedHabits.building.length,
                  items: groupedHabits.building,
                  icon: <Flame size={16} className="text-amber-500 shrink-0" />,
                  badgeClass: "bg-amber-500/10 text-amber-700",
                  borderClass: "border-amber-500/10",
                  panelClass: "bg-amber-500/[0.01]",
                  emptyText: "No habits currently targeted to build."
                },
                {
                  id: "breaking",
                  title: "Habits to Break / Avoid",
                  count: groupedHabits.breaking.length,
                  items: groupedHabits.breaking,
                  icon: <TrendingUp size={16} className="text-rose-500 shrink-0" />,
                  badgeClass: "bg-rose-500/10 text-rose-700",
                  borderClass: "border-rose-500/10",
                  panelClass: "bg-rose-500/[0.01]",
                  emptyText: "No bad habits or vices targeted to break."
                },
                {
                  id: "stopped",
                  title: "Stopped / Quit Vices",
                  count: groupedHabits.stopped.length,
                  items: groupedHabits.stopped,
                  icon: <Ban size={16} className="text-slate-400 shrink-0" />,
                  badgeClass: "bg-slate-200 text-slate-700 dark:bg-slate-800/40 dark:text-slate-400",
                  borderClass: "border-slate-400/10",
                  panelClass: "bg-slate-400/[0.005]",
                  emptyText: "No stopped, broken, or quit vices logged yet."
                }
              ].map((group) => {
                const isExpanded = !!expandedGroups[group.id];
                const previewText = group.items.length > 0
                  ? group.items.map(item => parseHabitText(item.content).text).join(", ")
                  : "None";

                return (
                  <div 
                    key={group.id} 
                    className={`border ${group.borderClass} rounded-2xl overflow-hidden transition-all duration-300 shadow-sm`}
                  >
                    {/* Collapsible Header Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedGroups(prev => ({
                          ...prev,
                          [group.id]: !prev[group.id]
                        }));
                      }}
                      className="w-full flex items-center justify-between p-4 bg-natural-sub/10 hover:bg-natural-sub/20 transition-all text-left focus:outline-none"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1 mr-2">
                        {group.icon}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-natural-heading">{group.title}</span>
                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-black tracking-wider ${group.badgeClass}`}>
                              {group.count === 0 ? "Empty" : group.count === 1 ? "1 Habit" : `${group.count} Habits`}
                            </span>
                          </div>
                          {!isExpanded && (
                            <p className="text-[10px] text-natural-muted truncate font-medium mt-0.5">
                              <span className="opacity-60 font-semibold uppercase tracking-wider text-[8px] mr-1">Preview:</span>
                              {previewText}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-natural-muted hover:text-natural-heading transition-colors shrink-0">
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </div>
                    </button>

                    {/* Collapsible Content */}
                    {isExpanded && (
                      <div className={`p-4 ${group.panelClass} border-t border-natural-border/5 space-y-3`}>
                        {group.items.length === 0 ? (
                          <div className="p-4 text-center border border-dashed border-natural-border/30 rounded-xl">
                            <p className="text-[10px] text-natural-muted italic">{group.emptyText}</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {group.items.map((item) => {
                              const { action, text, frequency } = parseHabitText(item.content);
                              
                              // Style config based on action for consistency inside card
                              let cardStyles = {
                                bg: "bg-emerald-500/[0.02] border-emerald-500/10 hover:border-emerald-500/20 shadow-emerald-500/[0.02] hover:bg-emerald-500/[0.04]",
                                badge: "bg-emerald-500/10 text-emerald-700",
                                icon: <Coffee size={14} className="text-emerald-500 shrink-0" />,
                                label: "Ongoing"
                              };
                              
                              if (action === "building") {
                                cardStyles = {
                                  bg: "bg-amber-500/[0.02] border-amber-500/10 hover:border-amber-500/20 shadow-amber-500/[0.02] hover:bg-amber-500/[0.04]",
                                  badge: "bg-amber-500/10 text-amber-700",
                                  icon: <Flame size={14} className="text-amber-500 shrink-0 animate-pulse" />,
                                  label: "Building"
                                }
                              } else if (action === "breaking") {
                                cardStyles = {
                                  bg: "bg-rose-500/[0.02] border-rose-500/10 hover:border-rose-500/20 shadow-rose-500/[0.02] hover:bg-rose-500/[0.04]",
                                  badge: "bg-rose-500/10 text-rose-700",
                                  icon: <TrendingUp size={14} className="text-rose-500 shrink-0" />,
                                  label: "Breaking"
                                }
                              } else if (action === "stopped") {
                                cardStyles = {
                                  bg: "bg-slate-400/[0.015] border-slate-400/10 hover:border-slate-400/25 hover:bg-slate-400/[0.035] shadow-slate-400/[0.01]",
                                  badge: "bg-slate-200 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400",
                                  icon: <Ban size={14} className="text-slate-400 shrink-0" />,
                                  label: "Stopped"
                                }
                              }

                              return (
                                <div 
                                  key={`habit-item-${item.id || ''}-${item.content.slice(0, 10)}`}
                                  className={`p-4 rounded-xl border transition-all duration-300 shadow-sm relative group flex flex-col justify-between ${cardStyles.bg}`}
                                >
                                  <div>
                                    <div className="flex justify-between items-start gap-3">
                                      <div className="flex gap-2.5 items-start min-w-0 flex-1">
                                        <div className="mt-0.5">{cardStyles.icon}</div>
                                        <div className="space-y-1 min-w-0 flex-1">
                                          <h4 className={`text-xs font-bold text-natural-heading leading-relaxed truncate ${action === 'stopped' ? 'line-through text-natural-muted font-normal' : ''}`} title={text}>
                                            {text}
                                          </h4>
                                          <div className="flex flex-wrap gap-1.5 items-center">
                                            <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${cardStyles.badge}`}>
                                              {cardStyles.label}
                                            </span>
                                            {frequency && (
                                              <span className="text-[8px] px-1.5 py-0.5 bg-natural-sub text-natural-muted rounded-full font-semibold uppercase tracking-wider">
                                                {frequency}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>

                                      <div className="flex gap-1 shrink-0">
                                        <button 
                                          type="button"
                                          onClick={() => handleEditHabit(item)}
                                          className="p-1 px-1.5 border border-natural-border/20 text-[9px] text-natural-muted hover:text-natural-heading hover:bg-natural-sub rounded-lg transition-all font-bold"
                                          title="Edit life anchor"
                                        >
                                          <Pencil size={10} />
                                        </button>
                                        <button 
                                          type="button"
                                          onClick={() => handleDeleteHabit(item.id)}
                                          className="p-1 px-1.5 border border-red-500/10 hover:border-red-500/35 text-[9px] text-natural-muted hover:text-red-500 hover:bg-red-50/10 rounded-lg transition-all font-bold"
                                          title="Forget anchor"
                                        >
                                          <Trash2 size={10} />
                                        </button>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Satisfying state toggler directly inside card */}
                                  <div className="border-t border-natural-border/5 pt-2.5 mt-3 flex justify-between items-center gap-2">
                                    <span className="text-[7px] text-natural-muted uppercase tracking-widest font-black shrink-0">Shift:</span>
                                    <div className="flex gap-1 overflow-x-auto no-scrollbar">
                                      {[
                                        { id: "practicing", tooltip: "Active Routine", label: "doing" },
                                        { id: "building", tooltip: "Wants to build", label: "start" },
                                        { id: "breaking", tooltip: "Wants to break", label: "break" },
                                        { id: "stopped", tooltip: "Quit / Stopped", label: "stopped" }
                                      ].map((st) => (
                                        <button 
                                          key={st.id}
                                          type="button"
                                          onClick={() => {
                                            const actionPrefix = st.id === "building" ? "trying to build: " :
                                                                st.id === "breaking" ? "trying to break: " :
                                                                st.id === "stopped" ? "stopped: " : "practicing: ";
                                            const newContent = `${actionPrefix}${text} (Frequency: ${frequency})`;
                                            memoryService.upsertMemory(item.id, newContent, "personal", undefined, ["habit"], "Habits");
                                            loadHabits();
                                          }}
                                          className={`text-[7px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                                            action === st.id 
                                              ? "bg-natural-heading text-white shadow-sm" 
                                              : "bg-natural-sub/40 text-natural-muted hover:bg-natural-sub"
                                          }`}
                                          title={st.tooltip}
                                        >
                                          {st.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="flex flex-col items-center pt-8 gap-4">
          {demographicsError && (
            <p className="text-xs text-red-500 font-bold">{demographicsError}</p>
          )}
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-natural-heading text-natural-bg px-12 py-5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] hover:scale-105 transition-all shadow-2xl flex items-center gap-3 disabled:opacity-50"
          >
            {isSaving ? "Safeguarding..." : "Seal Identity"}
            <Shield size={16} />
          </button>
      </div>
    </div>
  );
}
