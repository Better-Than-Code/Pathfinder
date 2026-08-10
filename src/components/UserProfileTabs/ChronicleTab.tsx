import React, { useState, useEffect } from "react";
import { Clock, Pencil, Plus, Trash2, X, Save, Book, Sparkles, Brain, Code, Terminal, Feather, User, ArrowRight, Compass } from "lucide-react";
import { memoryService, Memory } from "../../services/memoryService";
import { socialService } from "../../services/socialService";

interface Milestone {
  id: string;
  date: string;
  title: string;
  description: string;
}

interface ChronicleTabProps {
  earlyLife: string;
  setEarlyLife: (val: string) => void;
  recentEvents: Milestone[];
  setRecentEvents: (val: Milestone[]) => void;
  isEditingChronicle: boolean;
  setIsEditingChronicle: (val: boolean) => void;
  handleSave: () => void;
  isSaving: boolean;
  personalError: string | null;
}

type TimelineItem =
  | { type: "milestone"; ts: number; data: Milestone }
  | { type: "memory"; ts: number; data: Memory }
  | { type: "origin"; ts: number; data: null };

export default function ChronicleTab({
  earlyLife, setEarlyLife,
  recentEvents, setRecentEvents,
  isEditingChronicle, setIsEditingChronicle,
  handleSave, isSaving, personalError
}: ChronicleTabProps) {
  
  const [vaultMemories, setVaultMemories] = useState<Memory[]>([]);
  const [inspectEntity, setInspectEntity] = useState<{
    id: string;
    type: "person" | "memory";
    label: string;
    data?: any;
  } | null>(null);

  useEffect(() => {
    // When not editing, pull in the memories for the timeline!
    if (!isEditingChronicle) {
       setVaultMemories(memoryService.getMemories());
    }
  }, [isEditingChronicle]);

  const handleInspect = (id: string, type: "person" | "memory", label: string) => {
    if (type === "person") {
      const targetId = id.replace("person:", "");
      const people = socialService.getPeople() || [];
      const found = people.find(p => p.id === targetId || p.name.toLowerCase() === label.toLowerCase());
      setInspectEntity({
        id,
        type: "person",
        label: found ? found.name : label,
        data: found
      });
    } else {
      const targetId = id.replace("memory:", "");
      const memories = memoryService.getMemories();
      const found = memories.find(m => m.id === targetId);
      setInspectEntity({
        id,
        type: "memory",
        label: found ? found.content.substring(0, 40) + "..." : label,
        data: found
      });
    }
  };

  // Generate unified timeline
  const timelineItems: TimelineItem[] = [];

  // Parse Date helper for sorting
  const parseDateForSorting = (dateStr: string): number => {
    if (!dateStr) return -Infinity;
    const ts = Date.parse(dateStr);
    if (!isNaN(ts)) return ts;
    const years = dateStr.match(/\d{4}/g);
    if (years && years.length > 0) {
      const year = parseInt(years[years.length - 1], 10);
      const lower = dateStr.toLowerCase();
      let monthOffset = 0;
      const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
      for (let i = 0; i < months.length; i++) {
        if (lower.includes(months[i])) {
          monthOffset = (i + 1) / 13;
          break;
        }
      }
      // Add a high constant so years sort well above base epoch if needed
      // Actually we just return a fake timestamp approximating this start of month/year
      return new Date(year, monthOffset * 13, 1).getTime();
    }
    const num = parseInt(dateStr, 10);
    return !isNaN(num) ? new Date(num, 0, 1).getTime() : 0;
  };

  // Add origin
  if (earlyLife) {
    timelineItems.push({ type: "origin", ts: -Infinity, data: null });
  }

  // Add milestones
  recentEvents.forEach(evt => {
    timelineItems.push({ type: "milestone", ts: parseDateForSorting(evt.date), data: evt });
  });

  // Add relevant memories that have enough substance or are categorized meaningfully
  // We'll filter out minor daily stuff to prevent clutter, unless we want all.
  const meaningfulMemories = vaultMemories.filter(m => 
    ['personal', 'value', 'book', 'wisdom', 'lesson'].includes(m.category) && m.content.length > 20
  );

  meaningfulMemories.forEach(m => {
     timelineItems.push({ type: "memory", ts: m.createdAt, data: m });
  });

  // Sort: newest first, except origin which is always at bottom. Wait, usually timelines go from top (newest) to bottom (oldest).
  timelineItems.sort((a, b) => b.ts - a.ts);

  const getMemoryIcon = (cat: string) => {
    switch (cat) {
      case 'book': return <Book size={14} className="text-emerald-500" />;
      case 'personal': return <Feather size={14} className="text-rose-500" />;
      case 'wisdom': return <Sparkles size={14} className="text-amber-500" />;
      case 'lesson': return <Brain size={14} className="text-indigo-500" />;
      default: return <Clock size={14} className="text-natural-muted" />;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 md:space-y-8 animate-fade-in pb-12">
      <section className="space-y-6 md:space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-1">
          <div className="space-y-1">
            <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-natural-muted">The Living Chronicle</h3>
            <p className="text-xs text-natural-muted">Your curated life timeline. Merging structural milestones with deep Vault memories.</p>
          </div>
          <button 
            onClick={() => setIsEditingChronicle(!isEditingChronicle)}
            className="text-[10px] font-black uppercase flex items-center gap-2 px-5 py-2.5 rounded-full transition-all self-end sm:self-auto bg-white/40 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:bg-white ring-1 ring-transparent hover:ring-natural-clay/20 text-natural-clay"
          >
            {isEditingChronicle ? <X size={14}/> : <Pencil size={14} />} {isEditingChronicle ? "Seal Chronicle" : "Refine Outline"}
          </button>
        </div>

        <div className="relative">
          {isEditingChronicle ? (
            <div className="space-y-6 md:space-y-10 border border-natural-border/20 p-6 md:p-10 rounded-3xl bg-natural-sub/10">
              <div className="text-center pb-6 border-b border-natural-border/20 mb-8">
                <h4 className="text-[11px] uppercase tracking-widest font-black text-natural-clay mb-2">Chronicle Assembly Mode</h4>
                <p className="text-xs text-natural-muted">You are mapping the structural anchors of your life. Memories from the Vault will automatically interweave with these pillars.</p>
              </div>

              {/* Foundational Roots Editor */}
              <div className="bg-white/60 p-5 sm:p-8 rounded-2xl md:rounded-[2rem] shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-clay block">Foundational Roots (Permanent Heritage)</label>
                  <p className="text-[11px] text-natural-muted">Your early life, unchanging childhood backstory, and core formative environments.</p>
                </div>
                <textarea 
                  className="w-full bg-natural-sub/20 hover:bg-natural-sub/30 border border-transparent focus:bg-white p-6 rounded-2xl text-base serif italic text-natural-heading leading-relaxed focus:outline-none focus:ring-1 ring-natural-clay/30 transition-all min-h-[220px]"
                  value={earlyLife}
                  onChange={e => setEarlyLife(e.target.value)}
                  placeholder="The story of your early beginnings begins here..."
                />
              </div>

              {/* Recent Milestones Editor */}
              <div className="bg-white/60 p-5 sm:p-8 rounded-2xl md:rounded-[2rem] shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-4 md:space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-natural-border/10">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-clay block">Epochs & Milestones</label>
                    <p className="text-[11px] text-natural-muted">Structural life shifts and era checkpoints.</p>
                  </div>
                  <button
                    onClick={() => setRecentEvents([...recentEvents, { id: Math.random().toString(36).substr(2, 9), date: "", title: "", description: "" }])}
                    className="bg-natural-clay/10 text-natural-clay hover:bg-natural-clay hover:text-white text-[9px] font-black uppercase tracking-wider px-4 py-2 rounded-full transition-all flex items-center gap-1.5"
                  >
                    <Plus size={12} /> Add Epoch
                  </button>
                </div>

                {recentEvents.length === 0 ? (
                  <div className="p-12 border border-dashed border-natural-border/40 rounded-2xl text-center space-y-2 hover:border-natural-clay/30 transition-colors">
                    <p className="text-xs text-natural-muted/60">No structural milestones reported.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                    {recentEvents.map((event, index) => (
                      <div key={`chronicle-event-${event.id || index}-${index}`} className="p-6 bg-white rounded-2xl shadow-sm border border-natural-border/20 space-y-4 relative group hover:border-natural-clay/20 transition-all">
                        <button
                          onClick={() => setRecentEvents(recentEvents.filter(e => e.id !== event.id))}
                          className="absolute top-4 right-4 text-natural-muted/20 hover:text-red-500 transition-colors p-1 rounded-lg"
                        >
                          <Trash2 size={14} />
                        </button>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                          <div className="sm:col-span-1">
                            <label className="text-[8px] font-mono tracking-widest uppercase text-natural-muted block mb-1 font-bold">Year / Date</label>
                            <input
                              type="text"
                              className="w-full bg-natural-sub/30 border border-transparent py-2 px-3 rounded-xl text-xs font-mono text-natural-heading focus:outline-none focus:bg-natural-sub/50 transition-colors"
                              value={event.date}
                              onChange={e => {
                                const updated = [...recentEvents];
                                updated[index].date = e.target.value;
                                setRecentEvents(updated);
                              }}
                              placeholder="e.g. 2024"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="text-[8px] font-mono tracking-widest uppercase text-natural-muted block mb-1 font-bold">Milestone Title</label>
                            <input
                              type="text"
                              className="w-full bg-natural-sub/30 border border-transparent px-3 py-2 rounded-xl text-sm font-bold text-natural-heading focus:outline-none focus:bg-natural-sub/50 transition-colors"
                              value={event.title}
                              onChange={e => {
                                const updated = [...recentEvents];
                                updated[index].title = e.target.value;
                                setRecentEvents(updated);
                              }}
                              placeholder="e.g. The Tokyo Era"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[8px] font-mono tracking-widest uppercase text-natural-muted block mb-1 font-bold">Narrative</label>
                          <textarea
                            className="w-full bg-natural-sub/30 border border-transparent p-3 rounded-xl text-xs text-natural-muted focus:outline-none focus:bg-natural-sub/50 min-h-[80px]"
                            value={event.description}
                            onChange={e => {
                              const updated = [...recentEvents];
                              updated[index].description = e.target.value;
                              setRecentEvents(updated);
                            }}
                            placeholder="Provide details about this shift..."
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-center pt-8 border-t border-natural-border/10">
                  {personalError && (
                    <p className="text-xs text-red-500 font-bold mb-4">{personalError}</p>
                  )}
                  <button 
                    onClick={() => {
                        handleSave();
                        setIsEditingChronicle(false);
                    }}
                    disabled={isSaving}
                    className="bg-natural-heading text-white px-10 py-4 rounded-full text-xs font-black uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.1)] flex items-center gap-3 disabled:opacity-50"
                  >
                    {isSaving ? "Safeguarding..." : "Commit Chronicle"}
                    <Save size={16} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            // ==========================================
            // THE LIVING CHRONICLE (VIEW MODE)
            // ==========================================
            <div className="relative pl-4 md:pl-12 py-10">
               {/* Global Timeline Track */}
               <div className="absolute top-0 bottom-0 left-[23px] md:left-[55px] w-[2px] bg-gradient-to-b from-transparent via-natural-border/30 to-transparent" />

               <div className="space-y-16">
                 {/* Top Indicator */}
                 <div className="relative group">
                    <div className="absolute top-2 -left-[28px] md:-left-[28px] w-6 h-6 rounded-full bg-white border-2 border-natural-border/20 flex items-center justify-center">
                        <Terminal size={10} className="text-natural-muted/40" />
                    </div>
                    <p className="text-[9px] uppercase tracking-[0.3em] font-black text-natural-muted/40 pl-6 md:pl-2">PRESENT MOMENT</p>
                 </div>

                 {timelineItems.length === 0 ? (
                   <div className="pl-6 md:pl-2">
                       <div className="p-8 border border-dashed border-natural-border/30 rounded-3xl text-center space-y-3">
                           <Clock size={24} className="mx-auto text-natural-muted/20" />
                           <p className="text-xs text-natural-muted">Your timeline is empty. Add milestones to begin the visualization.</p>
                       </div>
                   </div>
                 ) : (
                   timelineItems.map((item, idx) => {
                     if (item.type === "origin") {
                        return (
                            <div key={`origin-${idx}`} className="relative group pl-6 md:pl-2 pt-8">
                                <div className="absolute top-[40px] -left-[28px] md:-left-[28px] w-6 h-6 rounded-full bg-natural-heading shadow-md flex items-center justify-center ring-4 ring-natural-heading/10 z-10 transition-transform duration-500 group-hover:scale-110">
                                    <Sparkles size={10} className="text-white" />
                                </div>
                                <div className="bg-white/50 hover:bg-white transition-colors duration-500 p-8 md:p-12 rounded-[2.5rem] shadow-[0_4px_20px_rgba(0,0,0,0.02)] ring-1 ring-natural-border/20 relative">
                                    <h4 className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-clay font-mono mb-6 flex items-center gap-2">
                                        Foundational Roots <span className="bg-natural-clay/10 px-2 py-0.5 rounded text-[8px] text-natural-clay">ORIGIN</span>
                                    </h4>
                                    <div className="prose prose-natural max-w-none">
                                        <p className="text-lg md:text-xl serif italic text-natural-heading leading-relaxed whitespace-pre-wrap opacity-95 first-letter:text-5xl first-letter:float-left first-letter:mr-4 first-letter:font-bold first-letter:text-natural-clay">
                                        {earlyLife}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )
                     } else if (item.type === "milestone") {
                        const evt = item.data;
                        return (
                            <div key={`ms-${evt.id}-${idx}`} className="relative group pl-6 md:pl-2">
                                <div className="absolute top-6 -left-[24px] md:-left-[24px] w-4 h-4 rounded-full bg-natural-clay border-2 border-white ring-4 ring-natural-clay/20 z-10 transition-transform duration-500 group-hover:scale-125" />
                                
                                <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-8">
                                    <div className="md:w-32 pt-5 md:pt-6 shrink-0">
                                        <span className="text-xs uppercase font-bold text-natural-clay font-mono tracking-widest bg-natural-clay/5 px-2 py-1 rounded-md">
                                            {evt.date || "??"}
                                        </span>
                                    </div>
                                    <div className="bg-white/40 hover:bg-white p-6 md:p-8 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] transition-colors flex-1 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-natural-clay/5 rounded-bl-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                                        <h5 className="text-xl font-bold text-natural-heading mb-3 font-serif">
                                            {evt.title}
                                        </h5>
                                        {evt.description && (
                                            <p className="text-sm text-natural-muted/80 leading-relaxed font-medium">
                                                {evt.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                     } else {
                        // memory
                        const mem = item.data;
                        const dateStr = new Date(mem.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
                        const related = memoryService.getRelatedEntities(mem);

                        return (
                            <div key={`mem-${mem.id}-${idx}`} className="relative group pl-12 md:pl-[80px]">
                                <div className="absolute top-4 -left-[20px] md:-left-[20px] w-2 h-2 rounded-full bg-natural-border/50 group-hover:bg-natural-muted transition-colors duration-500 z-10" />
                                
                                <div className="flex items-start gap-4">
                                     <div className="bg-white p-4 rounded-2xl shadow-sm border border-natural-border/20 flex-1 hover:shadow-md transition-shadow relative">
                                        <div className="flex items-center gap-2 mb-2">
                                            {getMemoryIcon(mem.category)}
                                            <span className="text-[9px] uppercase tracking-widest font-black text-natural-muted/60">{mem.category} • {dateStr}</span>
                                        </div>
                                        <p className="text-xs text-natural-heading/80 leading-relaxed italic mb-2">
                                            "{mem.content}"
                                        </p>
                                        {related.length > 0 && (
                                          <div className="mt-3 pt-2.5 border-t border-natural-border/10 flex flex-wrap items-center gap-1.5">
                                            <span className="text-[7.5px] uppercase tracking-widest font-black text-natural-muted/60 flex items-center gap-1 mr-1">
                                              <Brain size={8} className="text-natural-sage" /> Links:
                                            </span>
                                            {related.map((link, lIdx) => (
                                              <button
                                                key={`chronicle-link-${link.id}-${lIdx}`}
                                                onClick={() => handleInspect(link.id, link.type, link.label)}
                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-natural-sub/40 hover:bg-natural-sage/15 text-natural-text hover:text-natural-sage text-[8.5px] font-medium transition-all"
                                              >
                                                {link.type === "person" ? <User size={8} className="text-natural-clay" /> : <Brain size={8} className="text-natural-sage" />}
                                                <span>{link.label}</span>
                                              </button>
                                            ))}
                                          </div>
                                        )}
                                     </div>
                                </div>
                            </div>
                        )
                     }
                   })
                 )}
                 
                 {/* Bottom Origin Link */}
                 <div className="relative group opacity-50">
                    <div className="absolute top-2 -left-[28px] md:-left-[28px] w-6 h-6 rounded-full bg-white border-2 border-natural-border/20 flex items-center justify-center">
                        <Terminal size={10} className="text-natural-muted/40" />
                    </div>
                 </div>
               </div>
            </div>
          )}
        </div>
      </section>

      {/* Radial Context Inspection Modal */}
      {inspectEntity && (
        <div className="fixed inset-0 bg-natural-heading/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-5 shadow-2xl border border-natural-border/30 relative">
            <button
              onClick={() => setInspectEntity(null)}
              className="absolute top-5 right-5 p-2 text-natural-muted hover:text-natural-heading bg-natural-sub/30 rounded-full transition-all"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 border-b border-natural-border/20 pb-4">
              <div className="p-3 bg-natural-sage/10 rounded-2xl text-natural-sage">
                {inspectEntity.type === "person" ? <User size={20} /> : <Brain size={20} />}
              </div>
              <div>
                <span className="text-[8px] uppercase tracking-widest font-black text-natural-muted block">
                  Radial Context Inspection • {inspectEntity.type.toUpperCase()}
                </span>
                <h3 className="text-lg font-bold text-natural-heading font-serif mt-0.5">
                  {inspectEntity.label}
                </h3>
              </div>
            </div>

            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {inspectEntity.type === "person" ? (
                inspectEntity.data ? (
                  <div className="space-y-3 text-xs text-natural-text">
                    <div className="flex justify-between items-center bg-natural-sub/20 p-3 rounded-xl">
                      <span className="font-bold text-natural-muted">Relationship Role:</span>
                      <span className="font-semibold text-natural-heading capitalize">{inspectEntity.data.tag} ({inspectEntity.data.roleInLife || "Member"})</span>
                    </div>
                    {inspectEntity.data.context && (
                      <div className="bg-natural-sub/20 p-3 rounded-xl space-y-1">
                        <span className="font-bold text-natural-muted block text-[10px] uppercase tracking-wider">Context & History</span>
                        <p className="leading-relaxed">{inspectEntity.data.context}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-natural-muted italic">Entity registered in Social Matrix graph.</p>
                )
              ) : (
                inspectEntity.data ? (
                  <div className="space-y-3 text-xs text-natural-text">
                    <div className="bg-natural-sub/20 p-4 rounded-2xl space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] uppercase tracking-widest font-bold text-natural-sage bg-natural-sage/10 px-2 py-0.5 rounded">
                          {inspectEntity.data.category}
                          {inspectEntity.data.subCategory && ` / ${inspectEntity.data.subCategory}`}
                        </span>
                        <span className="text-[9px] text-natural-muted">
                          {new Date(inspectEntity.data.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-natural-heading italic font-serif">
                        "{inspectEntity.data.content}"
                      </p>
                    </div>

                    {/* Adjacent links for radial traversal */}
                    {(() => {
                      const adj = memoryService.getRelatedEntities(inspectEntity.data);
                      if (adj.length === 0) return null;
                      return (
                        <div className="space-y-2 pt-2">
                          <span className="text-[9px] uppercase tracking-widest font-black text-natural-muted block">
                            Adjacent Graph Nodes ({adj.length})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {adj.map((node, nIdx) => (
                              <button
                                key={`rad-adj-${node.id}-${nIdx}`}
                                onClick={() => handleInspect(node.id, node.type, node.label)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-natural-sub/50 hover:bg-natural-sage/15 text-natural-heading hover:text-natural-sage text-xs transition-all border border-transparent hover:border-natural-sage/20"
                              >
                                {node.type === "person" ? <User size={10} className="text-natural-clay" /> : <Brain size={10} className="text-natural-sage" />}
                                <span>{node.label}</span>
                                <ArrowRight size={10} className="opacity-40" />
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  <p className="text-xs text-natural-muted italic">Memory node retrieved from Cognitive Vault.</p>
                )
              )}
            </div>

            <div className="pt-3 border-t border-natural-border/20 flex justify-end">
              <button
                onClick={() => setInspectEntity(null)}
                className="px-6 py-2.5 rounded-full bg-natural-heading text-white text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
              >
                Close Inspection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
