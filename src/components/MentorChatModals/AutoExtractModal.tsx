import React from "react";
import { motion } from "motion/react";
import { Brain, Sparkles, Heart, Calendar, Activity, BookOpen, Film, Compass, CheckCircle2, X } from "lucide-react";
import { mentorService } from "../../services/mentorService";

interface AutoExtractModalProps {
  autoExtracted: {
    goals?: (string | { text: string; isNew: boolean })[];
    people?: { name: string; description: string; isNew?: boolean }[];
    events?: { title: string; dateOrTime?: string; description: string; isNew?: boolean }[];
    habits?: (string | { text: string; isNew: boolean })[];
    media?: { title: string; authorOrCreator?: string; type?: string; insight?: string; isNew?: boolean }[];
    backstory?: { detail: string; categoryType: string; isNew?: boolean }[];
  } | null;
  setAutoExtracted: (val: any) => void;
  setShowArchivedNote: (val: boolean) => void;
  startFreshAfterCommit: boolean;
  startFreshSession: () => void;
  setStartFreshAfterCommit: (val: boolean) => void;
}

export default function AutoExtractModal({
  autoExtracted,
  setAutoExtracted,
  setShowArchivedNote,
  startFreshAfterCommit,
  startFreshSession,
  setStartFreshAfterCommit
}: AutoExtractModalProps) {
  if (!autoExtracted) return null;

  const renderBadge = (isNew: boolean | undefined) => {
    if (isNew === false) {
      return (
        <span className="text-[9px] font-bold uppercase tracking-wider text-natural-muted/70 bg-natural-sub/50 border border-natural-border/30 px-1.5 py-0.5 rounded-md inline-flex items-center gap-1 shrink-0 ml-auto select-none">
          In Vault
        </span>
      );
    }
    return (
      <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-100/80 px-1.5 py-0.5 rounded-md inline-flex items-center gap-1 shrink-0 ml-auto select-none">
        + Newly Saved
      </span>
    );
  };

  return (
    <motion.div 
      key="auto-extract-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-white/80 backdrop-blur-md flex items-center justify-center p-4 md:p-6 overflow-y-auto"
    >
      <motion.div 
         key="auto-extract-card"
         initial={{ scale: 0.95, opacity: 0 }}
         animate={{ scale: 1, opacity: 1 }}
         exit={{ scale: 0.95, opacity: 0 }}
         className="bg-white border border-natural-border shadow-2xl rounded-[2.5rem] p-6 md:p-10 max-w-lg w-full space-y-6 max-h-[90vh] flex flex-col"
      >
        <div className="flex items-center gap-3 border-b border-natural-border pb-4">
          <div className="w-12 h-12 bg-natural-sage/10 text-natural-sage rounded-full flex items-center justify-center shrink-0">
            <Brain size={24} />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-black text-natural-heading uppercase tracking-wider">
              Wisdom Extracted from Dialogue
            </h3>
            <p className="text-xs text-natural-muted">
              Pathfinder parsed your dialogue. Confirm which elements to securely store in your Memory Vault:
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-5 pr-1 text-left scrollbar-hide">
          {autoExtracted.goals && autoExtracted.goals.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-natural-sage flex items-center gap-1.5 border-b border-natural-border/20 pb-1">
                <Sparkles size={12} /> Aspirations & Goals
              </h4>
              <ul className="space-y-2 pl-1.5 text-sm text-natural-text">
                {autoExtracted.goals.map((goal, idx) => {
                  const isObj = typeof goal === 'object';
                  const text = isObj ? (goal as any).text : goal;
                  const isNew = isObj ? (goal as any).isNew : true;
                  return (
                    <li key={`goal-${idx}-${text.slice(0, 15)}`} className={`leading-relaxed flex items-start justify-between gap-3 border-b border-natural-border/5 pb-1.5 ${!isNew ? 'opacity-70' : ''}`}>
                      <span className="flex items-start gap-2 pt-0.5 flex-1">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${isNew ? 'bg-emerald-500' : 'bg-natural-muted/40'}`} />
                        <span>{text}</span>
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {renderBadge(isNew)}
                        <button
                          type="button"
                          onClick={() => {
                            const updated = { ...autoExtracted };
                            updated.goals = updated.goals?.filter((_, i) => i !== idx);
                            setAutoExtracted(updated);
                          }}
                          className="p-1 text-natural-muted/60 hover:text-red-500 transition-colors rounded hover:bg-red-50"
                          title="Discard this goal insight"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {autoExtracted.people && autoExtracted.people.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-natural-sage flex items-center gap-1.5 border-b border-natural-border/20 pb-1">
                <Heart size={12} /> Social Circle Updates
              </h4>
              <div className="space-y-2 pl-1.5">
                {autoExtracted.people.map((p, idx) => (
                  <div key={`person-${idx}-${p.name}`} className={`text-sm flex items-start justify-between gap-3 border-b border-natural-border/5 pb-1.5 ${!p.isNew ? 'opacity-70' : ''}`}>
                    <div className="space-y-0.5 flex-1">
                      <span className="font-bold text-natural-heading">{p.name}</span>
                      <span className="text-natural-muted"> — {p.description}</span>
                    </div>
                    {renderBadge(p.isNew)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {autoExtracted.events && autoExtracted.events.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-natural-sage flex items-center gap-1.5 border-b border-natural-border/20 pb-1">
                <Calendar size={12} /> Key Events & Milestones
              </h4>
              <div className="space-y-2 pl-1.5">
                {autoExtracted.events.map((e, idx) => (
                  <div key={`event-${idx}-${e.title}`} className={`text-sm flex items-start justify-between gap-3 border-b border-natural-border/5 pb-1.5 ${!e.isNew ? 'opacity-70' : ''}`}>
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-natural-heading">{e.title}</span>
                        {e.dateOrTime && <span className="text-[10px] text-natural-sage bg-natural-sage/10 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">{e.dateOrTime}</span>}
                      </div>
                      <p className="text-xs text-natural-muted mt-0.5">{e.description}</p>
                    </div>
                    {renderBadge(e.isNew)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {autoExtracted.habits && autoExtracted.habits.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-natural-sage flex items-center gap-1.5 border-b border-natural-border/20 pb-1">
                <Activity size={12} /> Habits & Routines
              </h4>
              <ul className="space-y-2 pl-1.5 text-sm text-natural-text">
                {autoExtracted.habits.map((habit, idx) => {
                  const isObj = typeof habit === 'object';
                  const text = isObj ? (habit as any).text : habit;
                  const isNew = isObj ? (habit as any).isNew : true;
                  return (
                    <li key={`habit-${idx}-${text.slice(0, 15)}`} className={`leading-relaxed flex items-start justify-between gap-3 border-b border-natural-border/5 pb-1.5 ${!isNew ? 'opacity-70' : ''}`}>
                      <span className="flex items-start gap-2 pt-0.5">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${isNew ? 'bg-emerald-500' : 'bg-natural-muted/40'}`} />
                        <span>{text}</span>
                      </span>
                      {renderBadge(isNew)}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {autoExtracted.media && autoExtracted.media.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-natural-sage flex items-center gap-1.5 border-b border-natural-border/20 pb-1">
                <BookOpen size={12} /> Books & Media Resonance
              </h4>
              <div className="space-y-2.5 pl-1.5">
                {autoExtracted.media.map((med, idx) => (
                  <div key={`media-${idx}-${med.title}`} className={`text-sm flex items-start justify-between gap-3 border-b border-natural-border/5 pb-2 ${!med.isNew ? 'opacity-70' : ''}`}>
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {med.type === 'movie' || med.type === 'film' || med.type === 'show' ? <Film size={12} className="text-natural-muted shrink-0" /> : <BookOpen size={12} className="text-natural-muted shrink-0" />}
                        <span className="font-bold text-natural-heading">{med.title}</span>
                        {med.authorOrCreator && <span className="text-[10px] text-natural-muted uppercase font-semibold">by {med.authorOrCreator}</span>}
                      </div>
                      {med.insight && <p className="text-xs text-natural-muted italic leading-relaxed pl-4">"{med.insight}"</p>}
                    </div>
                    {renderBadge(med.isNew)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {autoExtracted.backstory && autoExtracted.backstory.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-natural-sage flex items-center gap-1.5 border-b border-natural-border/20 pb-1">
                <Compass size={12} /> Life History & Context
              </h4>
              <div className="space-y-2 pl-1.5">
                {autoExtracted.backstory.map((item, idx) => (
                  <div key={`backstory-${idx}-${item.categoryType}`} className={`text-sm bg-natural-sage/[0.03] border border-natural-border/30 p-2.5 rounded-2xl flex items-start justify-between gap-3 ${!item.isNew ? 'opacity-70' : ''}`}>
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black uppercase tracking-widest text-natural-sage bg-natural-sage/10 px-2 py-0.5 rounded-full inline-block">
                          {item.categoryType}
                        </span>
                      </div>
                      <p className="text-natural-heading leading-relaxed font-medium">{item.detail}</p>
                    </div>
                    {renderBadge(item.isNew)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-natural-border">
          <button
            type="button"
            onClick={() => {
              mentorService.commitExtractedMemories(autoExtracted as any);
              setAutoExtracted(null);
              setShowArchivedNote(true);
              setTimeout(() => setShowArchivedNote(false), 5000);
              if (startFreshAfterCommit) {
                startFreshSession();
                setStartFreshAfterCommit(false);
              }
            }}
            className="flex-1 py-4 bg-natural-heading text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-natural-text hover:opacity-90 transition-all active:scale-95 shadow-lg flex items-center justify-center gap-2"
          >
            <CheckCircle2 size={16} /> Confirm & Save All
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoExtracted(null);
              if (startFreshAfterCommit) {
                startFreshSession();
                setStartFreshAfterCommit(false);
              }
            }}
            className="flex-1 py-4 bg-white border border-natural-border text-natural-muted rounded-full text-xs font-black uppercase tracking-widest hover:bg-natural-bg transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <X size={16} /> Discard Memories
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}