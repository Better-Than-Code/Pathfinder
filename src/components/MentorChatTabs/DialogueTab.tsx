import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Sparkles, Loader2, Paperclip, FileText, X, Archive, CheckCircle2, RefreshCcw, Brain, Globe, Link2, Compass, HelpCircle, Eye, Shield, Users, ChevronDown, Zap } from "lucide-react";
import { Tooltip } from "../Tooltip";
import MessageBubble from "../MessageBubble";
import { Message } from "../../App";
import { Attachment, mentorService } from "../../services/mentorService";
import { memoryService, Memory } from "../../services/memoryService";
import { socialService } from "../../services/socialService";
import { getMoodById, MOODS } from "../../constants";
import { parseMentorResponse } from "../../utils/mentorParsing";

const PERSONAS = [
  { 
    id: "classic_baseline", 
    name: "Engine A: Classic Baseline", 
    icon: Zap, 
    title: "Original Unadorned Pathfinder Engine", 
    description: "Standard baseline prompt focused purely on general life mentoring without persona overlays.",
    badge: "Classic Baseline"
  },
  { 
    id: "engine_b_council", 
    name: "Engine B: Dynamic Council Engine", 
    icon: Compass, 
    title: "Auto-Context Multi-Mentor Ensemble", 
    description: "Automatically analyzes conversation context to blend Socratic, Jungian, Stoic, Adlerian & Pathfinder mentors into a complete insight.",
    badge: "Socratic • Jungian • Stoic • Adlerian • Pathfinder"
  },
];

export interface DialogueTabProps {
  messages: Message[];
  handleNewSession: () => void;
  newSessionSuccess: boolean;
  showArchivedNote: boolean;
  setPendingAction: React.Dispatch<React.SetStateAction<{ type: 'archive' | 'delete', index: number } | null>>;
  isArchiving: boolean;
  showNewSessionConfirm: boolean;
  archiveProgress: { message: string, percent: number } | null;
  setShowNewSessionConfirm: (val: boolean) => void;
  handleArchiveAndNew: () => void;
  startFreshSession: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  handleMarkComplete: (index: number) => void;
  onConsultStrategy: () => void;
  urlError: string | null;
  setUrlError: (val: string | null) => void;
  isMoodSelectorOpen: boolean;
  setIsMoodSelectorOpen: (val: boolean) => void;
  currentMoodId: string;
  setCurrentMoodId: (val: string) => void;
  attachments: Attachment[];
  removeAttachment: (idx: number) => void;
  isUrlInputOpen: boolean;
  setIsUrlInputOpen: (val: boolean) => void;
  urlInput: string;
  setUrlInput: (val: string) => void;
  handleUrlFetchAndSummarize: () => void;
  isUrlFetching: boolean;
  isReadingContext: boolean;
  input: string;
  setInput: (val: string) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isLoading: boolean;
  sendSuccess: boolean;
  onSend: (override?: string) => void;
  onSendRetry: (content: string) => void;
  webSearchActive: boolean;
  setWebSearchActive: (val: boolean) => void;
  resonanceMemories: Memory[];
  isResonanceOpen: boolean;
  setIsResonanceOpen: (val: boolean) => void;
  formatTime: (ts: number) => string;
  contextGapQuestion: string | null;
  setContextGapQuestion: (val: string | null) => void;
}

