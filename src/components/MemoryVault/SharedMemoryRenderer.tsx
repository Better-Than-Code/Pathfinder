import React from "react";
import { 
  Ghost, 
  Eye, 
  Sparkles, 
  Tag as TagIcon, 
  Link as LinkIcon, 
  Coffee, 
  Flame, 
  TrendingUp, 
  Ban, 
  User, 
  Briefcase, 
  MapPin, 
  Award, 
  Compass, 
  Clock, 
  BookOpen, 
  Users, 
  Target, 
  Activity, 
  Heart, 
  Quote, 
  Brain, 
  Feather, 
  Shield, 
  Trash2,
  History as HistoryIcon 
} from "lucide-react";
import { Memory } from "../../services/memoryService";
import { getMoodById } from "../../constants";
import { parseHabitText, parseProfileMemory, parseBulletList, parseSocialMemory } from "../../utils/memoryParsing";

interface SharedMemoryRendererProps {
  memo: Memory;
  compact?: boolean;
  onDeleteBullet?: (bulletRaw: string) => void;
}

export default function SharedMemoryRenderer({ memo, compact = false, onDeleteBullet }: SharedMemoryRendererProps) {
  // 1. Mood rendering
  if (memo.category === "mood") {
    const moodInfo = getMoodById(memo.content);
    return (
      <div className={`flex items-center gap-3 ${compact ? "pl-0 py-0.5" : "pl-1.5"}`}>
        <div className={`p-1.5 rounded-lg ${moodInfo.color} shrink-0`}>
          {React.cloneElement(moodInfo.icon as React.ReactElement, { size: compact ? 12 : 14 } as any)}
        </div>
        <div className="flex flex-col">
          <span className={`${compact ? "text-xs" : "text-sm"} font-black uppercase tracking-wider text-natural-heading`}>
            {moodInfo.label}
          </span>
          {compact && (
            <span className="text-[9px] text-natural-muted font-sans mt-0.5">
              Reflected baseline feeling
            </span>
          )}
        </div>
      </div>
    );
  }

  // 1.5 Social Connection Memory Card
  const socialDetail = parseSocialMemory(memo.content);
  if (socialDetail) {
    const isFamily = socialDetail.type === "family";
    return (
      <div className={`p-4 rounded-xl border flex flex-col gap-2.5 ${
        isFamily 
          ? "bg-rose-500/[0.03] border-rose-500/10 text-rose-950" 
          : "bg-emerald-500/[0.03] border-emerald-500/10 text-emerald-950"
      }`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex gap-2.5 items-start">
            <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
              isFamily ? "bg-rose-500/10 text-rose-600" : "bg-emerald-500/10 text-emerald-600"
            }`}>
              {isFamily ? <Heart size={14} /> : <Users size={14} />}
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className={`${compact ? "text-xs font-semibold" : "text-sm font-black"} text-natural-heading block leading-tight`}>
                {socialDetail.name}
              </span>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className={`text-[8px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider ${
                  isFamily ? "bg-rose-500/10 text-rose-700" : "bg-emerald-500/10 text-emerald-700"
                }`}>
                  {isFamily ? "Family member" : `${socialDetail.type.charAt(0).toUpperCase() + socialDetail.type.slice(1)} Connection`}
                </span>
                {socialDetail.role && (
                  <span className="text-[8px] uppercase tracking-wider font-bold text-natural-muted">
                    • Role: {socialDetail.role}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {socialDetail.roleInLife && socialDetail.roleInLife !== "None" && (
          <div className="text-[11px] leading-relaxed text-natural-text pl-1">
            <span className="text-[8px] font-mono font-bold text-natural-muted/70 uppercase tracking-widest block mb-0.5">Archetype / Role in Life</span>
            <p className="font-medium italic">"{socialDetail.roleInLife}"</p>
          </div>
        )}

        {socialDetail.insight && !compact && (
          <div className="text-[11px] leading-relaxed text-natural-text border-t border-natural-border/10 pt-2 pl-1">
            <span className="text-[8px] font-mono font-bold text-natural-muted/70 uppercase tracking-widest block mb-0.5">Dialogue Insight</span>
            <p className="font-serif italic text-natural-heading/85 font-medium">"{socialDetail.insight}"</p>
          </div>
        )}
      </div>
    );
  }

  // 2. Book rendering
  if (memo.category === "book") {
    try {
      const parsed = JSON.parse(memo.content);
      const hasTitle = !!parsed.title;
      if (hasTitle) {
        return (
          <div className={`flex flex-col gap-2.5 ${compact ? "pl-0" : "pl-2"}`}>
            <div>
              <h5 className={`${compact ? "text-xs" : "text-sm"} font-black text-natural-heading leading-tight font-serif`}>
                {parsed.title}
              </h5>
              {parsed.author && (
                <p className="text-[9px] text-natural-muted uppercase tracking-widest font-bold mt-0.5">
                  By {parsed.author}
                </p>
              )}
            </div>
            
            {parsed.insight && (
              <div className={`border-l-2 border-natural-sage/30 italic text-natural-text leading-relaxed font-serif ${
                compact 
                  ? "p-2 bg-natural-sub/10 text-[11px] max-h-24 overflow-hidden text-ellipsis line-clamp-3" 
                  : "p-4 bg-natural-sage/5 text-sm"
              }`}>
                "{parsed.insight}"
              </div>
            )}
            
            {parsed.link && !compact && (
              <a 
                href={parsed.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[9px] text-natural-muted hover:text-natural-sage transition-colors uppercase font-bold tracking-widest self-start mt-0.5"
              >
                <LinkIcon size={10} /> View Source
              </a>
            )}
          </div>
        );
      }
    } catch (_) {
      // If parsing fails, fall back to regex or raw text format
    }
    
    // Check if it follows manual "Book Title: / Author:" formatting
    const bookTitleMatch = memo.content.match(/^Book Title:\s*(.*)$/mi) || memo.content.match(/^Title:\s*(.*)$/mi);
    const authorMatch = memo.content.match(/^Author:\s*(.*)$/mi);
    const conceptMatch = memo.content.match(/^Core Concept:\s*([\s\S]*)$/mi) || memo.content.match(/^Insight:\s*([\s\S]*)$/mi);
    
    if (bookTitleMatch) {
      const title = bookTitleMatch[1].trim();
      const author = authorMatch ? authorMatch[1].trim() : "";
      const insight = conceptMatch ? conceptMatch[1].trim() : memo.content;
      
      return (
        <div className={`flex flex-col gap-2.5 ${compact ? "pl-0" : "pl-2"}`}>
          <div>
            <h5 className={`${compact ? "text-xs" : "text-sm"} font-black text-natural-heading leading-tight font-serif`}>
              {title}
            </h5>
            {author && (
              <p className="text-[9px] text-natural-muted uppercase tracking-widest font-bold mt-0.5">
                By {author}
              </p>
            )}
          </div>
          <div className={`border-l-2 border-natural-sage/30 italic text-natural-text leading-relaxed font-serif ${
            compact 
              ? "p-2 bg-natural-sub/10 text-[11px] max-h-24 overflow-hidden text-ellipsis line-clamp-3" 
              : "p-4 bg-natural-sage/5 text-sm"
          }`}>
            "{insight}"
          </div>
        </div>
      );
    }
  }

  // 3. Habits & Routines
  if (memo.subCategory === "Habits" || memo.tags?.includes("habit") || memo.content.includes("(Frequency:")) {
    const { action, text, frequency } = parseHabitText(memo.content);
    
    let styles = {
      bg: "bg-emerald-500/[0.04] border border-emerald-500/10 text-emerald-800",
      badge: "bg-emerald-500/10 text-emerald-800",
      icon: <Coffee size={compact ? 12 : 14} className="text-emerald-600 shrink-0 mt-0.5" />,
      label: "Ongoing Routine"
    };
    
    if (action === "building") {
      styles = {
        bg: "bg-amber-500/[0.04] border border-amber-500/10 text-amber-800",
        badge: "bg-amber-500/10 text-amber-800",
        icon: <Flame size={compact ? 12 : 14} className="text-amber-600 shrink-0 mt-0.5" />,
        label: "Building Routine"
      };
    } else if (action === "breaking") {
      styles = {
        bg: "bg-rose-500/[0.04] border border-rose-500/10 text-rose-800",
        badge: "bg-rose-500/10 text-rose-800",
        icon: <TrendingUp size={compact ? 12 : 14} className="text-rose-600 shrink-0 mt-0.5" />,
        label: "Breaking Habit"
      };
    } else if (action === "stopped") {
      styles = {
        bg: "bg-slate-400/[0.04] border border-slate-300/15 text-slate-700",
        badge: "bg-slate-100 text-slate-600",
        icon: <Ban size={compact ? 12 : 14} className="text-slate-500 shrink-0 mt-0.5" />,
        label: "Stopped / Legacy"
      };
    }

    return (
      <div className={`rounded-xl flex flex-col ${compact ? "p-3 gap-2" : "p-4 sm:flex-row sm:items-center justify-between gap-3"} ${styles.bg}`}>
        <div className="flex gap-2.5 items-start">
          {styles.icon}
          <div className="space-y-0.5 min-w-0">
            <span className={`${compact ? "text-xs font-semibold" : "text-sm font-bold"} text-natural-heading block leading-tight ${action === 'stopped' ? 'line-through text-natural-muted' : ''}`}>
              {text}
            </span>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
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
  }

  // 4. Foundational User Profile (personal profile heuristically matches)
  if (memo.category === "personal" && (memo.subCategory === "Profile" || (memo.content.includes("Name:") && memo.content.includes("Age:") && memo.content.includes("Profession:") && !memo.tags?.includes("habit") && !memo.tags?.includes("social_matrix") && !memo.tags?.includes("family")))) {
    const profile = parseProfileMemory(memo.content);
    const hasDemos = profile.age || profile.profession || profile.location || profile.personalityType;
    const hasRhythms = profile.sleepHabits || profile.dietaryPreferences || profile.energyCycles;
    const hasVision = profile.missionStatement || profile.visionShort || profile.visionLong || profile.coreValues;
    const hasFamily = profile.spouseName || (profile.childrenList && profile.childrenList.length > 0);

    if (compact) {
      // In compact mode (home widget), render a elegant, bite-sized typographic journal summarizing the profile.
      return (
        <div className="font-sans space-y-3.5 pt-0.5 text-natural-text">
          {profile.name && (
            <div className="border-b border-natural-border/10 pb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-natural-muted mb-0.5">Foundational Identity</h4>
              <p className="text-sm font-black text-natural-heading leading-tight">{profile.name} {profile.profession ? `— ${profile.profession}` : ""}</p>
            </div>
          )}

          {profile.missionStatement && (
            <div className="py-1 italic text-xs leading-relaxed text-natural-heading/90 font-serif border-l border-natural-sage/30 pl-2.5">
              "{profile.missionStatement}"
            </div>
          )}

          {!profile.missionStatement && hasDemos && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-natural-heading font-medium tracking-wide">
              {profile.age && <span>Age {profile.age}</span>}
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

          {profile.roles && profile.roles.length > 0 && (
            <div className="space-y-1">
              <span className="text-[8px] uppercase tracking-wider font-bold text-natural-muted block">Core Life Channels</span>
              <div className="flex flex-wrap gap-1.5">
                {profile.roles.slice(0, 3).map((role: any, idx: number) => (
                  <span key={`comp-role-${idx}`} className="text-[9px] font-medium bg-natural-sub/30 px-2 py-0.5 rounded text-natural-heading">
                    {role.roleName}
                  </span>
                ))}
                {profile.roles.length > 3 && (
                  <span className="text-[8px] font-bold text-natural-muted px-1 py-0.5">
                    +{profile.roles.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      );
    }

    // Full Expanded Renderer for Knowledge Vault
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
  }

  // 5. Bullet Lists / Checklists / Multiple items
  const bullets = parseBulletList(memo.content);
  if (bullets.length > 0) {
    const getBulletIcon = (catId: string) => {
      switch (catId) {
        case "value": return <Brain size={14} className="text-natural-sage shrink-0" />;
        case "goal": return <Target size={14} className="text-natural-heading shrink-0" />;
        case "lesson": return <HistoryIcon size={14} className="text-natural-clay shrink-0" />;
        case "constraint": return <Shield size={14} className="text-natural-muted shrink-0" />;
        case "wisdom": return <Quote size={14} className="text-natural-clay shrink-0" />;
        case "journal": return <Feather size={14} className="text-natural-sage shrink-0" />;
        default: return <Sparkles size={14} className="text-natural-muted shrink-0" />;
      }
    };

    // Slice bullet points in compact mode to fit the widget cleanly
    const displayedBullets = compact ? bullets.slice(0, 3) : bullets;
    const remainingCount = bullets.length - displayedBullets.length;

    return (
      <div className={`space-y-2 ${compact ? "pt-0" : "pt-1"}`}>
        {displayedBullets.map((bullet, idx) => (
          <div 
            key={`bullet-${memo.id}-${idx}`}
            className={`flex items-start justify-between gap-3 p-2.5 rounded-xl transition-all duration-300 group/bullet ${
              compact 
                ? "bg-natural-sub/5 hover:bg-natural-sub/10 border-0" 
                : "hover:bg-natural-sub/10 border border-transparent"
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <div className="mt-0.5 shrink-0">
                {getBulletIcon(memo.category)}
              </div>
              <div className="space-y-0.5 flex-1 min-w-0">
                {bullet.title ? (
                  <div className={`${compact ? "text-xs" : "text-sm"} font-sans leading-relaxed`}>
                    <strong className="text-natural-heading font-extrabold mr-1.5">{bullet.title}</strong>
                    <span className="text-natural-text/90 font-medium">{bullet.detail}</span>
                  </div>
                ) : (
                  <p className={`${compact ? "text-xs" : "text-sm"} text-natural-text/90 font-sans font-medium leading-relaxed`}>
                    {bullet.detail}
                  </p>
                )}
                
                {bullet.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {bullet.tags.map((t, tIdx) => (
                      <span key={`btag-${idx}-${tIdx}`} className="text-[7px] px-1 py-0.2 bg-natural-sage/10 text-natural-sage rounded font-bold uppercase tracking-widest">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {onDeleteBullet && !compact && (
              <button
                onClick={() => onDeleteBullet(bullet.raw)}
                className="p-1 rounded-md text-transparent group-hover/bullet:text-natural-clay/50 hover:group-hover/bullet:text-natural-clay hover:bg-natural-clay/5 transition-all self-start shrink-0"
                title="Remove this entry"
              >
                <Trash2 size={11} />
              </button>
            )}
          </div>
        ))}
        {remainingCount > 0 && (
          <p className="text-[9px] text-natural-muted font-bold uppercase tracking-wider pl-1.5 pt-0.5">
            + {remainingCount} more entries in Knowledge Vault
          </p>
        )}
      </div>
    );
  }

  // 6. Default Fallback rendering for generic / standard text memories
  const paragraphs = memo.content.split("\n\n").map(p => p.trim()).filter(Boolean);
  
  if (compact) {
    // Truncate long text elegantly with beautiful line clamps in the dashboard widget
    return (
      <div className="space-y-2 font-serif text-natural-text">
        {memo.category === "wisdom" && (
          <Quote size={12} className="text-natural-clay/30 mb-1" />
        )}
        <p className="text-xs italic leading-relaxed text-natural-text/90 line-clamp-4 pl-1">
          {memo.content}
        </p>
      </div>
    );
  }

  // Expanded render (Knowledge Card standard)
  return (
    <div className={`space-y-3 pl-2 mb-2 font-serif text-natural-text leading-relaxed whitespace-pre-wrap text-sm`}>
      {memo.category === "wisdom" && (
        <Quote size={16} className="text-natural-clay/30 mb-1.5 shrink-0" />
      )}
      {paragraphs.map((para, idx) => (
        <p key={`para-${idx}`} className={memo.category === "wisdom" ? "italic" : ""}>
          {para}
        </p>
      ))}
    </div>
  );
}
