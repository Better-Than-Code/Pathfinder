import React from "react";
import { Ghost, Eye, Loader2, Sparkles, Edit2, Trash2, Bookmark, Tag as TagIcon, Link as LinkIcon, Coffee, Flame, TrendingUp, Ban, User, Briefcase, MapPin, Award, Compass, Clock, BookOpen, Users, Target, Activity, Heart, Quote, Brain } from "lucide-react";
import { Tooltip } from "../Tooltip";
import { Memory, memoryService } from "../../services/memoryService";
import { getMoodById } from "../../constants";
import { parseHabitText, parseProfileMemory } from '../../utils/memoryParsing';

export interface MemoryCardProps {
  memo: Memory;
  info: any;
  cat: any;
  generatingImageUrl: string | null;
  editingId: string | null;
  confirmDeleteId: string | null;
  editingContent: string;
  editingSubCategory: string;
  editingTags: string;
  setEditingContent: (val: string) => void;
  setEditingSubCategory: (val: string) => void;
  setEditingTags: (val: string) => void;
  handleToggleForget: (id: string) => void;
  handleGenerateImage: (memo: Memory) => void;
  handleStartEdit: (memo: Memory) => void;
  handleDelete: (id: string) => void;
  setConfirmDeleteId: (id: string | null) => void;
  handleUpdate: () => void;
  setEditingId: (id: string | null) => void;
  onNavigateToEntity?: (id: string, type: "person" | "memory", label: string) => void;
  isHighlighted?: boolean;
}

