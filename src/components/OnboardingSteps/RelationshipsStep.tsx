import React from "react";
import { Heart, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { Child } from "../../types";

export interface RelationshipsStepProps {
  relationship: string; setRelationship: (val: string) => void;
  spouseName: string; setSpouseName: (val: string) => void;
  spouseRole: string; setSpouseRole: (val: string) => void;
  hasChildren: boolean; setHasChildren: (val: boolean) => void;
  childrenList: Child[]; setChildrenList: (val: Child[]) => void;
  childrenCount: string; setChildrenCount: (val: string) => void;
}

export function RelationshipsStep({
  relationship, setRelationship,
  spouseName, setSpouseName,
  spouseRole, setSpouseRole,
  hasChildren, setHasChildren,
  childrenList, setChildrenList,
  childrenCount, setChildrenCount,
}: RelationshipsStepProps) {

  const addChildRow = () => {
    setChildrenList([...childrenList, { name: "", age: "" }]);
    const currentCountValue = parseInt(childrenCount) || 0;
    setChildrenCount((currentCountValue + 1).toString());
  };

  const removeChildRow = (index: number) => {
    const updated = childrenList.filter((_, idx) => idx !== index);
    setChildrenList(updated);
    if (updated.length > 0) {
      setChildrenCount(updated.length.toString());
    } else {
      setChildrenCount("");
    }
  };

  const updateChildField = (index: number, field: "name" | "age", value: string) => {
    const updated = [...childrenList];
    updated[index][field] = value;
    setChildrenList(updated);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-natural-clay/10 text-natural-clay rounded-xl flex items-center justify-center shrink-0">
          <Heart size={20} />
        </div>
        <div>
          <h2 className="text-2xl serif text-natural-heading">Social Landscape</h2>
          <p className="text-xs text-natural-muted">Aligning the coordinates of your partners, family, and loved ones.</p>
        </div>
      </div>

      <div className="space-y-4 pt-1">
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-natural-muted">Relationship Status</span>
          <div className="flex flex-wrap gap-1.5">
            {["Single", "In a Relationship", "Married", "Divorced", "Family Focus"].map(opt => (
              <button
                key={opt}
                type="button"
                onClick={() => setRelationship(opt)}
                className={`text-xs px-3.5 py-1.5 rounded-xl transition-all border ${
                  relationship === opt 
                    ? "bg-natural-heading text-white border-transparent shadow shadow-natural-heading/10" 
                    : "bg-natural-sub/30 text-natural-text border-transparent hover:border-natural-border/30 hover:bg-natural-sub"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Conditional Spouse fields */}
        {relationship !== "Single" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-natural-sub/20 rounded-2xl border border-natural-border/20"
          >
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="spouseName">Partner's Name</label>
              <input 
                id="spouseName"
                type="text" 
                value={spouseName}
                onChange={(e) => setSpouseName(e.target.value)}
                placeholder="e.g. Clara" 
                className="w-full bg-white border border-natural-border/30 focus:border-natural-sage/50 px-4 py-2.5 rounded-xl transition-all text-xs focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="spouseRole">Their Role / Vibe in Your Growth</label>
              <input 
                id="spouseRole"
                type="text" 
                value={spouseRole}
                onChange={(e) => setSpouseRole(e.target.value)}
                placeholder="e.g. Secure Anchor, Fellow Dreamer" 
                className="w-full bg-white border border-natural-border/30 focus:border-natural-sage/50 px-4 py-2.5 rounded-xl transition-all text-xs focus:outline-none"
              />
            </div>
          </motion.div>
        )}

        {/* Children Toggle and Dynamic CRUD */}
        <div className="space-y-3 border-t border-natural-border/25 pt-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-natural-heading">Do you have children?</span>
              <p className="text-[10px] text-natural-muted">Helpful for mapping dependents and life roles.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setHasChildren(!hasChildren);
                if(!hasChildren && childrenList.length === 0) {
                  setChildrenList([{ name: "", age: "" }]);
                  setChildrenCount("1");
                } else if (hasChildren) {
                  setChildrenList([]);
                  setChildrenCount("");
                }
              }}
              className={`flex items-center gap-2 text-xs px-4 py-2 rounded-xl border font-bold transition-all ${
                hasChildren 
                  ? "bg-natural-sage text-white border-transparent" 
                  : "bg-natural-sub/30 text-natural-muted border-transparent hover:bg-natural-sub"
              }`}
            >
              {hasChildren ? "Yes" : "No"}
            </button>
          </div>

          {hasChildren && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="space-y-3 p-4 bg-natural-sub/10 rounded-2xl border border-natural-border/30"
            >
              <div className="flex justify-between items-center pb-2 border-b border-natural-border/20">
                <span className="text-[10px] font-black uppercase tracking-widest text-natural-muted">Children List Archive</span>
                <button 
                  type="button"
                  onClick={addChildRow}
                  className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest bg-white border border-natural-border/30 text-natural-heading px-2.5 py-1 rounded-lg hover:bg-natural-sub transition-colors"
                >
                  <Plus size={10} /> Add Child
                </button>
              </div>

              <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                {childrenList.map((child, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <span className="text-[9px] font-bold text-natural-muted w-4">{index + 1}.</span>
                    <input 
                      type="text" 
                      value={child.name}
                      onChange={(e) => updateChildField(index, "name", e.target.value)}
                      placeholder="Child's Name" 
                      className="flex-1 bg-white border border-natural-border/20 focus:border-natural-sage/50 px-3 py-2 rounded-xl transition-all text-xs focus:outline-none"
                    />
                    <input 
                      type="text" 
                      value={child.age}
                      onChange={(e) => updateChildField(index, "age", e.target.value)}
                      placeholder="Age" 
                      className="w-14 bg-white border border-natural-border/20 focus:border-natural-sage/50 px-2 py-2 rounded-xl transition-all text-xs text-center focus:outline-none"
                    />
                    <button 
                      type="button"
                      onClick={() => removeChildRow(index)}
                      className="p-2 border border-red-500/10 hover:border-red-500/35 text-natural-muted hover:text-red-500 hover:bg-red-50/10 rounded-xl transition-all"
                      title="Remove line"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

      </div>
    </div>
  );
}
