import React from "react";
import { motion } from "motion/react";
import { CircleUserRound, Pencil, Plus, Check, Trash2, X, Shield } from "lucide-react";
import { Role } from "../../types";

interface RolesTabProps {
  roles: Role[];
  setRoles: (roles: Role[]) => void;
  isEditingRoles: boolean;
  setIsEditingRoles: (val: boolean) => void;
  handleSave: () => void;
  isSaving: boolean;
}

export default function RolesTab({
  roles,
  setRoles,
  isEditingRoles,
  setIsEditingRoles,
  handleSave,
  isSaving
}: RolesTabProps) {
  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 md:space-y-8 animate-fade-in">
      <section className="space-y-6 md:space-y-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 px-1">
          <div className="space-y-1 md:space-y-2 font-black">
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-natural-muted">Core Roles</h3>
              <p className="text-xs text-natural-muted max-w-md">
                We wear many hats. Define your key roles to ensure each area of your life has a dedicated mission and standard.
              </p>
          </div>
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <button 
              onClick={() => setIsEditingRoles(!isEditingRoles)}
              className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all border ${
                isEditingRoles 
                  ? "bg-natural-clay/10 text-natural-clay border-natural-clay/20" 
                  : "text-natural-muted border-natural-border/40 hover:text-natural-heading hover:border-natural-border"
              }`}
            >
              {isEditingRoles ? <Check size={14}/> : <Pencil size={14} />} {isEditingRoles ? "Done Refining" : "Refine Roles"}
            </button>
            <button 
              onClick={() => {
                const newRole: Role = {
                  id: Math.random().toString(36).substr(2, 9),
                  title: "New Role",
                  statement: "",
                  priorities: []
                };
                setRoles([...roles, newRole]);
                setIsEditingRoles(true);
              }}
              className="bg-natural-clay text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-all shadow-lg"
            >
              <Plus size={14} /> Add New Role
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
          {roles.map((role, idx) => (
            <motion.div 
              layout
              key={`user-role-${role.id || idx}-${idx}`}
              className={`bg-white/40 rounded-2xl md:rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] transition-all duration-500 p-5 sm:p-8 flex flex-col group hover:bg-white ${isEditingRoles ? "shadow-md ring-1 ring-natural-clay/10 bg-white" : ""}`}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3 flex-1 mr-4">
                  <div className="w-10 h-10 rounded-2xl bg-natural-clay/10 flex items-center justify-center text-natural-clay flex-none">
                    <CircleUserRound size={20} />
                  </div>
                  {isEditingRoles ? (
                    <input 
                      className="text-xl serif italic font-bold bg-transparent border-b border-transparent hover:border-natural-border/20 focus:outline-none focus:border-natural-clay/50 w-full transition-colors"
                      value={role.title}
                      onChange={e => {
                        const newRoles = [...roles];
                        newRoles[idx].title = e.target.value;
                        setRoles(newRoles);
                      }}
                      placeholder="Role Title"
                    />
                  ) : (
                    <h4 className="text-xl serif italic text-natural-heading font-bold">{role.title}</h4>
                  )}
                </div>
                {isEditingRoles && (
                  <button 
                    onClick={() => setRoles(roles.filter(r => r.id !== role.id))}
                    className="text-natural-muted/20 hover:text-red-400 p-2 transition-colors flex-none"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              <div className="space-y-6 flex-1">
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted/60">Role Mission</label>
                  {isEditingRoles ? (
                    <textarea 
                      className="w-full bg-natural-sub/20 hover:bg-natural-sub/30 border border-transparent p-4 rounded-2xl text-[11px] min-h-[100px] resize-none focus:outline-none focus:bg-white focus:border-natural-clay/30 transition-all"
                      value={role.statement}
                      onChange={e => {
                        const newRoles = [...roles];
                        newRoles[idx].statement = e.target.value;
                        setRoles(newRoles);
                      }}
                      placeholder="In this role, I strive to..."
                    />
                  ) : (
                    <p className="text-xs leading-loose text-natural-text italic opacity-80">
                      {role.statement || "No mission defined for this role."}
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted/60">Key Priorities</label>
                    {isEditingRoles && (
                      <button 
                        onClick={() => {
                          const newRoles = [...roles];
                          newRoles[idx].priorities = [...(newRoles[idx].priorities || []), ""];
                          setRoles(newRoles);
                        }}
                        className="text-[8px] uppercase font-black text-natural-clay hover:bg-natural-clay/10 px-2 py-1 rounded transition-all flex items-center gap-1"
                      >
                        <Plus size={8} /> Add Priority
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    {(role.priorities || []).map((priority, pIdx) => (
                      <div key={`priority-${idx}-${pIdx}-${priority.slice(0, 10)}`} className="flex items-center gap-2 group/item">
                        <div className="w-1 h-1 rounded-full bg-natural-clay/40 flex-none" />
                        {isEditingRoles ? (
                          <div className="flex-1 flex items-center gap-2">
                            <input 
                              className="flex-1 bg-transparent border-b border-natural-border/40 py-1 text-[11px] focus:outline-none focus:border-natural-clay"
                              value={priority}
                              onChange={e => {
                                const newRoles = [...roles];
                                newRoles[idx].priorities[pIdx] = e.target.value;
                                setRoles(newRoles);
                              }}
                              placeholder="Define a standard or focus..."
                            />
                            <button 
                              onClick={() => {
                                const newRoles = [...roles];
                                newRoles[idx].priorities = newRoles[idx].priorities.filter((_, i) => i !== pIdx);
                                setRoles(newRoles);
                              }}
                              className="text-natural-muted/20 hover:text-red-400 p-1 opacity-0 group-hover/item:opacity-100 transition-all"
                            >
                              <X size={10} />
                            </button>
                          </div>
                        ) : (
                          <p className="text-[11px] text-natural-muted leading-relaxed">
                            {priority}
                          </p>
                        )}
                      </div>
                    ))}
                    {!isEditingRoles && (!role.priorities || role.priorities.length === 0) && (
                      <p className="text-[10px] text-natural-muted/40 italic">No priorities defined.</p>
                    )}
                  </div>
                </div>
              </div>

              {!isEditingRoles && (
                <div className="mt-8 pt-6 border-t border-natural-border/40 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[9px] uppercase font-black text-natural-clay tracking-widest">Architectural Anchor</span>
                    <button 
                      onClick={() => setIsEditingRoles(true)}
                      className="text-[9px] uppercase font-black text-natural-muted hover:text-natural-heading flex items-center gap-1"
                    >
                      Refine Role <Pencil size={10} />
                    </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>
      
      <div className="mt-16 flex justify-center">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="bg-natural-heading text-white px-10 py-4 rounded-full text-xs font-black uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-2xl flex items-center gap-3 disabled:opacity-50"
        >
          {isSaving ? "Syncing Identity..." : "Seal Identity Architecture"}
          <Shield size={16} />
        </button>
      </div>
    </div>
  );
}