export default function MemoryCard({
  memo,
  info,
  cat,
  generatingImageUrl,
  editingId,
  confirmDeleteId,
  editingContent,
  editingSubCategory,
  editingTags,
  setEditingContent,
  setEditingSubCategory,
  setEditingTags,
  handleToggleForget,
  handleGenerateImage,
  handleStartEdit,
  handleDelete,
  setConfirmDeleteId,
  handleUpdate,
  setEditingId,
  onNavigateToEntity,
  isHighlighted
}: MemoryCardProps) {
  return (
    <div 
      id={`memo-card-${memo.id}`}
      className={`group relative p-4 rounded-xl transition-all duration-700 ${
        isHighlighted 
          ? "bg-natural-sage/15 ring-1 ring-natural-sage shadow-md scale-[1.01] duration-300" 
          : memo.isForgotten 
            ? "bg-natural-sub/10 opacity-70" 
            : "hover:bg-natural-sub/5"
      }`}
    >
      {memo.imageUrl && (
        <img src={memo.imageUrl} alt="Memory reflection" className="w-full h-48 object-cover rounded-lg mb-4 shadow-sm" />
      )}
      <div className={`absolute left-0 top-2 bottom-2 w-1 ${info.color.replace('text', 'bg')}/20 rounded-full group-hover:${info.color.replace('text', 'bg')}/40 transition-colors`} />
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <div className="flex flex-col">
            <span className="text-[8px] uppercase tracking-widest font-black text-natural-muted">
              {cat.label} Anchor
              {memo.subCategory && <span className="text-natural-sage ml-1 opacity-70">/ {memo.subCategory}</span>}
            </span>
            <span className="text-[7px] text-natural-muted/60 font-bold uppercase tracking-widest mt-0.5">
              {new Date(memo.createdAt).toLocaleDateString()} • {new Date(memo.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            {memo.tags && memo.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {memo.tags.map((t: string, idx: number) => (
                  <span key={`tag-${idx}-${t}`} className="text-[7px] px-1.5 py-0.5 bg-natural-sage/10 text-natural-sage rounded font-bold uppercase tracking-widest">
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
          {memo.isForgotten && (
            <span className="flex items-center gap-1 text-[8px] uppercase font-bold text-natural-clay bg-natural-clay/10 px-1.5 py-0.5 rounded">
              <Ghost size={8} /> Forgotten
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Tooltip content={memo.isForgotten ? "Pathfinder will no longer use this for context" : "Pathfinder will use this for context"}>
            <button 
              onClick={() => handleToggleForget(memo.id)}
              className={`p-1.5 rounded-lg transition-all ${memo.isForgotten ? "text-natural-clay bg-natural-clay/5" : "text-natural-muted hover:text-natural-sage hover:bg-natural-sage/5"}`}
            >
              {memo.isForgotten ? <Eye size={12} /> : <Ghost size={12} />}
            </button>
          </Tooltip>
          {["personal", "goal"].includes(memo.category) && (
            <Tooltip content="Generate a visual anchor for this memory">
              <button 
                onClick={() => handleGenerateImage(memo)}
                className={`p-1.5 transition-all ${generatingImageUrl === memo.id ? "text-natural-heading" : "text-natural-muted hover:text-natural-sage hover:bg-natural-sage/5 rounded-lg"}`}
                disabled={generatingImageUrl === memo.id}
              >
                {generatingImageUrl === memo.id ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
              </button>
            </Tooltip>
          )}
          <Tooltip content="Refine this knowledge anchor">
            <button 
              onClick={() => handleStartEdit(memo)}
              className="p-1.5 text-natural-muted hover:text-natural-sage hover:bg-natural-sage/5 rounded-lg transition-all"
            >
              <Edit2 size={12} />
            </button>
          </Tooltip>
          {confirmDeleteId === memo.id ? (
            <button 
              onClick={() => {
                handleDelete(memo.id);
                setConfirmDeleteId(null);
              }}
              onMouseLeave={() => setConfirmDeleteId(null)}
              className="p-1.5 text-white bg-red-500 rounded-lg transition-all"
            >
              <Trash2 size={12} />
            </button>
          ) : (
            <Tooltip content="Remove permanently">
              <button 
                onClick={() => setConfirmDeleteId(memo.id)}
                className="p-1.5 text-natural-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
              >
                <Trash2 size={12} />
              </button>
            </Tooltip>
          )}
        </div>
      </div>

      {editingId === memo.id ? (
        <div className="space-y-3">
          <textarea
            value={editingContent}
            onChange={(e) => setEditingContent(e.target.value)}
            className={`w-full text-sm p-4 bg-white border ${info.border} rounded-xl focus:outline-none focus:border-natural-sage transition-all h-32 text-natural-text resize-none shadow-inner`}
            autoFocus
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <Bookmark size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-natural-muted" />
              <input
                type="text"
                placeholder="Sub-category"
                value={editingSubCategory}
                onChange={(e) => setEditingSubCategory(e.target.value)}
                className="w-full text-[9px] pl-8 pr-2 py-1.5 bg-natural-sub/20 border border-natural-border rounded-lg focus:outline-none focus:border-natural-sage transition-all text-natural-text"
              />
            </div>
            <div className="relative">
              <TagIcon size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-natural-muted" />
              <input
                type="text"
                placeholder="Tags"
                value={editingTags}
                onChange={(e) => setEditingTags(e.target.value)}
                className="w-full text-[9px] pl-8 pr-2 py-1.5 bg-natural-sub/20 border border-natural-border rounded-lg focus:outline-none focus:border-natural-sage transition-all text-natural-text"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 text-[9px] uppercase font-bold tracking-widest">
            <button onClick={() => setEditingId(null)} className="px-3 py-1.5 bg-natural-sub text-natural-muted rounded-lg hover:bg-natural-earth">Cancel</button>
            <button onClick={handleUpdate} className="px-3 py-1.5 bg-natural-heading text-white rounded-lg hover:brightness-110">Save Changes</button>
          </div>
        </div>
      ) : memo.category === "mood" ? (
        <div className="flex items-center gap-3 pl-2">
          <div className={`p-1.5 rounded-lg ${getMoodById(memo.content).color}`}>
            {React.cloneElement(getMoodById(memo.content).icon as React.ReactElement, { size: 14 } as any)}
          </div>
          <span className="text-sm font-black uppercase tracking-wider text-natural-heading">{getMoodById(memo.content).label}</span>
        </div>
      ) : memo.category === "book" ? (
        (() => {
          try {
            const parsed = JSON.parse(memo.content);
            return (
              <div className="flex flex-col gap-3 pl-2">
                <div>
                  <h5 className="text-sm font-black text-natural-heading">{parsed.title}</h5>
                  {parsed.author && <p className="text-[10px] text-natural-muted uppercase tracking-widest font-bold mt-1">By {parsed.author}</p>}
                </div>
                {parsed.insight && (
                  <div className="p-4 bg-natural-sage/5 border-l-2 border-natural-sage/30 italic text-sm text-natural-text leading-relaxed">
                    "{parsed.insight}"
                  </div>
                )}
                {parsed.link && (
                  <a 
                    href={parsed.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[9px] text-natural-muted hover:text-natural-sage transition-colors uppercase font-bold tracking-widest self-start"
                  >
                    <LinkIcon size={10} /> View Source
                  </a>
                )}
              </div>
            );
          } catch (e) {
            return <div className="text-sm italic text-natural-text pl-2">{memo.content}</div>;
          }
        })()
      ) : (memo.subCategory === "Habits" || memo.tags?.includes("habit")) ? (
        (() => {
          const { action, text, frequency } = parseHabitText(memo.content);
          
          let styles = {
            bg: "bg-emerald-500/[0.05] text-emerald-700",
            badge: "bg-emerald-500/10 text-emerald-700",
            icon: <Coffee size={14} className="text-emerald-500 shrink-0" />,
            label: "Ongoing Routine"
          };
          
          if (action === "building") {
            styles = {
              bg: "bg-amber-500/[0.05] text-amber-700",
              badge: "bg-amber-500/10 text-amber-700",
              icon: <Flame size={14} className="text-amber-500 shrink-0" />,
              label: "Trying to Build"
            };
          } else if (action === "breaking") {
            styles = {
              bg: "bg-rose-500/[0.05] text-rose-700",
              badge: "bg-rose-500/10 text-rose-700",
              icon: <TrendingUp size={14} className="text-rose-500 shrink-0" />,
              label: "Trying to Break"
            };
          } else if (action === "stopped") {
            styles = {
              bg: "bg-slate-400/[0.05] text-slate-600",
              badge: "bg-slate-100 text-slate-600",
              icon: <Ban size={14} className="text-slate-400 shrink-0" />,
              label: "Stopped / Quit"
            };
          }

          return (
            <div className={`p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 ${styles.bg}`}>
              <div className="flex gap-2.5 items-center">
                {styles.icon}
                <div className="space-y-0.5">
                  <span className={`text-xs font-bold text-natural-text block ${action === 'stopped' ? 'line-through text-natural-muted' : ''}`}>
                    {text}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[8px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider ${styles.badge}`}>
                      {styles.label}
                    </span>
                    {frequency && (
                      <span className="text-[8px] uppercase tracking-wider font-bold text-natural-muted">
                        • {frequency}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })()
      ) : (memo.category === "personal" && (memo.subCategory === "Profile" || (memo.content.includes("Age:") && memo.content.includes("Profession:") && !memo.tags?.includes("habit")))) ? (
        (() => {
          const profile = parseProfileMemory(memo.content);
          const hasDemos = profile.age || profile.profession || profile.location || profile.personalityType;
          const hasRhythms = profile.sleepHabits || profile.dietaryPreferences || profile.energyCycles;
          const hasVision = profile.missionStatement || profile.visionShort || profile.visionLong || profile.coreValues;
          const hasFamily = profile.spouseName || (profile.childrenList && profile.childrenList.length > 0);
          
          return (
            <div className="font-sans space-y-5 pt-1 text-natural-text">
              {/* Demographics inline bullet-spaced bar */}
              {hasDemos && (
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-natural-heading font-medium tracking-wide border-b border-natural-border/10 pb-2.5">
                  {profile.age && (
                    <span>Age {profile.age}</span>
                  )}
                  {profile.profession && (
                    <>
                      <span className="text-natural-muted font-normal">•</span>
                      <span>{profile.profession}</span>
                    </>
                  )}
                  {profile.location && (
                    <>
                      <span className="text-natural-muted font-normal">•</span>
                      <span>{profile.location}</span>
                    </>
                  )}
                  {profile.personalityType && (
                    <>
                      <span className="text-natural-muted font-normal">•</span>
                      <span className="text-natural-sage font-semibold uppercase">{profile.personalityType}</span>
                    </>
                  )}
                </div>
              )}

              {/* Mission Statement: Clean centered or indented italic block */}
              {profile.missionStatement && (
                <div className="py-2 italic text-[13px] leading-relaxed text-natural-heading/90 font-serif">
                  "{profile.missionStatement}"
                </div>
              )}

              {/* Near-Term and Long-Term Horizons */}
              {(profile.visionShort || profile.visionLong) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {profile.visionShort && (
                    <div className="space-y-1">
                      <span className="text-[8px] uppercase tracking-wider font-extrabold text-natural-sage flex items-center gap-1">
                        <Target size={10} /> Horizons
                      </span>
                      <p className="text-[11px] leading-relaxed font-serif text-natural-text">{profile.visionShort}</p>
                    </div>
                  )}
                  {profile.visionLong && (
                    <div className="space-y-1">
                      <span className="text-[8px] uppercase tracking-wider font-extrabold text-natural-clay flex items-center gap-1">
                        <Compass size={10} /> Visions
                      </span>
                      <p className="text-[11px] leading-relaxed font-serif text-natural-text">{profile.visionLong}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Core Convictions */}
              {profile.coreValues && (
                <div className="space-y-1">
                  <span className="text-[8px] uppercase tracking-wider font-bold text-natural-muted block">Core Convictions</span>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {profile.coreValues.split(/[,,|;\n]/).map((v: string) => v.trim()).filter(Boolean).map((val: string, idx: number) => (
                      <span key={`coreval-${idx}-${val}`} className="text-[9px] px-2 py-0.5 bg-natural-sub/40 text-natural-heading rounded font-medium">
                        {val}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Active Roles */}
              {profile.roles && profile.roles.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[8px] uppercase tracking-wider font-bold text-natural-muted block">Active Roles</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    {profile.roles.map((role: any, idx: number) => (
                      <div key={`role-${idx}-${role.roleName || 'role'}`} className="flex items-start gap-1.5">
                        <Award size={10} className="text-natural-sage/70 mt-1 shrink-0" />
                        <div>
                          <strong className="text-natural-heading font-semibold">{role.roleName}</strong>
                          {role.roleStrength && <span className="text-natural-muted font-normal text-[10px] ml-1.5">— {role.roleStrength}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Biological Anchors */}
              {hasRhythms && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[8px] uppercase tracking-wider font-bold text-natural-muted block">Biological Rhythms</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[10px]">
                    {profile.sleepHabits && (
                      <div className="space-y-0.5">
                        <span className="text-[7px] uppercase tracking-widest font-bold text-natural-muted block">Sleep</span>
                        <p className="text-natural-heading font-medium leading-relaxed">{profile.sleepHabits}</p>
                      </div>
                    )}
                    {profile.dietaryPreferences && (
                      <div className="space-y-0.5">
                        <span className="text-[7px] uppercase tracking-widest font-bold text-natural-muted block">Nutrition</span>
                        <p className="text-natural-heading font-medium leading-relaxed">{profile.dietaryPreferences}</p>
                      </div>
                    )}
                    {profile.energyCycles && (
                      <div className="space-y-0.5">
                        <span className="text-[7px] uppercase tracking-widest font-bold text-natural-muted block">Energy</span>
                        <p className="text-natural-heading font-medium leading-relaxed">{profile.energyCycles}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Family Matrix (Spouse, Children) */}
              {hasFamily && (
                <div className="space-y-1 text-[11px] pt-1">
                  <span className="text-[8px] uppercase tracking-wider font-bold text-natural-muted block">Family Relationships</span>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {profile.spouseName && (
                      <div>
                        <span className="text-natural-muted font-medium text-[10px] mr-1">Partner</span>
                        <span className="text-natural-heading font-semibold">{profile.spouseName} ({profile.spouseRole || "Spouse"})</span>
                      </div>
                    )}
                    {profile.childrenList && profile.childrenList.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-natural-muted font-medium text-[10px]">Children</span>
                        <div className="flex flex-wrap gap-1.5">
                          {profile.childrenList.map((child: any, idx: number) => (
                            <span key={`child-${idx}-${child.name || 'child'}`} className="bg-natural-sub/30 text-natural-heading px-1.5 py-0.5 rounded text-[10px] font-medium">
                              {child.name}{child.age ? ` (${child.age})` : ""}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Roots & Early Life */}
              {profile.earlyLife && (
                <div className="space-y-1 pt-1">
                  <span className="text-[8px] uppercase tracking-wider font-bold text-natural-muted block">Roots & Early Life</span>
                  <p className="text-[11.5px] leading-relaxed text-natural-text italic font-serif">
                    {profile.earlyLife}
                  </p>
                </div>
              )}
            </div>
          );
        })()
      ) : (
        <div className="text-sm text-natural-text leading-relaxed whitespace-pre-wrap pl-2 mb-2">
          {memo.content}
        </div>
      )}

      {/* Associative Navigational Rails (Dynamic & Self-Healing Connections) */}
      {(() => {
        const related = memoryService.getRelatedEntities(memo);
        if (related.length === 0) return null;
        return (
          <div className="mt-4 pt-3 border-t border-natural-border/10 flex flex-col gap-1.5 pl-2">
            <span className="text-[7.5px] uppercase tracking-widest font-black text-natural-muted flex items-center gap-1">
              <Brain size={8} className="text-natural-sage" /> Connected Cognitive Links
            </span>
            <div className="flex flex-wrap gap-1.5 mt-0.5">
              {related.map((link, idx) => {
                const isPerson = link.type === "person";
                return (
                  <button
                    key={`link-${link.id}-${idx}`}
                    onClick={() => onNavigateToEntity?.(link.id, link.type, link.label)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-natural-sub/30 hover:bg-natural-sage/10 text-natural-text hover:text-natural-sage transition-all text-left group/link cursor-pointer border border-transparent hover:border-natural-sage/15"
                  >
                    {isPerson ? <User size={9} className="text-natural-clay/70" /> : <Brain size={9} className="text-natural-sage/70 shrink-0" />}
                    <div className="flex flex-col">
                      <span className="text-[9.5px] font-medium leading-tight">{link.label}</span>
                      {link.categoryLabel && (
                        <span className="text-[7.5px] text-natural-muted/70 group-hover/link:text-natural-sage/70 leading-normal mt-0.5">
                          {link.categoryLabel}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
