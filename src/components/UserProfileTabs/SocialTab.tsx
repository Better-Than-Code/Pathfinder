import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Pencil, X, Users, Trash2, Shield, Plus } from "lucide-react";
import { Person, PersonTag, socialService } from "../../services/socialService";
import { Child, UserDemographics } from "../../types";

interface SocialTabProps {
  demographics: UserDemographics;
  setDemographics: React.Dispatch<React.SetStateAction<UserDemographics>>;
  childrenList: Child[];
  setChildrenList: React.Dispatch<React.SetStateAction<Child[]>>;
  people: Person[];
  setPeople: React.Dispatch<React.SetStateAction<Person[]>>;
  isEditingRelationships: boolean;
  setIsEditingRelationships: (val: boolean) => void;
  handleSave: () => void;
  isSaving: boolean;
  addChild: () => void;
  removeChild: (index: number) => void;
  updateChild: (index: number, field: "name" | "age", value: string) => void;
}

export default function SocialTab({
  demographics, setDemographics,
  childrenList, setChildrenList,
  people, setPeople,
  isEditingRelationships, setIsEditingRelationships,
  handleSave, isSaving,
  addChild, removeChild, updateChild
}: SocialTabProps) {
  const [socialFilter, setSocialFilter] = useState<'all' | 'inner' | 'family'>('all');
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  
  const [showLeftSocial, setShowLeftSocial] = useState(false);
  const [showRightSocial, setShowRightSocial] = useState(false);
  
  const socialScrollRef = useRef<HTMLDivElement>(null);

  const checkSocialScroll = () => {
    if (socialScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = socialScrollRef.current;
      setShowLeftSocial(scrollLeft > 10);
      setShowRightSocial(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 md:space-y-12 animate-fade-in">
      <section className="space-y-4 md:space-y-6">
        <div className="flex justify-between items-center group px-1">
          <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted">Primary Connections</h3>
          <button 
            onClick={() => setIsEditingRelationships(!isEditingRelationships)}
            className="text-[10px] font-black uppercase text-natural-clay transition-opacity flex items-center gap-1"
          >
            {isEditingRelationships ? <X size={12}/> : <Pencil size={12} />} {isEditingRelationships ? "Cancel" : "Refine Connections"}
          </button> 
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
          <div className={`p-5 sm:p-8 transition-all duration-500 rounded-2xl md:rounded-3xl ${isEditingRelationships ? "bg-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] ring-1 ring-natural-clay/10" : "bg-white/40 group hover:bg-white/60 focus-within:bg-white/60"} animate-fade-in`}>
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Heart size={14} className="text-natural-clay" />
                  <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted font-mono">Primary Anchor (Partner)</label>
                </div>
                {isEditingRelationships ? (
                  <div className="space-y-4">
                    <div>
                      <label className="text-[8px] font-bold text-natural-muted/65 uppercase tracking-wide block mb-1 font-mono">Relationship Type</label>
                      <input 
                        type="text" 
                        className="w-full bg-natural-sub/50 border border-natural-border/70 p-3 focus:outline-none rounded-xl text-xs serif focus:border-natural-clay transition-all"
                        value={demographics.relationship}
                        onChange={e => setDemographics(prev => ({ ...prev, relationship: e.target.value }))}
                        placeholder="e.g. Spouse / Life Partner"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-bold text-natural-muted/65 uppercase tracking-wide block mb-1 font-mono">Partner Name</label>
                      <input 
                        type="text" 
                        placeholder="Name" 
                        className="w-full bg-natural-sub border border-natural-border p-3 focus:outline-none rounded-xl text-xs serif focus:border-natural-clay transition-all"
                        value={demographics.spouseName}
                        onChange={e => setDemographics(prev => ({ ...prev, spouseName: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-bold text-natural-muted/65 uppercase tracking-wide block mb-1 font-mono">Partner Life Role / Context</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Highschool sweetheart, Support Coordinator" 
                        className="w-full bg-natural-sub border border-natural-border p-3 focus:outline-none rounded-xl text-xs serif focus:border-natural-clay transition-all"
                        value={demographics.spouseRole}
                        onChange={e => setDemographics(prev => ({ ...prev, spouseRole: e.target.value }))}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xl serif text-natural-heading">{demographics.relationship || <span className="text-natural-muted/20">Single</span>}</p>
                    {demographics.spouseName && (
                      <p className="text-xs font-bold text-natural-clay italic">
                        {demographics.spouseName}
                      </p>
                    )}
                    {demographics.spouseName && demographics.spouseRole && (
                      <p className="text-[10px] text-natural-muted font-medium opacity-80 leading-relaxed">
                        {demographics.spouseRole}
                      </p>
                    )}
                  </div>
                )}
              </div>
          </div>

          <div className={`p-5 sm:p-8 transition-all duration-500 rounded-2xl md:rounded-3xl ${isEditingRelationships ? "bg-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] ring-1 ring-natural-clay/10" : "bg-white/40 group hover:bg-white/60 focus-within:bg-white/60"} animate-fade-in`}>
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-natural-clay" />
                  <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted font-mono">Legacy & Children</label>
                </div>
                {isEditingRelationships ? (
                  <div className="space-y-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox"
                        className="accent-natural-clay text-natural-clay"
                        checked={demographics.hasChildren}
                        onChange={e => setDemographics(prev => ({ ...prev, hasChildren: e.target.checked }))}
                      />
                      <span className="text-[10px] uppercase font-black text-natural-muted">Has Children</span>
                    </label>
                    {demographics.hasChildren && (
                      <div className="space-y-3">
                        {childrenList.map((child, idx) => (
                          <div key={`edit-child-${idx}`} className="flex gap-2 items-center">
                            <input 
                              className="flex-1 bg-natural-sub p-2.5 rounded-xl border border-natural-border/60 text-xs serif focus:outline-none focus:border-natural-clay w-2/3" 
                              value={child.name || ""} 
                              onChange={e => updateChild(idx, "name", e.target.value)} 
                              placeholder="Child Name" 
                            />
                            <input 
                              className="w-16 bg-natural-sub p-2.5 rounded-xl border border-natural-border/60 text-xs focus:outline-none focus:border-natural-clay text-center" 
                              value={child.age || ""} 
                              onChange={e => updateChild(idx, "age", e.target.value)} 
                              placeholder="Age" 
                              type="text"
                            />
                            <button 
                              onClick={() => removeChild(idx)} 
                              className="text-red-400 p-2 hover:bg-red-50 rounded-lg transition-colors flex-none"
                              title="Delete child record"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                        <button 
                          onClick={addChild} 
                          className="text-[9px] font-black text-natural-clay flex items-center gap-1.5 uppercase hover:opacity-80 transition-opacity"
                        >
                          <Plus size={10} /> Add Child
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xl serif text-natural-heading">
                      {demographics.hasChildren ? `${childrenList.length} Child${childrenList.length === 1 ? '' : 'ren'}` : "No children"}
                    </p>
                    {demographics.hasChildren && childrenList.length > 0 && (
                      <ul className="space-y-1.5 pl-1">
                        {childrenList.map((child, idx) => (
                          <li key={`view-child-${idx}`} className="text-xs text-natural-muted flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-natural-clay" />
                            <span className="font-bold text-natural-text">{child.name || "Unnamed"}</span>
                            {child.age && <span className="opacity-60 text-[10px] font-mono">({child.age} yrs old)</span>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
          </div>
        </div>
      </section>

      <section className="space-y-6 pt-6 border-t border-natural-border/20">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
              <Users size={12} className="text-natural-clay/40" />
              <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted">Inner Circle Mappings</h3>
          </div>
          
          <div className="relative group/social w-full md:w-auto">
            <AnimatePresence>
              {showLeftSocial && (
                <motion.div 
                  key="left-social-fade"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute left-0 top-0 bottom-0 w-12 z-10 pointer-events-none rounded-l-full bg-gradient-to-r from-natural-sub via-natural-sub/40 to-transparent md:w-16"
                />
              )}
            </AnimatePresence>
            <div 
              ref={socialScrollRef}
              onScroll={checkSocialScroll}
              className="flex items-center gap-1 bg-natural-sub px-1 py-1 rounded-full border border-natural-border/30 overflow-x-auto no-scrollbar scroll-smooth"
            >
              {(['all', 'inner', 'family'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setSocialFilter(f)}
                  className={`px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex-none ${
                    socialFilter === f 
                      ? "bg-white text-natural-clay shadow-sm" 
                      : "text-natural-muted/60 hover:text-natural-muted"
                  }`}
                >
                  {f === 'all' ? 'Every Connection' : f === 'inner' ? 'Inner Circle' : 'Family Only'}
                </button>
              ))}
            </div>
            <AnimatePresence>
              {showRightSocial && (
                <motion.div 
                  key="right-social-fade"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute right-0 top-0 bottom-0 w-12 z-10 pointer-events-none rounded-r-full bg-gradient-to-l from-natural-sub via-natural-sub/40 to-transparent md:w-16"
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {people
            .filter(p => {
              if (socialFilter === 'inner') return p.importance >= 8;
              if (socialFilter === 'family') return p.tag === 'family';
              return true;
            })
            .sort((a, b) => b.importance - a.importance)
            .map((person, idx) => (
            <div 
              key={`person-${person.id || idx}-${idx}`} 
              onClick={() => setSelectedPerson(person)}
              className="bg-white/40 hover:bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-2xl ring-1 ring-transparent hover:ring-natural-clay/10 transition-all duration-300 group relative overflow-hidden cursor-pointer flex flex-col justify-between min-h-[148px] animate-fade-in"
            >
              <div className={`absolute top-0 left-0 w-full h-[3px] ${person.tag === 'family' ? 'bg-natural-clay' : person.tag === 'friend' ? 'bg-natural-sage' : 'bg-natural-muted/30'}`} />
              
              <div className="space-y-1">
                <h4 className="text-sm serif font-black text-natural-heading tracking-tight leading-tight group-hover:text-natural-clay transition-colors">{person.name}</h4>
                <span className="text-[8px] px-2 py-0.5 bg-natural-sub text-natural-muted rounded-full font-bold uppercase tracking-widest inline-block">{person.tag}</span>
              </div>

              {person.roleInLife ? (
                <p className="text-[10px] text-natural-muted italic line-clamp-1 mt-1.5 pr-6">
                  "{person.roleInLife}"
                </p>
              ) : (
                <p className="text-[10px] text-natural-muted/40 italic line-clamp-1 mt-1.5 pr-6">
                  No life role archetype set
                </p>
              )}

              <div className="pt-3 border-t border-natural-border/10 space-y-1 mt-3">
                  <div className="flex justify-between items-center text-[8px] uppercase tracking-wider font-extrabold text-natural-muted/70">
                    <span>Priority Score</span>
                    <span className="text-[9px] font-black font-mono text-natural-clay">{person.importance}/10</span>
                  </div>
                  <div className="w-full bg-natural-sub h-1 rounded-full overflow-hidden">
                    <div className="bg-natural-clay h-[100%] transition-all duration-500 rounded-full" style={{ width: `${person.importance * 10}%` }} />
                  </div>
              </div>

              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation();
                      socialService.deletePerson(person.id); 
                      setPeople(people.filter(p => p.id !== person.id)); 
                    }} 
                    className="text-natural-muted/30 hover:text-rose-500 p-1.5 hover:bg-rose-50/10 rounded-lg transition-colors border border-transparent hover:border-rose-500/10"
                    title="Forget connection"
                  >
                    <Trash2 size={11} />
                  </button>
              </div>
            </div>
          ))}
          
          {people.filter(p => {
            if (socialFilter === 'inner') return p.importance >= 8;
            if (socialFilter === 'family') return p.tag === 'family';
            return true;
          }).length === 0 && (
            <div className="col-span-1 md:col-span-3 bg-natural-sub/10 border border-dashed border-natural-border/30 p-6 sm:p-12 rounded-2xl md:rounded-[2rem] text-center space-y-3 animate-fade-in">
              <Users className="mx-auto text-natural-clay/40" size={24} />
              <h5 className="text-[10px] uppercase font-black tracking-widest text-natural-muted">Inner Circle Unmapped</h5>
              <p className="text-xs text-natural-muted leading-relaxed max-w-sm mx-auto">
                {socialFilter === 'inner' 
                  ? "No inner circle connections mapped with high importance (8+/10) yet." 
                  : socialFilter === 'family' 
                    ? "No family members mapped in your current circle yet." 
                    : "No interactive connections mapped inside your private circle yet."}
              </p>
            </div>
          )}

          <button 
            onClick={() => setSelectedPerson({
              id: "new",
              name: "",
              tag: "friend",
              yearsKnown: 0,
              frequency: 5,
              importance: 5,
              context: "",
              roleInLife: "",
              mentionCount: 0
            })}
            className="border-2 border-dashed border-natural-border/40 rounded-3xl p-6 flex flex-col items-center justify-center gap-2 text-natural-muted hover:border-natural-clay hover:text-natural-clay transition-all min-h-[120px]"
          >
            <Plus size={20} />
            <span className="text-[9px] uppercase font-black tracking-widest">Map Connection</span>
          </button>
        </div>
      </section>
      
      <div className="mt-8 md:mt-16 flex justify-center">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="bg-natural-heading text-white px-10 py-4 rounded-full text-xs font-black uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-2xl flex items-center gap-3 disabled:opacity-50"
        >
          {isSaving ? "Safeguarding Circle..." : "Seal Inner Circle"}
          <Shield size={16} />
        </button>
      </div>

      <AnimatePresence>
        {selectedPerson && (
          <div key="selected-person-modal-wrapper" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              key="person-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPerson(null)}
              className="absolute inset-0 bg-natural-heading/60 backdrop-blur-md"
            />
            <motion.div 
              key="person-modal-card"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 md:p-12 space-y-8">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted">Circle Member Detail</h3>
                    <p className="text-xl serif italic text-natural-heading">
                      {selectedPerson.id === "new" ? "New Perspective" : "Update Connection"}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedPerson(null)}
                    className="p-2 hover:bg-natural-sub rounded-full transition-colors"
                  >
                    <X size={20} className="text-natural-muted" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Name field */}
                  <div className="space-y-2">
                    <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Full Name / Identity</label>
                    <input 
                      type="text" 
                      className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay serif text-lg text-natural-heading"
                      value={selectedPerson.name}
                      onChange={e => setSelectedPerson({...selectedPerson, name: e.target.value})}
                      placeholder="e.g. Marcus Aurelius"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Tag selection */}
                    <div className="space-y-2">
                      <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Circle Category</label>
                      <select 
                        className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-sm"
                        value={selectedPerson.tag}
                        onChange={e => setSelectedPerson({...selectedPerson, tag: e.target.value as PersonTag})}
                      >
                        <option value="family">Family</option>
                        <option value="friend">Friend</option>
                        <option value="acquaintance">Acquaintance</option>
                      </select>
                    </div>

                    {/* Years Known */}
                    <div className="space-y-2">
                      <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Years Known</label>
                      <input 
                        type="number" 
                        className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-sm"
                        value={selectedPerson.yearsKnown || ""}
                        onChange={e => setSelectedPerson({...selectedPerson, yearsKnown: parseInt(e.target.value) || 0})}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Frequency */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Frequency</label>
                        <span className="text-[10px] font-mono text-natural-clay">{selectedPerson.frequency}/10</span>
                      </div>
                      <input 
                        type="range" min="1" max="10"
                        className="w-full accent-natural-clay"
                        value={selectedPerson.frequency}
                        onChange={e => setSelectedPerson({...selectedPerson, frequency: parseInt(e.target.value)})}
                      />
                    </div>

                    {/* Importance */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Importance</label>
                        <span className="text-[10px] font-mono text-natural-sage">{selectedPerson.importance}/10</span>
                      </div>
                      <input 
                        type="range" min="1" max="10"
                        className="w-full accent-natural-sage"
                        value={selectedPerson.importance}
                        onChange={e => setSelectedPerson({...selectedPerson, importance: parseInt(e.target.value)})}
                      />
                    </div>
                  </div>

                  {/* Context */}
                  <div className="space-y-2">
                    <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Context / Bond Nature</label>
                    <textarea 
                      className="w-full bg-natural-sub border border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-xs h-20 resize-none italic"
                      placeholder="What is the nature of this connection? What do they represent in your life?"
                      value={selectedPerson.context}
                      onChange={e => setSelectedPerson({...selectedPerson, context: e.target.value})}
                    />
                  </div>

                  {/* Role in Life */}
                  <div className="space-y-2">
                    <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Life Role (e.g. Mentor, Rival, Anchor)</label>
                    <input 
                      type="text" 
                      className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-xs"
                      value={selectedPerson.roleInLife || ""}
                      onChange={e => setSelectedPerson({...selectedPerson, roleInLife: e.target.value})}
                      placeholder="Their specific archetype in your journey"
                    />
                  </div>

                  {selectedPerson.tag === "family" && (
                    <div className="space-y-2">
                      <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Specific Family Role</label>
                      <input 
                        type="text" 
                        className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-xs"
                        value={selectedPerson.familyRole || ""}
                        onChange={e => setSelectedPerson({...selectedPerson, familyRole: e.target.value})}
                        placeholder="e.g. Elder Brother, Maternal Aunt"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Relationship Intent / Goal</label>
                    <input 
                      type="text" 
                      className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-xs"
                      value={selectedPerson.relationshipGoals || ""}
                      onChange={e => setSelectedPerson({...selectedPerson, relationshipGoals: e.target.value})}
                      placeholder="e.g. Deepen trust, Rebuild bridge"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    onClick={() => {
                      if (!selectedPerson.name.trim()) return;
                      
                      if (selectedPerson.id === "new") {
                        const { id, ...newP } = selectedPerson;
                        const added = socialService.addPerson(newP);
                        setPeople(prev => [...prev, added]);
                      } else {
                        socialService.updatePerson(selectedPerson.id, selectedPerson);
                        setPeople(prev => prev.map(p => p.id === selectedPerson.id ? selectedPerson : p));
                      }
                      setSelectedPerson(null);
                    }}
                    className="flex-1 bg-natural-heading text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:brightness-110 shadow-xl"
                  >
                    Seal Connection
                  </button>
                  <button 
                    onClick={() => setSelectedPerson(null)}
                    className="px-8 bg-natural-sub text-natural-muted py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-natural-border transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