export default function DialogueTab(props: DialogueTabProps) {
  const {
    messages, handleNewSession, newSessionSuccess, showArchivedNote, setPendingAction, isArchiving,
    showNewSessionConfirm, archiveProgress, setShowNewSessionConfirm, handleArchiveAndNew, startFreshSession,
    messagesEndRef, handleMarkComplete, onConsultStrategy, urlError, setUrlError, isMoodSelectorOpen,
    setIsMoodSelectorOpen, currentMoodId, setCurrentMoodId, attachments, removeAttachment, isUrlInputOpen,
    setIsUrlInputOpen, urlInput, setUrlInput, handleUrlFetchAndSummarize, isUrlFetching, isReadingContext,
    input, setInput, fileInputRef, handleFileChange, isLoading, sendSuccess, onSend, onSendRetry,
    webSearchActive, setWebSearchActive, resonanceMemories, isResonanceOpen, setIsResonanceOpen,
    formatTime, contextGapQuestion, setContextGapQuestion
  } = props;

  const [contextAnswer, setContextAnswer] = useState("");
  const [groundingNotification, setGroundingNotification] = useState<string | null>(null);
  const [isGroundingActive, setIsGroundingActive] = useState(false);

  const handleContextGapSubmit = () => {
    if (!contextAnswer.trim() || isLoading) return;
    const answer = contextAnswer.trim();
    const question = contextGapQuestion || "";

    // Extract last substantive mentor message to resume thread
    const mentorMsgs = messages.filter(m => m.role === "mentor" && m.content.trim().length > 0);
    const lastMentorMsg = mentorMsgs.length > 0 ? mentorMsgs[mentorMsgs.length - 1].content : "";
    const cleanLastMsg = lastMentorMsg.replace(/\[CORE_INSIGHT\]:[\s\S]*?(\n\n|$)/g, '').replace(/\[ANALYSIS\]:[\s\S]*/g, '').trim();

    const formattedPrompt = `[CONTEXT UPDATE & THREAD RESUMPTION]:
Detail Provided: "${answer}" (Regarding context query: "${question}")

DIRECTIVE:
1. Briefly acknowledge and integrate this context detail in 1 sentence.
2. IMMEDIATELY loop back to resume the active discussion and answer/question you were asking prior to requesting context:
"${cleanLastMsg.substring(0, 300)}"`;

    onSend(formattedPrompt);
    setContextAnswer("");
    setContextGapQuestion(null);

    // Trigger self-grounding asynchronously
    setIsGroundingActive(true);
    mentorService.resolveFoundationGap(question, answer)
      .then((res) => {
        if (res) {
          handleGroundingResult(res);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setIsGroundingActive(false));
  };

  const [activePersonaId, setActivePersonaId] = useState<string>(() => mentorService.getActivePersona());
  const [isPersonaSelectorOpen, setIsPersonaSelectorOpen] = useState(false);

  const activePersonaObj = PERSONAS.find(p => p.id === activePersonaId) || PERSONAS[0];
  const PersonaIcon = activePersonaObj.icon;

  const handleSelectPersona = (id: string) => {
    mentorService.setActivePersona(id);
    setActivePersonaId(id);
    setIsPersonaSelectorOpen(false);
    const selected = PERSONAS.find(p => p.id === id);
    if (selected) {
      setGroundingNotification(`Persona switched to: ${selected.name}`);
      setTimeout(() => setGroundingNotification(null), 4000);
    }
  };

  const handleGroundingResult = (result: any) => {
    try {
      if (!result || result.category === "none") return;

      if (result.category === "social" && result.socialEntity) {
        const entity = result.socialEntity;
        if (entity.name) {
          socialService.addPerson({
            name: entity.name,
            tag: entity.tag || "friend",
            yearsKnown: entity.yearsKnown || 1,
            frequency: entity.frequency || 5,
            importance: 5,
            context: entity.context || "Added from dialogue grounding",
            roleInLife: entity.roleInLife || "",
            familyRole: entity.familyRole || undefined,
            relationshipGoals: ""
          });
          setGroundingNotification(`${entity.name} (${entity.tag === 'family' ? entity.familyRole || 'Family' : entity.tag}) mapped to your social Landscape`);
          setTimeout(() => setGroundingNotification(null), 5000);
        }
      } else if (result.category === "habit" && result.habitEntity) {
        const entity = result.habitEntity;
        if (entity.habitName) {
          const status = entity.status || "practicing";
          const formatted = `${status}: ${entity.habitName}`;
          memoryService.saveMemory(formatted, "personal", ["habit"], "Habits");
          setGroundingNotification(`Habit registered in Vault: ${entity.habitName}`);
          setTimeout(() => setGroundingNotification(null), 5000);
        }
      } else if (result.category === "goal" && result.goalEntity) {
        const entity = result.goalEntity;
        if (entity.goalText) {
          memoryService.saveMemory(entity.goalText, "goal");
          setGroundingNotification(`Goal added to active Vision: ${entity.goalText.substring(0, 30)}${entity.goalText.length > 30 ? '...' : ''}`);
          setTimeout(() => setGroundingNotification(null), 5000);
        }
      } else if (result.category === "backstory" && result.backstoryEntity) {
        const entity = result.backstoryEntity;
        if (entity.detail) {
          const targetCategory = entity.categoryType || "personal";
          memoryService.saveMemory(entity.detail, targetCategory, ["backstory", "history"]);
          setGroundingNotification(`Backstory detail processed into Chronicle`);
          setTimeout(() => setGroundingNotification(null), 5000);
        }
      }
    } catch (e) {
      console.error("Grounding trigger error", e);
    }
  };

  return (
    <>
      <div className="bg-natural-sub/20 px-6 py-3 border-b border-natural-border flex justify-between items-center relative z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-natural-sage animate-pulse" />
            <span className="text-[10px] uppercase font-bold tracking-widest text-natural-muted">Consultation</span>
          </div>

          <div className="relative border-l border-natural-border/50 pl-4">
            <button
              onClick={() => setIsPersonaSelectorOpen(!isPersonaSelectorOpen)}
              className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-natural-heading hover:text-natural-sage transition-colors py-1 px-2.5 bg-white/60 hover:bg-white rounded-full border border-natural-border/60 shadow-xs"
            >
              <PersonaIcon size={12} className="text-natural-sage" />
              <span>{activePersonaObj.name}</span>
              <ChevronDown size={10} className={`transition-transform duration-200 ${isPersonaSelectorOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isPersonaSelectorOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  className="absolute top-full left-4 mt-2 w-80 bg-white border border-natural-border/80 shadow-2xl rounded-2xl p-2.5 z-50 space-y-2"
                >
                  <div className="px-2.5 py-1 text-[9px] uppercase font-black tracking-widest text-natural-muted/80 flex items-center justify-between border-b border-natural-border/30 pb-1.5">
                    <span>Select Intelligence Engine</span>
                    <Sparkles size={10} className="text-natural-sage" />
                  </div>

                  {PERSONAS.map((p) => {
                    const Icon = p.icon;
                    const isSelected = p.id === activePersonaId || (p.id === "engine_b_council" && activePersonaId === "pathfinder_synthesis");
                    return (
                      <button
                        key={p.id}
                        onClick={() => handleSelectPersona(p.id)}
                        className={`w-full flex flex-col p-3 rounded-xl text-left transition-all ${isSelected ? 'bg-natural-sage/10 text-natural-sage font-bold border border-natural-sage/30' : 'hover:bg-natural-sub/50 text-natural-text border border-transparent'}`}
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-natural-sage text-white' : 'bg-natural-sub text-natural-muted'}`}>
                              <Icon size={12} />
                            </div>
                            <span className="text-xs font-bold text-natural-heading">{p.name}</span>
                          </div>
                          {isSelected && <CheckCircle2 size={14} className="text-natural-sage shrink-0" />}
                        </div>
                        <p className="text-[10px] text-natural-muted leading-relaxed font-normal mb-1.5">
                          {p.description}
                        </p>
                        <div className="text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md bg-natural-sub/60 text-natural-muted self-start">
                          {p.badge}
                        </div>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Tooltip content="Reset consultation and start fresh" side="bottom">
            <motion.button 
              whileTap={{ scale: 0.95 }}
              onClick={handleNewSession}
              className={`flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest transition-colors border-l border-natural-border/50 pl-4 ${newSessionSuccess ? 'text-natural-sage' : 'text-natural-muted hover:text-natural-text'}`}
            >
              {newSessionSuccess ? <CheckCircle2 size={12} /> : <RefreshCcw size={12} />}
              {newSessionSuccess ? 'Started' : 'New Session'}
            </motion.button>
          </Tooltip>
        </div>
        <div className="flex items-center gap-4">
          {showArchivedNote ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-natural-sage transition-colors"
            >
              <CheckCircle2 size={12} />
              Saved to Memory
            </motion.div>
          ) : (
            <Tooltip content="Distill key insights into your permanent Memory Vault" side="bottom">
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={() => setPendingAction({ type: 'archive', index: -1 })}
                disabled={messages.length < 3 || isArchiving}
                className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-natural-muted hover:text-natural-sage transition-colors disabled:opacity-30"
              >
                {isArchiving ? <Loader2 size={12} className="animate-spin" /> : <Archive size={12} />}
                Save Session to Memory
              </motion.button>
            </Tooltip>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showNewSessionConfirm && (
          <motion.div 
            key="new-session-confirm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-white/80 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white border border-natural-border shadow-2xl rounded-3xl p-8 max-w-sm w-full text-center space-y-6"
            >
              <div className="w-16 h-16 bg-natural-sub rounded-full flex items-center justify-center mx-auto text-natural-heading">
                <Archive size={32} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-natural-heading mb-2">Preserve these insights?</h3>
                <p className="text-sm text-natural-muted leading-relaxed">
                  This session contains valuable reflections. Would you like to summarize and store them in your Memory Vault before starting fresh?
                </p>
              </div>

              {isArchiving && archiveProgress && (
                <div className="bg-natural-sub/30 rounded-2xl p-4 border border-natural-border/40 text-left space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-natural-muted">
                    <span className="truncate max-w-[180px]">{archiveProgress.message}</span>
                    <span>{archiveProgress.percent}%</span>
                  </div>
                  <div className="w-full bg-natural-sub/50 rounded-full h-1 overflow-hidden">
                    <motion.div 
                      className="bg-natural-heading h-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${archiveProgress.percent}%` }}
                      transition={{ duration: 0.2 }}
                    />
                  </div>
                </div>
              )}
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleArchiveAndNew}
                  disabled={isArchiving}
                  className="w-full py-4 bg-natural-heading text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-natural-text transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  {isArchiving ? <Loader2 size={16} className="animate-spin" /> : <Archive size={16} />}
                  Extract Memories
                </button>
                <button
                  onClick={startFreshSession}
                  className="w-full py-4 bg-white border border-natural-border text-natural-muted rounded-full text-xs font-black uppercase tracking-widest hover:bg-natural-bg transition-all"
                >
                  Just Start New Session
                </button>
                <button
                  onClick={() => setShowNewSessionConfirm(false)}
                  className="text-[10px] font-bold text-natural-muted hover:text-natural-clay uppercase tracking-widest underline underline-offset-4"
                >
                  Go Back to Chat
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showArchivedNote && (
          <motion.div 
            key="archived-success-toast"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-28 left-1/2 -translate-x-1/2 z-10 bg-natural-heading text-white px-4 py-2 rounded-full text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 shadow-xl"
          >
            <CheckCircle2 size={14} /> Session Insights Saved to Vault
          </motion.div>
        )}
        {groundingNotification && (
          <motion.div 
            key="grounding-success-toast"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-28 left-1/2 -translate-x-1/2 z-10 bg-emerald-800 text-white px-4 py-2 rounded-full text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 shadow-xl"
          >
            <CheckCircle2 size={14} className="text-emerald-200" /> {groundingNotification}
          </motion.div>
        )}
        {urlError && (
          <motion.div 
            key="archived-error-toast"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-28 left-1/2 -translate-x-1/2 z-10 bg-natural-clay text-white px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 shadow-xl max-w-[80%] text-center"
          >
            <X size={14} /> {urlError}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-1 md:p-4 space-y-6 scrollbar-hide w-full max-w-full min-w-0">
        <AnimatePresence initial={false}>
          {messages.length > 0 && messages[messages.length - 1].role === "user" && !isLoading && (
            <div key="deep-reflection-wrapper" className="flex justify-center mb-4">
              <Tooltip content="Trigger a structured strategic breakdown of current themes" side="top">
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => onSend("Please provide a deep strategic reflection on our current conversation.")}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-transparent bg-natural-sage/5 text-natural-sage text-[10px] font-black uppercase tracking-widest hover:bg-natural-sage hover:text-white transition-all shadow-sm group"
                >
                  <Brain size={12} className="opacity-70 group-hover:opacity-100" />
                  Request Deep Reflection
                </motion.button>
              </Tooltip>
            </div>
          )}
          {messages.map((m, idx) => {
            const parsed = m.role === "mentor" ? parseMentorResponse(m.content) : null;
            const hasAnalysis = parsed && parsed.analysis && parsed.analysis.length > 0;
            return (
              <MessageBubble 
                key={`msg-${m.role}-${m.timestamp || 0}-${idx}`}
                message={m}
                index={idx}
                parsed={parsed}
                hasAnalysis={hasAnalysis}
                onConsultStrategy={onConsultStrategy}
                onSendRetry={onSendRetry}
                formatTime={formatTime}
                isComplete={m.isComplete}
                onMarkComplete={() => handleMarkComplete(idx)}
              />
            );
          })}
        </AnimatePresence>
        {isLoading && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-natural-heading text-white flex items-center justify-center shadow-sm shrink-0">
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 180, 360]
                }}
                transition={{ 
                  duration: 3, 
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                <Sparkles size={14} />
              </motion.div>
            </div>
            <div className="px-6 py-3.5 rounded-2xl rounded-tl-[4px] bg-white/40 backdrop-blur-md border border-natural-border text-natural-text flex flex-col gap-1 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-natural-muted">Pathfinder is contemplating</span>
                <motion.span 
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, times: [0, 0.5, 1] }}
                  className="flex gap-0.5"
                >
                  <span className="w-1 h-1 rounded-full bg-natural-sage" />
                  <span className="w-1 h-1 rounded-full bg-natural-sage" />
                  <span className="w-1 h-1 rounded-full bg-natural-sage" />
                </motion.span>
              </div>
              <div className="h-1 w-24 bg-natural-sub rounded-full overflow-hidden">
                <motion.div 
                  animate={{ x: [-100, 100] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="h-full w-12 bg-gradient-to-r from-transparent via-natural-sage to-transparent" 
                />
              </div>
            </div>
          </motion.div>
        )}
        <AnimatePresence>
          {isReadingContext && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex justify-center my-4"
            >
              <div className="px-4 py-2 bg-natural-heading text-white rounded-full text-[9px] font-black uppercase tracking-[0.3em] flex items-center gap-3 shadow-xl">
                <Loader2 size={12} className="animate-spin text-natural-sage" />
                Synchronizing Memory Vault
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {contextGapQuestion && !isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="px-4 md:px-6 py-4 rounded-3xl bg-natural-sage/5 border border-natural-sage/20 flex gap-3 md:gap-4 w-full max-w-full min-w-0 shadow-sm overflow-hidden"
            >
              <div className="w-8 h-8 rounded-full bg-natural-sage text-white flex items-center justify-center shrink-0">
                <Brain size={14} />
              </div>
              <div className="flex-1 min-w-0 overflow-hidden">
                <div className="flex items-center justify-between mb-1 gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-natural-sage truncate">Context Requested</span>
                  <button onClick={() => setContextGapQuestion(null)} className="text-natural-muted hover:text-natural-text shrink-0">
                    <X size={12} />
                  </button>
                </div>
                <p className="text-sm text-natural-heading leading-relaxed mb-3 break-words [word-break:break-word]">
                  {contextGapQuestion}
                </p>
                <div className="relative flex items-center w-full min-w-0">
                  <input
                    type="text"
                    value={contextAnswer}
                    onChange={(e) => setContextAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleContextGapSubmit();
                      }
                    }}
                    placeholder="Provide context to enrich the mentor's understanding..."
                    className="w-full bg-white border border-natural-border/60 rounded-xl py-2 pl-3 pr-10 text-sm text-natural-heading placeholder:text-natural-muted/50 focus:outline-none focus:border-natural-sage/40 transition-colors min-w-0"
                  />
                  <button
                    onClick={handleContextGapSubmit}
                    disabled={!contextAnswer.trim() || isLoading}
                    className="absolute right-2 p-1.5 bg-natural-sage text-white rounded-lg disabled:opacity-50 transition-opacity shrink-0"
                  >
                    {isGroundingActive ? (
                      <Loader2 size={12} className="animate-spin text-white" />
                    ) : (
                      <Send size={12} />
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      <div className="p-2 border-t border-natural-border bg-natural-sub/30 space-y-2 relative min-w-0 max-w-full overflow-hidden">
        <AnimatePresence>
          {isResonanceOpen && resonanceMemories.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute bottom-full left-4 right-4 mb-4 z-40"
            >
              <div className="bg-white/95 backdrop-blur-md border border-natural-sage/30 rounded-2xl p-4 shadow-xl shadow-natural-heading/10">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-natural-sage rounded-full animate-pulse" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-natural-sage">Vault Resonance Active</span>
                  </div>
                  <button onClick={() => setIsResonanceOpen(false)} className="text-natural-muted hover:text-natural-text p-1">
                    <X size={12} />
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {resonanceMemories.map((memo, idx) => (
                     <div key={`res-${memo.id}-${idx}`} className="flex items-start gap-2 bg-natural-sage/5 p-2 rounded-xl border border-natural-sage/10">
                        <Brain size={12} className="text-natural-sage mt-0.5 shrink-0" />
                        <p className="text-[10px] text-natural-text leading-tight italic line-clamp-1">
                          "{memo.content.replace(/^• /, '').substring(0, 120)}..."
                        </p>
                     </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {attachments.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap gap-2"
            >
              {attachments.map((att, idx) => {
                const isImage = att.mimeType.startsWith('image/');
                return (
                  <div key={`att-${idx}-${att.name || 'file'}`} className="relative group rounded-xl overflow-hidden shadow-sm border border-natural-border bg-white flex-shrink-0" style={{ width: '70px', height: '70px' }}>
                    {isImage ? (
                      <img src={`data:${att.mimeType};base64,${att.data}`} alt={att.name || "Attachment"} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-2 text-natural-muted bg-natural-sub/30">
                        <FileText size={20} className="mb-1 text-natural-clay" />
                        <span className="truncate w-full text-center text-[8px] font-bold uppercase tracking-wider">{att.name?.split('.').pop() || 'FILE'}</span>
                      </div>
                    )}
                    <button 
                      onClick={() => removeAttachment(idx)} 
                      className="absolute bg-white/90 backdrop-blur-sm top-1 right-1 p-1 rounded-full text-natural-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all shadow-sm"
                      title="Remove attachment"
                    >
                      <X size={10} />
                    </button>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isUrlInputOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="mb-3 p-3.5 bg-sky-50/10 dark:bg-sky-950/20 border border-sky-100/30 rounded-2xl flex flex-col gap-2.5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-natural-text flex items-center gap-1.5">
                  <Link2 size={14} className="text-blue-500" />
                  <span>Fetch & Summarize Webpage</span>
                </span>
                <button
                  onClick={() => {
                    setIsUrlInputOpen(false);
                    setUrlError(null);
                    setUrlInput("");
                  }}
                  className="text-natural-muted hover:text-red-500 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
              
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="Enter webpage URL (e.g. https://example.com/article)"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleUrlFetchAndSummarize();
                    }
                  }}
                  disabled={isUrlFetching}
                  className="flex-1 bg-white border border-natural-border rounded-xl px-3 py-1.5 text-xs text-natural-text focus:outline-none focus:ring-1 focus:ring-natural-sage disabled:bg-gray-50"
                />
                <button
                  onClick={handleUrlFetchAndSummarize}
                  disabled={isUrlFetching || !urlInput.trim()}
                  className="bg-natural-sage hover:bg-natural-sage-dark hover:opacity-90 disabled:opacity-50 text-white font-medium text-xs px-4 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-all focus:outline-none"
                >
                  {isUrlFetching ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <span>Summarize</span>
                  )}
                </button>
              </div>
              
              {urlError && (
                <div className="text-[11px] text-red-600 font-medium pl-1">{urlError}</div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative flex items-end bg-white border border-natural-border rounded-[24px] shadow-sm focus-within:ring-2 focus-within:ring-natural-sage focus-within:border-transparent transition-all p-1.5">
          <div className="flex items-center pb-2">
            <Tooltip content="Share your current focus or mood">
              <button
                onClick={() => setIsMoodSelectorOpen(!isMoodSelectorOpen)}
                className={`pl-3 pr-1 transition-colors flex-shrink-0 focus:outline-none ${isMoodSelectorOpen ? 'text-natural-sage' : 'text-natural-muted hover:text-natural-sage'}`}
              >
                {getMoodById(currentMoodId).icon}
              </button>
            </Tooltip>
            <Tooltip content="Attach relevant documents or images for analysis">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-2 text-natural-muted hover:text-natural-sage transition-colors flex-shrink-0 focus:outline-none"
              >
                <Paperclip size={20} />
              </button>
            </Tooltip>
            <Tooltip content={webSearchActive ? "Disable real-time web search" : "Search external information inline"}>
              <button
                onClick={() => setWebSearchActive(!webSearchActive)}
                className={`px-2 transition-colors flex-shrink-0 focus:outline-none ${webSearchActive ? 'text-blue-500 hover:text-blue-600' : 'text-natural-muted hover:text-blue-500'}`}
              >
                <Globe size={20} className={webSearchActive ? "animate-pulse" : ""} />
              </button>
            </Tooltip>
            <Tooltip content="Summarize webpage with URL inline">
              <button
                type="button"
                onClick={() => setIsUrlInputOpen(!isUrlInputOpen)}
                className={`px-2 transition-colors flex-shrink-0 focus:outline-none ${isUrlInputOpen ? 'text-blue-500 hover:text-blue-600' : 'text-natural-muted hover:text-blue-500'}`}
              >
                <Link2 size={20} className={isUrlInputOpen ? "animate-pulse" : ""} />
              </button>
            </Tooltip>
          </div>

          <textarea
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            rows={1}
            placeholder="Share your reflection..."
            className="flex-1 py-2 px-3 bg-transparent focus:outline-none text-sm text-natural-text placeholder:text-natural-muted resize-none max-h-[200px]"
          />
          
          {isMoodSelectorOpen && (
            <div className="absolute bottom-full left-0 mb-4 p-3 bg-white border border-natural-border shadow-2xl rounded-2xl grid grid-cols-2 gap-2 z-50 w-72">
               {MOODS.map(mood => (
                  <button 
                    key={mood.id}
                    onClick={() => {
                      memoryService.logMood(mood.id, true);
                      setCurrentMoodId(mood.id);
                      setIsMoodSelectorOpen(false);
                    }}
                    className={`flex items-center gap-3 p-2.5 rounded-xl text-xs hover:opacity-80 transition-opacity w-full ${mood.color} ${currentMoodId === mood.id ? 'ring-2 ring-natural-sage shadow-sm' : ''}`}
                  >
                    {mood.icon}
                    <span className="font-bold">{mood.label}</span>
                  </button>
               ))}
            </div>
          )}
          <input 
            type="file"
            ref={fileInputRef as any}
            onChange={handleFileChange}
            multiple
            className="hidden"
            accept="image/*,.pdf,.txt,.md"
          />
          <div className="pr-1 pl-2 pb-1 flex items-center">
            <Tooltip content="Submit reflection to Pathfinder">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => onSend()}
                disabled={isLoading || (!input.trim() && attachments.length === 0)}
                className={`p-2.5 text-white rounded-full flex items-center justify-center transition-all shadow-sm disabled:opacity-30 flex-shrink-0 ${sendSuccess ? 'bg-natural-sage' : 'bg-natural-heading hover:bg-natural-text'}`}
              >
                {sendSuccess ? <CheckCircle2 size={18} /> : <Send size={18} />}
              </motion.button>
            </Tooltip>
          </div>
        </div>
      </div>
      <div className="h-4" />
    </>
  );
}
