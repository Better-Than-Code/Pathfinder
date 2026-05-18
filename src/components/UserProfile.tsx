import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, Target, Save, CheckCircle2, ChevronRight, AlertCircle, Pencil, Check, X, Shield, Users, Heart, Bookmark, MessageSquare, Sparkles, Plus, Clock, Trash2 } from "lucide-react";
import { memoryService, Memory } from "../services/memoryService";
import { socialService, Person, PersonTag } from "../services/socialService";

export default function UserProfile() {
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Structured State
  const [demographics, setDemographics] = useState({ 
    age: "", 
    profession: "", 
    location: "",
    relationship: "",
    spouseName: "",
    spouseRole: "",
    hasChildren: false,
    childrenCount: "",
    coreValues: ""
  });
  const [childrenList, setChildrenList] = useState<{name: string, age: string}[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [newPerson, setNewPerson] = useState<Omit<Person, "id" | "mentionCount">>({
    name: "",
    tag: "friend",
    yearsKnown: 0,
    frequency: 5,
    importance: 5,
    context: "",
    roleInLife: ""
  });
  
  const [isAddingPerson, setIsAddingPerson] = useState(false);
  const [history, setHistory] = useState("");
  const [shortTerm, setShortTerm] = useState("");
  const [longTerm, setLongTerm] = useState("");

  const [activeTab, setActiveTab] = useState<'individual' | 'social' | 'vision'>('individual');
  
  const [personalError, setPersonalError] = useState<string | null>(null);
  const [goalError, setGoalError] = useState<string | null>(null);
  
  const [isEditingDemographics, setIsEditingDemographics] = useState(false);
  const [isEditingRelationships, setIsEditingRelationships] = useState(false);
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [isEditingPast, setIsEditingPast] = useState(false);
  const [isEditingFuture, setIsEditingFuture] = useState(false);

  useEffect(() => {
    const memories = memoryService.getMemories();
    const personal = memories.find(m => m.category === "personal")?.content || "";
    const goal = memories.find(m => m.category === "goal")?.content || "";

    // Parse Demographics & History from personal
    const ageMatch = personal.match(/Age: (.*)/);
    const profMatch = personal.match(/Profession: (.*)/);
    const locMatch = personal.match(/Location: (.*)/);
    const relMatch = personal.match(/Relationship: (.*)/);
    
    // Structured Data Parsing
    const spouseNameMatch = personal.match(/SpouseName: (.*)/);
    const spouseRoleMatch = personal.match(/SpouseRole: (.*)/);
    const hasChildrenMatch = personal.match(/HasChildren: (.*)/);
    const childrenCountMatch = personal.match(/ChildrenCount: (.*)/);
    const childrenListMatch = personal.match(/ChildrenList: \[(.*)\]/);
    
    const coreValuesMatch = personal.match(/CoreValues: (.*)/);
    
    // Improved history extraction: skip all metadata lines
    const historyPart = personal.split("[HISTORY]")?.[1]?.trim() || 
                       personal.replace(/Age:.*\n|Profession:.*\n|Location:.*\n|Relationship:.*\n|SpouseName:.*\n|SpouseRole:.*\n|HasChildren:.*\n|ChildrenCount:.*\n|ChildrenList:.*\n|CoreValues:.*\n/g, "").trim();

    setDemographics({
      age: ageMatch ? ageMatch[1] : "",
      profession: profMatch ? profMatch[1] : "",
      location: locMatch ? locMatch[1] : "",
      relationship: relMatch ? relMatch[1] : "",
      spouseName: spouseNameMatch ? spouseNameMatch[1] : "",
      spouseRole: spouseRoleMatch ? spouseRoleMatch[1] : "",
      hasChildren: hasChildrenMatch ? hasChildrenMatch[1] === "true" : false,
      childrenCount: childrenCountMatch ? childrenCountMatch[1] : "",
      coreValues: coreValuesMatch ? coreValuesMatch[1] : ""
    });

    if (childrenListMatch) {
      try {
        setChildrenList(JSON.parse(`[${childrenListMatch[1]}]`));
      } catch (e) {
        setChildrenList([]);
      }
    }

    setHistory(historyPart);

    // Parse Short & Long term from goal
    const shortMatch = goal.split("[LONG-TERM]")?.[0]?.replace("[SHORT-TERM]", "")?.trim() || "";
    const longMatch = goal.split("[LONG-TERM]")?.[1]?.trim() || "";
    
    setShortTerm(shortMatch || (goal && !goal.includes("[LONG-TERM]") ? goal : ""));
    setLongTerm(longMatch);

    setPeople(socialService.getPeople());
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
    
    // Gather social landscape for memory
    const socialString = people.map(p => `${p.name} (${p.tag}, ${p.roleInLife || ""}, ${p.context || ""})`).join("; ");

    const personalContent = `Age: ${demographics.age}\nProfession: ${demographics.profession}\nLocation: ${demographics.location}\nRelationship: ${demographics.relationship}\nSpouseName: ${demographics.spouseName}\nSpouseRole: ${demographics.spouseRole}\nHasChildren: ${demographics.hasChildren}\nChildrenCount: ${demographics.childrenCount}\nChildrenList: ${JSON.stringify(childrenList)}\nCoreValues: ${demographics.coreValues}\nSocialLandscape: ${socialString}\n\n[HISTORY]\n${history}`;
    const goalContent = `[SHORT-TERM]\n${shortTerm}\n\n[LONG-TERM]\n${longTerm}`;

    const memories = memoryService.getMemories();
    const personalId = memories.find(m => m.category === "personal")?.id || Math.random().toString(36).substr(2, 9);
    const goalId = memories.find(m => m.category === "goal")?.id || Math.random().toString(36).substr(2, 9);

    memoryService.upsertMemory(personalId, personalContent, "personal");
    memoryService.upsertMemory(goalId, goalContent, "goal");
    socialService.savePeople(people);

    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      setIsEditingDemographics(false);
      setIsEditingRelationships(false);
      setIsEditingPast(false);
      setIsEditingFuture(false);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 800);
  };

  const addChild = () => setChildrenList([...childrenList, { name: "", age: "" }]);
  const removeChild = (index: number) => setChildrenList(childrenList.filter((_, i) => i !== index));
  const updateChild = (index: number, field: "name" | "age", value: string) => {
    const newList = [...childrenList];
    newList[index][field] = value;
    setChildrenList(newList);
  };

  return (
    <div className="space-y-16 pb-24">
      <header className="space-y-6 pt-4 pb-12 border-b border-natural-border/40">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-natural-clay">
            <Shield size={14} className="fill-current/10" />
            <span className="text-[10px] uppercase tracking-[0.3em] font-black">Identity Vault</span>
          </div>
          <h2 className="text-6xl md:text-7xl serif text-natural-heading italic leading-tight">Foundation</h2>
          <p className="max-w-xl text-natural-muted text-xs leading-relaxed opacity-80">
            This is your private core—the fundamental truths that ground your mentorship. 
            These memories are immutable anchors for your Path.
          </p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-white/50 p-1 rounded-full w-fit border border-natural-border/40">
          {(['individual', 'social', 'vision'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab 
                  ? "bg-natural-heading text-white shadow-lg" 
                  : "text-natural-muted hover:text-natural-heading"
              }`}
            >
              {tab === 'individual' ? 'Individual Landscape' : tab === 'social' ? 'Social Tapestry' : 'Vision & Horizon'}
            </button>
          ))}
        </div>
      </header>

      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'individual' && (
               <div className="max-w-3xl">
                <section className="space-y-6">
                  <div className="flex justify-between items-center group">
                    <h3 className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-muted">The Individual</h3>
                    <button 
                      onClick={() => setIsEditingDemographics(!isEditingDemographics)}
                      className="text-[10px] font-black uppercase text-natural-clay opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                    >
                      {isEditingDemographics ? <X size={12}/> : <Pencil size={12} />} {isEditingDemographics ? "Cancel" : "Refine"}
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className={`card-natural p-6 transition-all duration-500 ${isEditingDemographics ? "ring-2 ring-natural-clay/20 bg-white shadow-xl" : "bg-white/50"}`}>
                      <div className="space-y-6">
                        {/* Age */}
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-widest font-bold text-natural-muted/60">Chronicle (Age)</label>
                          {isEditingDemographics ? (
                            <input 
                              type="text"
                              className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading"
                              value={demographics.age}
                              onChange={e => setDemographics(prev => ({ ...prev, age: e.target.value }))}
                              placeholder="e.g. 34"
                            />
                          ) : (
                            <p className="text-xl serif text-natural-heading">{demographics.age || <span className="text-natural-muted/20">...</span>}</p>
                          )}
                        </div>
                        
                        {/* Location */}
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-widest font-bold text-natural-muted/60">Current Meridian (Location)</label>
                          {isEditingDemographics ? (
                            <input 
                              type="text"
                              className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading"
                              value={demographics.location}
                              onChange={e => setDemographics(prev => ({ ...prev, location: e.target.value }))}
                              placeholder="e.g. Kyoto, Japan"
                            />
                          ) : (
                            <p className="text-xl serif text-natural-heading">{demographics.location || <span className="text-natural-muted/20">...</span>}</p>
                          )}
                        </div>

                        {/* Profession */}
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-widest font-bold text-natural-muted/60">Lifework (Profession)</label>
                          {isEditingDemographics ? (
                            <input 
                              type="text"
                              className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading"
                              value={demographics.profession}
                              onChange={e => setDemographics(prev => ({ ...prev, profession: e.target.value }))}
                              placeholder="e.g. Independent Craft"
                            />
                          ) : (
                            <p className="text-xl serif text-natural-heading">{demographics.profession || <span className="text-natural-muted/20">...</span>}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Section 3: Core Values / Unyielding Principles */}
                <section className="space-y-4 pt-4">
                  <div className="flex justify-between items-center group">
                    <h3 className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-muted">Unyielding Principles</h3>
                  </div>
                  <div className={`card-natural p-8 transition-all duration-500 bg-natural-heading text-white/90 selection:bg-white/20 select-none`}>
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <Sparkles size={10} className="text-natural-sage" />
                          <label className="text-[8px] uppercase tracking-[0.3em] font-black text-white/40">The Compass</label>
                        </div>
                        {isEditingDemographics ? (
                          <textarea 
                            className="w-full bg-white/5 border border-white/10 p-4 focus:outline-none focus:border-natural-sage rounded-2xl text-[10px] text-white resize-none h-32 placeholder:text-white/20 font-bold uppercase tracking-widest"
                            value={demographics.coreValues}
                            onChange={e => setDemographics(prev => ({ ...prev, coreValues: e.target.value }))}
                            placeholder="What values are non-negotiable? Integrity? Freedom? Service? List your core pillars..."
                          />
                        ) : (
                          <p className="text-xs uppercase tracking-[0.1em] font-black leading-loose text-center py-4">
                            {demographics.coreValues || "DEFINE YOUR CORE VALUES TO ANCHOR YOUR MENTOR"}
                          </p>
                        )}
                      </div>
                  </div>
                </section>
               </div>
            )}
            {activeTab === 'social' && (
               <div className="max-w-3xl space-y-12">
                <section className="space-y-6">
                  <div className="flex justify-between items-center group">
                    <h3 className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-muted">The Tapestry</h3>
                    <button 
                      onClick={() => setIsEditingRelationships(!isEditingRelationships)}
                      className="text-[10px] font-black uppercase text-natural-clay opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                    >
                      {isEditingRelationships ? <X size={12}/> : <Pencil size={12} />} {isEditingRelationships ? "Cancel" : "Refine"}
                    </button> 
                  </div>

                  <div className="space-y-4">
                    <div className={`card-natural p-8 transition-all duration-500 ${isEditingRelationships ? "ring-2 ring-natural-clay/20 bg-white shadow-xl" : "bg-white/50"}`}>
                      <div className="space-y-8">
                        {/* Relationship */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Heart size={10} className="text-natural-clay" />
                            <label className="text-[9px] uppercase tracking-widest font-bold text-natural-muted/60">Partner (Anchor)</label>
                          </div>
                          {isEditingRelationships ? (
                            <div className="space-y-4">
                              <input 
                                type="text"
                                className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading"
                                value={demographics.relationship}
                                onChange={e => setDemographics(prev => ({ ...prev, relationship: e.target.value }))}
                                placeholder="Married, Partnership, etc."
                              />
                              <div className="space-y-2">
                                <input 
                                  type="text"
                                  placeholder="Partner Name"
                                  className="w-full bg-natural-sub/30 border border-natural-border p-2 focus:outline-none focus:border-natural-clay rounded-xl text-xs"
                                  value={demographics.spouseName}
                                  onChange={e => setDemographics(prev => ({ ...prev, spouseName: e.target.value }))}
                                />
                                <textarea 
                                  className="w-full bg-natural-sub/30 border border-natural-border p-3 focus:outline-none focus:border-natural-clay rounded-xl text-[10px] text-natural-text resize-none h-20 placeholder:italic"
                                  value={demographics.spouseRole}
                                  onChange={e => setDemographics(prev => ({ ...prev, spouseRole: e.target.value }))}
                                  placeholder="Their role in your life, nature of the bond..."
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-xl serif text-natural-heading">{demographics.relationship || <span className="text-natural-muted/20 italic">Unspecified</span>}</p>
                              {demographics.spouseName && (
                                <div className="bg-natural-clay/5 p-3 rounded-xl border border-natural-clay/10">
                                  <p className="text-xs font-bold text-natural-clay">{demographics.spouseName}</p>
                                  {demographics.spouseRole && <p className="text-[11px] leading-relaxed text-natural-muted italic mt-1">{demographics.spouseRole}</p>}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Children */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Users size={10} className="text-natural-clay" />
                            <label className="text-[9px] uppercase tracking-widest font-bold text-natural-muted/60">Descendants (Legacy)</label>
                          </div>
                          {isEditingRelationships ? (
                            <div className="space-y-4">
                              <div className="flex items-center gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input 
                                    type="checkbox"
                                    className="accent-natural-clay"
                                    checked={demographics.hasChildren}
                                    onChange={e => setDemographics(prev => ({ ...prev, hasChildren: e.target.checked }))}
                                  />
                                  <span className="text-[10px] uppercase font-bold text-natural-muted">Has Children</span>
                                </label>
                                {demographics.hasChildren && (
                                  <input 
                                    type="text"
                                    className="bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-xs w-20"
                                    value={demographics.childrenCount}
                                    onChange={e => setDemographics(prev => ({ ...prev, childrenCount: e.target.value }))}
                                    placeholder="Count"
                                  />
                                )}
                              </div>

                              {demographics.hasChildren && (
                                <div className="space-y-2">
                                  {childrenList.map((child, idx) => (
                                    <div key={`edit-child-${idx}`} className="flex gap-2 items-center bg-natural-sub/30 p-2 rounded-lg border border-natural-border">
                                      <input 
                                        type="text"
                                        placeholder="Name"
                                        className="flex-1 bg-white border border-natural-border p-1.5 rounded text-[10px] outline-none"
                                        value={child.name}
                                        onChange={e => updateChild(idx, "name", e.target.value)}
                                      />
                                      <input 
                                        type="text"
                                        placeholder="Age"
                                        className="w-12 bg-white border border-natural-border p-1.5 rounded text-[10px] outline-none"
                                        value={child.age}
                                        onChange={e => updateChild(idx, "age", e.target.value)}
                                      />
                                      <button onClick={() => removeChild(idx)} className="text-natural-muted hover:text-red-400 p-1">
                                        <Trash2 size={12} />
                                      </button>
                                    </div>
                                  ))}
                                  <button 
                                    onClick={addChild}
                                    className="w-full py-2 border border-dashed border-natural-border rounded-lg text-[10px] font-bold text-natural-muted hover:text-natural-clay hover:bg-white transition-all flex items-center justify-center gap-1"
                                  >
                                    <Plus size={12} /> Add Child Record
                                  </button>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-xl serif text-natural-heading">
                                {demographics.hasChildren ? `${demographics.childrenCount || childrenList.length} Descendants` : <span className="text-natural-muted/20 italic">None or not specified</span>}
                              </p>
                              {childrenList.length > 0 && (
                                <div className="grid grid-cols-1 gap-2">
                                  {childrenList.map((child, idx) => (
                                    <div key={`view-child-${idx}`} className="bg-natural-sage/5 p-2 rounded-lg border border-natural-sage/10 flex justify-between items-center">
                                      <span className="text-[11px] font-bold text-natural-heading">{child.name || "Anonymous Child"}</span>
                                      <span className="text-[9px] text-natural-muted uppercase font-black">{child.age} Years</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Social Root / Structured Social Circle */}
                <section className="space-y-6 pt-6 border-t border-natural-border/30">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Users size={10} className="text-natural-clay" />
                      <label className="text-[9px] uppercase tracking-widest font-bold text-natural-muted/60">Social Landscape (Mentions & Importance)</label>
                    </div>
                    <button 
                      onClick={() => setIsAddingPerson(true)}
                      className="text-[8px] font-black uppercase text-natural-clay bg-natural-clay/10 px-2 py-1 rounded hover:bg-natural-clay/20 transition-all flex items-center gap-1"
                    >
                      <Plus size={10} /> Add Person
                    </button>
                  </div>

                  <AnimatePresence>
                    {isAddingPerson && (
                      <motion.div 
                        key="add-person-form"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-3 bg-natural-sub/30 p-4 rounded-xl border border-natural-border/40 overflow-hidden"
                      >
                        <input 
                          type="text"
                          placeholder="Full Name"
                          className="w-full bg-white border border-natural-border p-2 rounded text-xs focus:ring-1 focus:ring-natural-clay outline-none"
                          value={newPerson.name}
                          onChange={e => setNewPerson(prev => ({ ...prev, name: e.target.value }))}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select 
                            className="bg-white border border-natural-border p-2 rounded text-xs outline-none"
                            value={newPerson.tag}
                            onChange={e => setNewPerson(prev => ({ ...prev, tag: e.target.value as PersonTag }))}
                          >
                            <option value="family">Family</option>
                            <option value="friend">Friend</option>
                            <option value="acquaintance">Acquaintance</option>
                          </select>
                          <input 
                            type="number"
                            placeholder="Years Known"
                            className="bg-white border border-natural-border p-2 rounded text-xs outline-none"
                            value={newPerson.yearsKnown || ""}
                            onChange={e => setNewPerson(prev => ({ ...prev, yearsKnown: parseInt(e.target.value) || 0 }))}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-[7px] uppercase font-black text-natural-muted">Frequency (1-10)</label>
                              <input 
                              type="range" min="1" max="10"
                              className="w-full accent-natural-clay"
                              value={newPerson.frequency}
                              onChange={e => setNewPerson(prev => ({ ...prev, frequency: parseInt(e.target.value) }))}
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[7px] uppercase font-black text-natural-muted">Initial Importance (1-10)</label>
                              <input 
                              type="range" min="1" max="10"
                              className="w-full accent-natural-sage"
                              value={newPerson.importance}
                              onChange={e => setNewPerson(prev => ({ ...prev, importance: parseInt(e.target.value) }))}
                              />
                            </div>
                        </div>
                        <textarea 
                          placeholder="Context / Role in your life..."
                          className="w-full bg-white border border-natural-border p-2 rounded text-[10px] h-16 resize-none outline-none"
                          value={newPerson.context}
                          onChange={e => setNewPerson(prev => ({ ...prev, context: e.target.value }))}
                        />
                        <input 
                          type="text"
                          placeholder="Role in Life (e.g. Mentor, Anchor)..."
                          className="w-full bg-white border border-natural-border p-2 rounded text-[10px] outline-none"
                          value={newPerson.roleInLife || ""}
                          onChange={e => setNewPerson(prev => ({ ...prev, roleInLife: e.target.value }))}
                        />
                        {newPerson.tag === "family" && (
                        <input 
                          type="text"
                          placeholder="Family Role (e.g. Mother, Brother, Spouse)..."
                          className="w-full bg-white border border-natural-border p-2 rounded text-[10px] outline-none"
                          value={newPerson.familyRole || ""}
                          onChange={e => setNewPerson(prev => ({ ...prev, familyRole: e.target.value }))}
                        />
                        )}
                        <div className="flex justify-end gap-2 pt-2">
                          <button onClick={() => setIsAddingPerson(false)} className="text-[9px] font-bold uppercase text-natural-muted hover:text-natural-heading">Cancel</button>
                          <button 
                            onClick={() => {
                              if (!newPerson.name.trim()) return;
                              const p = socialService.addPerson(newPerson);
                              setPeople([...people, p]);
                              
                              const role = newPerson.roleInLife?.toLowerCase() || "";
                              if (role.includes("son") || role.includes("daughter") || role.includes("child")) {
                                setChildrenList([...childrenList, { name: newPerson.name, age: "0" }]);
                              }

                              setIsAddingPerson(false);
                              setNewPerson({ name: "", tag: "friend", yearsKnown: 0, frequency: 5, importance: 5, context: "", roleInLife: "" });
                            }}
                            className="text-[9px] font-bold uppercase py-1.5 px-4 bg-natural-clay text-white rounded hover:brightness-110"
                          >
                            Save Connection
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="space-y-3">
                    {people.length === 0 && !isAddingPerson && (
                      <p className="text-[10px] italic text-natural-muted/40 text-center py-4 border border-dashed border-natural-border rounded-xl">No connections defined yet. Start building your social landscape.</p>
                    )}
                    {[...people].sort((a, b) => b.importance - a.importance).map((person) => (
                      <div key={person.id || person.name} className="flex flex-col">
                        <div className="flex items-center gap-4 group">
                          <div className={`w-1 rounded-full self-stretch ${
                            person.tag === "family" ? "bg-natural-clay" : 
                            person.tag === "friend" ? "bg-natural-sage" : 
                            "bg-natural-muted/30"
                          }`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-center mb-1">
                              <h4 className="text-xs serif font-bold text-natural-heading truncate flex items-center gap-2">
                                {person.name}
                                <span className={`text-[7px] uppercase tracking-tighter px-1 rounded ${
                                  person.tag === "family" ? "bg-natural-clay/10 text-natural-clay" : 
                                  person.tag === "friend" ? "bg-natural-sage/10 text-natural-sage" : 
                                  "bg-natural-muted/10 text-natural-muted"
                                }`}>
                                  {person.tag}
                                </span>
                              </h4>
                              <span className="text-[8px] font-bold text-natural-muted uppercase tabular-nums">
                                {person.yearsKnown}Y Known • {person.mentionCount} Mentions
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-natural-sub/50 rounded-full overflow-hidden shadow-inner">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(person.importance / 10) * 100}%` }}
                                  className={`h-full transition-colors duration-500 shadow-[0_0_8px_rgba(0,0,0,0.1)] ${
                                    person.importance > 8.5 ? "bg-natural-clay shadow-natural-clay/20" :
                                    person.importance > 6.5 ? "bg-natural-sage shadow-natural-sage/20" :
                                    person.importance > 4 ? "bg-natural-muted shadow-natural-muted/20" :
                                    "bg-natural-border"
                                  }`}
                                />
                              </div>
                              <span className="text-[8px] font-black text-natural-muted/60 flex items-center gap-1">
                                {person.importance > 8 && <Heart size={8} className="text-natural-clay fill-current" />}
                                {person.importance.toFixed(1)}
                              </span>
                            </div>
                            {person.context && <p className="text-[9px] italic text-natural-muted/70 mt-1.5 truncate group-hover:whitespace-normal group-hover:overflow-visible group-hover:line-clamp-none transition-all">{person.context}</p>}
                            {person.relationshipGoals && <p className="text-[9px] text-natural-clay mt-1.5 font-medium truncate group-hover:whitespace-normal group-hover:overflow-visible group-hover:line-clamp-none transition-all">Goal: {person.relationshipGoals}</p>}
                          </div>
                          <button 
                            onClick={() => setEditingPersonId(editingPersonId === person.id ? null : person.id)}
                            className="text-natural-muted/20 hover:text-natural-clay transition-all p-1"
                          >
                            <Pencil size={12} />
                          </button>
                          <button 
                            onClick={() => {
                              socialService.deletePerson(person.id);
                              setPeople(people.filter(p => p.id !== person.id));
                            }}
                            className="text-natural-muted/20 hover:text-red-400 p-1"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                          {editingPersonId === person.id && (
                            <div className="mt-2 p-4 bg-natural-sub/30 rounded-lg space-y-2 border border-natural-border">
                              <input 
                                type="text"
                                className="w-full bg-white border border-natural-border p-2 rounded text-xs"
                                value={person.roleInLife || ""}
                                onChange={e => {
                                  const updated = { ...person, roleInLife: e.target.value };
                                  socialService.updatePerson(person.id, updated);
                                  setPeople(people.map(p => p.id === person.id ? updated : p));
                                }}
                                placeholder="Role in Life (e.g. Mentor)..."
                              />
                              {person.tag === "family" && (
                                <input 
                                  type="text"
                                  className="w-full bg-white border border-natural-border p-2 rounded text-xs"
                                  value={person.familyRole || ""}
                                  onChange={e => {
                                    const updated = { ...person, familyRole: e.target.value };
                                    socialService.updatePerson(person.id, updated);
                                    setPeople(people.map(p => p.id === person.id ? updated : p));
                                  }}
                                  placeholder="Family Role (e.g. Mother)..."
                                />
                              )}
                              <input 
                                type="text"
                                className="w-full bg-white border border-natural-border p-2 rounded text-xs"
                                value={person.relationshipGoals || ""}
                                onChange={e => {
                                  const updated = { ...person, relationshipGoals: e.target.value };
                                  socialService.updatePerson(person.id, updated);
                                  setPeople(people.map(p => p.id === person.id ? updated : p));
                                }}
                                placeholder="Relationship Goal (e.g. Deepen bond)..."
                              />
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                </section>
               </div>
            )}
            {activeTab === 'vision' && (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                 {/* Past section content */}
                 <section className="space-y-6">
                    <div className="flex justify-between items-center group">
                      <h3 className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-muted">The Past (History)</h3>
                      <button 
                      onClick={() => setIsEditingPast(!isEditingPast)}
                      className="text-[10px] font-black uppercase text-natural-clay opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                    >
                      {isEditingPast ? <X size={12}/> : <Pencil size={12} />} {isEditingPast ? "Cancel" : "Refine"}
                    </button>
                    </div>
                    <div className={`card-natural p-8 ${isEditingPast ? "ring-2 ring-natural-clay/20" : ""}`}>
                      {isEditingPast ? (
                        <textarea 
                          className="w-full h-64 bg-transparent resize-none focus:outline-none serif text-sm text-natural-heading"
                          value={history}
                          onChange={e => setHistory(e.target.value)}
                        />
                      ) : (
                        <p className="serif text-sm text-natural-heading leading-relaxed">{history || "Reflect on your history..."}</p>
                      )}
                    </div>
                 </section>

                 {/* Future section content */}
                 <section className="space-y-6">
                    <div className="flex justify-between items-center group">
                      <h3 className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-muted">The Future (Vision)</h3>
                      <button 
                      onClick={() => setIsEditingFuture(!isEditingFuture)}
                      className="text-[10px] font-black uppercase text-natural-clay opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                    >
                      {isEditingFuture ? <X size={12}/> : <Pencil size={12} />} {isEditingFuture ? "Cancel" : "Refine"}
                    </button>
                    </div>
                    <div className={`card-natural p-8 ${isEditingFuture ? "ring-2 ring-natural-sage/20" : ""}`}>
                      {isEditingFuture ? (
                        <textarea 
                          className="w-full h-64 bg-transparent resize-none focus:outline-none serif text-sm text-natural-heading"
                          value={shortTerm}
                          onChange={e => setShortTerm(e.target.value)}
                          placeholder="Short term goal..."
                        />
                      ) : (
                        <p className="serif text-sm text-natural-heading leading-relaxed">{shortTerm || "Focus for the next phase..."}</p>
                      )}
                      <div className="mt-4 pt-4 border-t border-natural-border">
                        {isEditingFuture ? (
                            <textarea 
                            className="w-full h-32 bg-transparent resize-none focus:outline-none serif text-sm text-natural-heading"
                            value={longTerm}
                            onChange={e => setLongTerm(e.target.value)}
                            placeholder="Long term vision..."
                          />
                        ) : (
                            <p className="serif text-sm text-natural-muted leading-relaxed">{longTerm || "Your long-term horizon..."}</p>
                        )}
                      </div>
                    </div>
                 </section>
               </div>
            )}
          </motion.div>
        </AnimatePresence>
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
