import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, Target, Save, CheckCircle2, ChevronRight, AlertCircle, Pencil, Check, X } from "lucide-react";
import { memoryService, Memory } from "../services/memoryService";

export default function UserProfile() {
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Structured State
  const [demographics, setDemographics] = useState({ 
    age: "", 
    profession: "", 
    location: "",
    relationship: "",
    children: ""
  });
  const [history, setHistory] = useState("");
  const [shortTerm, setShortTerm] = useState("");
  const [longTerm, setLongTerm] = useState("");

  const [personalError, setPersonalError] = useState<string | null>(null);
  const [goalError, setGoalError] = useState<string | null>(null);
  
  const [isEditingDemographics, setIsEditingDemographics] = useState(false);
  const [isEditingPast, setIsEditingPast] = useState(false);
  const [isEditingFuture, setIsEditingFuture] = useState(false);

  // Archetypes for Demo
  const ARCHETYPES = [
    {
      name: "The Pivoter",
      demo: {
        demographics: { age: "32", profession: "Tech Sales", location: "Chicago, IL", relationship: "Single", children: "None" },
        history: "Ten years in high-pressure SaaS sales. Achieved financial stability but felt a profound erosion of soul. Recent burnout led to a three-month hiatus. Always loved woodworking but kept it as a weekend distraction.",
        shortTerm: "Launch an Etsy shop for hand-carved kitchenware and secure a part-time consultancy gig to cover base costs.",
        longTerm: "Open a physical workshop/café community space where I can teach and create full-time."
      }
    },
    {
      name: "The Balancing Act",
      demo: {
        demographics: { age: "38", profession: "Systems Architect", location: "Seattle, WA", relationship: "Married", children: "2 young kids" },
        history: "Grew up in a low-income household which fueled an intense drive for security. Reached senior leadership early. Now struggling with the 'presence tax'—being physically home but mentally at the office.",
        shortTerm: "Establish strict 'digital sunset' at 6 PM and delegate three major project components to junior leads.",
        longTerm: "Shift into a high-level advisory role or fractional CTO work to reclaim 20 hours a week for family and health."
      }
    },
    {
      name: "The Global Nomad",
      demo: {
        demographics: { age: "24", profession: "Graphic Designer", location: "Lisbon, Portugal", relationship: "In a relationship (long distance)", children: "None" },
        history: "Finished university during the pandemic. Felt cheated out of 'real world' experience. Sold everything and moved abroad six months ago. Living out of a suitcase but feeling more alive than ever.",
        shortTerm: "Stabilize monthly recurring revenue to $4k through retainer clients to stop the 'survival mode' anxiety.",
        longTerm: "Build a location-independent creative agency that employs other digital nomads and funds social impact projects."
      }
    }
  ];

  const applyArchetype = (archetype: typeof ARCHETYPES[0]) => {
    setDemographics(archetype.demo.demographics);
    setHistory(archetype.demo.history);
    setShortTerm(archetype.demo.shortTerm);
    setLongTerm(archetype.demo.longTerm);
    setPersonalError(null);
    setGoalError(null);
  };

  useEffect(() => {
    const memories = memoryService.getMemories();
    const personal = memories.find(m => m.category === "personal")?.content || "";
    const goal = memories.find(m => m.category === "goal")?.content || "";

    // Parse Demographics & History from personal
    const ageMatch = personal.match(/Age: (.*)/);
    const profMatch = personal.match(/Profession: (.*)/);
    const locMatch = personal.match(/Location: (.*)/);
    const relMatch = personal.match(/Relationship: (.*)/);
    const childMatch = personal.match(/Children: (.*)/);
    
    // Improved history extraction: skip all metadata lines
    const historyPart = personal.split("[HISTORY]")?.[1]?.trim() || 
                       personal.replace(/Age:.*\n|Profession:.*\n|Location:.*\n|Relationship:.*\n|Children:.*\n/g, "").trim();

    setDemographics({
      age: ageMatch ? ageMatch[1] : "",
      profession: profMatch ? profMatch[1] : "",
      location: locMatch ? locMatch[1] : "",
      relationship: relMatch ? relMatch[1] : "",
      children: childMatch ? childMatch[1] : ""
    });
    setHistory(historyPart);

    // Parse Short & Long term from goal
    const shortMatch = goal.split("[LONG-TERM]")?.[0]?.replace("[SHORT-TERM]", "")?.trim() || "";
    const longMatch = goal.split("[LONG-TERM]")?.[1]?.trim() || "";
    
    setShortTerm(shortMatch || (goal && !goal.includes("[LONG-TERM]") ? goal : ""));
    setLongTerm(longMatch);
  }, []);

  const handleSave = () => {
    let hasError = false;
    
    if (history.trim().length < 5) {
      setPersonalError(`Please share a bit more about your landscape.`);
      hasError = true;
    } else {
      setPersonalError(null);
    }

    if (shortTerm.trim().length < 5 && longTerm.trim().length < 5) {
      setGoalError(`Please define your intentions.`);
      hasError = true;
    } else {
      setGoalError(null);
    }

    if (hasError) return;

    setIsSaving(true);
    
    const personalContent = `Age: ${demographics.age}\nProfession: ${demographics.profession}\nLocation: ${demographics.location}\nRelationship: ${demographics.relationship}\nChildren: ${demographics.children}\n\n[HISTORY]\n${history}`;
    const goalContent = `[SHORT-TERM]\n${shortTerm}\n\n[LONG-TERM]\n${longTerm}`;

    const memories = memoryService.getMemories();
    const personalId = memories.find(m => m.category === "personal")?.id || Math.random().toString(36).substr(2, 9);
    const goalId = memories.find(m => m.category === "goal")?.id || Math.random().toString(36).substr(2, 9);

    memoryService.upsertMemory(personalId, personalContent, "personal");
    memoryService.upsertMemory(goalId, goalContent, "goal");

    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      setIsEditingDemographics(false);
      setIsEditingPast(false);
      setIsEditingFuture(false);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 800);
  };

  return (
    <div className="space-y-12 pb-20">
      <header className="space-y-6 py-8 border-b border-natural-border">
        <div className="space-y-2">
          <h2 className="text-5xl md:text-6xl serif text-natural-heading italic">Your Foundation</h2>
          <p className="max-w-2xl text-natural-muted uppercase tracking-widest text-[10px] font-bold leading-relaxed">
            Refine the core truths Pathfinder uses to guide your journey. Consistency leads to piercing insight.
          </p>
        </div>

        {/* Demo Archetypes */}
        <div className="pt-4 flex flex-wrap items-center gap-4">
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-natural-muted/60">Demo Shifters:</span>
          {ARCHETYPES.map((arch) => (
            <button
              key={arch.name}
              onClick={() => applyArchetype(arch)}
              className="px-4 py-2 bg-natural-sub/50 border border-natural-border rounded-full text-[10px] font-bold text-natural-muted hover:border-natural-clay hover:text-natural-clay transition-all hover:bg-white"
            >
              {arch.name}
            </button>
          ))}
          <button 
            onClick={() => {
              setDemographics({ age: "", profession: "", location: "", relationship: "", children: "" });
              setHistory("");
              setShortTerm("");
              setLongTerm("");
            }}
            className="px-4 py-2 text-[10px] font-bold text-red-400 hover:text-red-600 transition-colors"
          >
            Reset
          </button>
        </div>
      </header>

      <div className="space-y-12">
        {/* Section 1: Identity & Demographics */}
        <section className="space-y-8">
          <div className="flex justify-between items-end">
            <div className="flex items-center gap-4 text-natural-clay">
              <div className="p-3 bg-natural-clay/10 rounded-2xl">
                <User size={24} />
              </div>
              <div>
                <h3 className="text-xl serif text-natural-heading">Identity Profile</h3>
                <p className="text-[10px] uppercase tracking-widest font-bold text-natural-muted">Age, Place & Purpose</p>
              </div>
            </div>
            {!isEditingDemographics && (
              <button 
                onClick={() => setIsEditingDemographics(true)}
                className="p-2 hover:bg-natural-clay/10 rounded-xl text-natural-clay transition-colors flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
              >
                <Pencil size={14} /> Update Profile
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className={`card-natural p-6 space-y-3 transition-all ${isEditingDemographics ? "ring-2 ring-natural-clay/20 bg-white" : "bg-white/50"}`}>
              <div className="flex justify-between items-center">
                <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted italic serif">Age</label>
                {!isEditingDemographics && demographics.age && <Check size={10} className="text-natural-sage" />}
              </div>
              {isEditingDemographics ? (
                <input 
                  type="text"
                  className="w-full bg-transparent border-none p-0 focus:ring-0 text-xl serif text-natural-heading"
                  value={demographics.age}
                  onChange={e => setDemographics(prev => ({ ...prev, age: e.target.value }))}
                  placeholder="e.g. 28"
                  autoFocus
                />
              ) : (
                <p className="text-xl serif text-natural-heading min-h-[28px]">{demographics.age || <span className="text-natural-muted/20 italic">...</span>}</p>
              )}
            </div>
            <div className={`card-natural p-6 space-y-3 transition-all ${isEditingDemographics ? "ring-2 ring-natural-clay/20 bg-white" : "bg-white/50"}`}>
              <div className="flex justify-between items-center">
                <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted italic serif">Location</label>
                {!isEditingDemographics && demographics.location && <Check size={10} className="text-natural-sage" />}
              </div>
              {isEditingDemographics ? (
                <input 
                  type="text"
                  className="w-full bg-transparent border-none p-0 focus:ring-0 text-xl serif text-natural-heading"
                  value={demographics.location}
                  onChange={e => setDemographics(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="City, Country"
                />
              ) : (
                <p className="text-xl serif text-natural-heading min-h-[28px]">{demographics.location || <span className="text-natural-muted/20 italic">...</span>}</p>
              )}
            </div>
            <div className={`card-natural p-6 space-y-3 transition-all ${isEditingDemographics ? "ring-2 ring-natural-clay/20 bg-white" : "bg-white/50"}`}>
              <div className="flex justify-between items-center">
                <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted italic serif">Focus / Profession</label>
                {!isEditingDemographics && demographics.profession && <Check size={10} className="text-natural-sage" />}
              </div>
              {isEditingDemographics ? (
                <input 
                  type="text"
                  className="w-full bg-transparent border-none p-0 focus:ring-0 text-xl serif text-natural-heading"
                  value={demographics.profession}
                  onChange={e => setDemographics(prev => ({ ...prev, profession: e.target.value }))}
                  placeholder="e.g. Architect"
                />
              ) : (
                <p className="text-xl serif text-natural-heading min-h-[28px]">{demographics.profession || <span className="text-natural-muted/20 italic">...</span>}</p>
              )}
            </div>
            <div className={`card-natural p-6 space-y-3 transition-all ${isEditingDemographics ? "ring-2 ring-natural-clay/20 bg-white" : "bg-white/50"}`}>
              <div className="flex justify-between items-center">
                <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted italic serif">Relationship Status</label>
                {!isEditingDemographics && demographics.relationship && <Check size={10} className="text-natural-sage" />}
              </div>
              {isEditingDemographics ? (
                <input 
                  type="text"
                  className="w-full bg-transparent border-none p-0 focus:ring-0 text-xl serif text-natural-heading"
                  value={demographics.relationship}
                  onChange={e => setDemographics(prev => ({ ...prev, relationship: e.target.value }))}
                  placeholder="Married, Single, etc."
                />
              ) : (
                <p className="text-xl serif text-natural-heading min-h-[28px]">{demographics.relationship || <span className="text-natural-muted/20 italic">...</span>}</p>
              )}
            </div>
            <div className={`card-natural p-6 space-y-3 transition-all ${isEditingDemographics ? "ring-2 ring-natural-clay/20 bg-white" : "bg-white/50"}`}>
              <div className="flex justify-between items-center">
                <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted italic serif">Dependents / Children</label>
                {!isEditingDemographics && demographics.children && <Check size={10} className="text-natural-sage" />}
              </div>
              {isEditingDemographics ? (
                <input 
                  type="text"
                  className="w-full bg-transparent border-none p-0 focus:ring-0 text-xl serif text-natural-heading"
                  value={demographics.children}
                  onChange={e => setDemographics(prev => ({ ...prev, children: e.target.value }))}
                  placeholder="e.g. 2 children"
                />
              ) : (
                <p className="text-xl serif text-natural-heading min-h-[28px]">{demographics.children || <span className="text-natural-muted/20 italic">...</span>}</p>
              )}
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Section 2: The Past (History) */}
          <section className="space-y-6 group">
            <div className="flex justify-between items-end">
              <div className="flex items-center gap-4 text-natural-clay">
                <div className="p-3 bg-natural-clay/10 rounded-2xl">
                  <ChevronRight size={24} className="rotate-180" />
                </div>
                <div>
                  <h3 className="text-xl serif text-natural-heading">The Past</h3>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-natural-muted">Significant history & defining events</p>
                </div>
              </div>
              {!isEditingPast && (
                <button 
                  onClick={() => setIsEditingPast(true)}
                  className="p-2 hover:bg-natural-clay/10 rounded-xl text-natural-clay transition-colors flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
                >
                  <Pencil size={14} /> Refine History
                </button>
              )}
            </div>
            
            <div 
              className={`
                card-natural p-0 overflow-hidden transition-all relative min-h-80
                ${personalError ? "border-red-200 bg-red-50/10" : ""}
                ${isEditingPast ? "ring-2 ring-natural-clay/10" : ""}
              `}
            >
              {isEditingPast ? (
                <textarea
                  className="w-full h-80 p-8 bg-transparent border-none focus:ring-0 text-natural-heading serif text-lg leading-relaxed placeholder:text-natural-muted/30 resize-none"
                  value={history}
                  onChange={e => {
                    setPersonalError(null);
                    setHistory(e.target.value);
                  }}
                  placeholder="What significant life events brought you to this moment?"
                />
              ) : (
                <div onClick={() => setIsEditingPast(true)} className="p-8 h-80 overflow-y-auto serif text-lg text-natural-heading leading-relaxed whitespace-pre-wrap opacity-90 hover:opacity-100 transition-opacity cursor-pointer">
                  {history || <span className="text-natural-muted/30 italic">No history defined. Sharing your past helps Pathfinder recognize patterns in your present.</span>}
                </div>
              )}
            </div>
          </section>

          {/* Section 3: Future Intentions */}
          <section className="space-y-6 group">
            <div className="flex justify-between items-end">
              <div className="flex items-center gap-4 text-natural-sage">
                <div className="p-3 bg-natural-sage/10 rounded-2xl">
                  <Target size={24} />
                </div>
                <div>
                  <h3 className="text-xl serif text-natural-heading">Future Intentions</h3>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-natural-muted">Short and long-term vision</p>
                </div>
              </div>
              {!isEditingFuture && (
                <button 
                  onClick={() => setIsEditingFuture(true)}
                  className="p-2 hover:bg-natural-sage/10 rounded-xl text-natural-sage transition-colors flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
                >
                  <Pencil size={14} /> Adjust Vision
                </button>
              )}
            </div>
            
            <div 
              className={`
                card-natural p-0 overflow-hidden transition-all relative min-h-[420px]
                ${goalError ? "border-red-200 bg-red-50/10" : ""}
                ${isEditingFuture ? "ring-2 ring-natural-sage/10" : ""}
              `}
            >
              <div className="flex flex-col h-full divide-y divide-natural-border">
                {/* Short Term */}
                <div className="p-8 space-y-4">
                  <label className="text-[9px] uppercase tracking-widest font-black text-natural-sage block">Short-Term (3-6 Months)</label>
                  {isEditingFuture ? (
                    <textarea
                      className="w-full h-32 bg-transparent border-none p-0 focus:ring-0 text-natural-heading serif text-lg leading-relaxed placeholder:text-natural-muted/30 resize-none"
                      value={shortTerm}
                      onChange={e => {
                        setGoalError(null);
                        setShortTerm(e.target.value);
                      }}
                      placeholder="What is your immediate focus?"
                    />
                  ) : (
                    <p className="serif text-lg text-natural-heading leading-relaxed h-32 overflow-y-auto whitespace-pre-wrap">{shortTerm || "Not defined"}</p>
                  )}
                </div>
                {/* Long Term */}
                <div className="p-8 space-y-4">
                  <label className="text-[9px] uppercase tracking-widest font-black text-natural-sage block">Long-Term (1-5 Years)</label>
                  {isEditingFuture ? (
                    <textarea
                      className="w-full h-32 bg-transparent border-none p-0 focus:ring-0 text-natural-heading serif text-lg leading-relaxed placeholder:text-natural-muted/30 resize-none"
                      value={longTerm}
                      onChange={e => {
                        setGoalError(null);
                        setLongTerm(e.target.value);
                      }}
                      placeholder="Where do you see yourself in the distant horizon?"
                    />
                  ) : (
                    <p className="serif text-lg text-natural-heading leading-relaxed h-32 overflow-y-auto whitespace-pre-wrap">{longTerm || "Not defined"}</p>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Floating Save Action */}
      <div className="fixed bottom-20 right-8 md:bottom-12 md:right-12 z-40">
        <AnimatePresence>
          {showSuccess && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="absolute bottom-full right-0 mb-4 bg-natural-sage text-white px-6 py-3 rounded-2xl flex items-center gap-3 shadow-xl shadow-natural-sage/20 whitespace-nowrap"
            >
              <CheckCircle2 size={18} />
              <span className="text-xs font-bold uppercase tracking-widest">Grounding Updated</span>
            </motion.div>
          )}
        </AnimatePresence>
        
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`
            flex items-center gap-3 px-8 py-4 rounded-full text-sm font-bold uppercase tracking-widest shadow-2xl transition-all hover:scale-105 active:scale-95
            ${isSaving ? "bg-natural-muted cursor-not-allowed" : "bg-natural-heading text-white hover:bg-natural-text active:bg-black"}
          `}
        >
          {isSaving ? (
            <>Refining...</>
          ) : (
            <><Save size={18} /> Update Foundation</>
          )}
        </button>
      </div>

      {/* Advice Section */}
      <div className="pt-8">
        <div className="bg-natural-sub/30 border border-natural-border p-8 rounded-[40px] flex gap-6">
          <div className="hidden md:block p-4 bg-white rounded-full self-start shadow-sm">
            <AlertCircle className="text-natural-muted" size={24} />
          </div>
          <div className="space-y-4">
            <h4 className="text-lg serif text-natural-heading">A Note on Memory</h4>
            <p className="text-natural-muted leading-relaxed text-sm">
              Pathfinder doesn't just store these as static text. It uses them to build a dynamic profile of your "frequency". 
              When you edit these, your mentor's subsequent advice will immediately adjust to the new context. 
              Be radical with your honesty here—the more accurate the Foundation, the more piercing the guidance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
