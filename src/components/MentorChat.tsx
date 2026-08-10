import React, { useState, useRef, useEffect } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "motion/react";
import { Send, User, Sparkles, Loader2, Paperclip, Image, FileText, X, Archive, CheckCircle2, RefreshCcw, Brain, MessageSquare, Trash2, Play, BookmarkPlus, Undo, Smile, Calendar, Activity, Film, BookOpen, Heart, Compass, Globe, Link2 } from "lucide-react";
import { Tooltip } from "./Tooltip";
import { socialService, Person, PersonTag } from "../services/socialService";
import { mentorService, Attachment } from "../services/mentorService";
import { memoryService, Memory } from "../services/memoryService";
import { useMentorUrl } from '../hooks/useMentorUrl';
import { useMentorAttachments } from '../hooks/useMentorAttachments';
import { useMentorArchive } from '../hooks/useMentorArchive';
import { useMentorEngine, getFriendlyErrorMessage } from '../hooks/useMentorEngine';

import { getMoodById, MOODS } from "../constants";
import DecisionLab from "./DecisionLab";
import MessageBubble from "./MessageBubble";
import WisdomTab from "./MentorChatTabs/WisdomTab";
import FoundationTab from "./MentorChatTabs/FoundationTab";
import { parseMentorResponse } from '../utils/mentorParsing';
import HistoryTab from "./MentorChatTabs/HistoryTab";
import DialogueTab from "./MentorChatTabs/DialogueTab";
import ConfirmationModal from "./MentorChatModals/ConfirmationModal";
import AutoExtractModal from "./MentorChatModals/AutoExtractModal";


import { Message } from "../App";

interface MentorChatProps {
  initialPrompt?: string | null;
  onPromptHandled?: () => void;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  handleSendMessage: (input: string, attachments?: Attachment[], overrideMessage?: string, mood?: string | null, webSearch?: boolean) => Promise<void>;
}

export default function MentorChat({ 
  initialPrompt, 
  onPromptHandled, 
  messages, 
  setMessages, 
  isLoading, 
  setIsLoading, 
  handleSendMessage 
}: MentorChatProps) {
  const [activeSubTab, setActiveSubTab] = useState<"dialogue" | "wisdom" | "foundation" | "history">("dialogue");
  const [showLeftTabs, setShowLeftTabs] = useState(false);
  const [showRightTabs, setShowRightTabs] = useState(false);
  const tabScrollRef = useRef<HTMLDivElement>(null);

  const checkTabScroll = () => {
    if (tabScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tabScrollRef.current;
      setShowLeftTabs(scrollLeft > 10);
      setShowRightTabs(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    const timer = setTimeout(checkTabScroll, 100);
    window.addEventListener('resize', checkTabScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkTabScroll);
    };
  }, []);

  useEffect(() => {
    if (initialPrompt && onPromptHandled) {
      if (initialPrompt.startsWith("MEDITATION_FLOW|||")) {
        const [_, insight, thoughts] = initialPrompt.split("|||");
        
        const insightMsg = { role: "mentor" as const, content: `[CORE_INSIGHT]: Shared reflection often illuminates the path.\n\n[GUIDANCE]: I see you are reflecting on this: "${insight}"`, timestamp: Date.now() - 2000 };
        const userThoughtsMsg = { role: "user" as const, content: thoughts, timestamp: Date.now() - 1000 };
        const newSession = [insightMsg, userThoughtsMsg];
        
        setMessages(newSession);
        const combinedPrompt = `I have been reflecting on this insight: "${insight}". My thoughts are: "${thoughts}". Let us discuss this further.`;
        handleSendMessage("", [], combinedPrompt);

        onPromptHandled();
        return;
      }

      setMessages(prev => {
        let mentorResponse = "";
        if (initialPrompt.startsWith("I was reflecting on this:")) {
          mentorResponse = `I heard your reflection. ${initialPrompt.replace("I was reflecting on this:", "You mentioned:")} How can I help you explore this further?`;
        } else {
          mentorResponse = `I see you are thinking about this reflection: "${initialPrompt}". What thoughts or resonance does this bring up for you?`;
        }

        const lastMessage = prev[prev.length - 1];
        if (lastMessage && lastMessage.content === mentorResponse) return prev;

        return [
          ...prev,
          { role: "mentor", content: mentorResponse, timestamp: Date.now() }
        ];
      });
      onPromptHandled();
    }
  }, [initialPrompt, onPromptHandled, setMessages]);


  const [input, setInput] = useState("");
  const { isUrlInputOpen, setIsUrlInputOpen, urlInput, setUrlInput, isUrlFetching, urlError, setUrlError, handleUrlFetchAndSummarize } = useMentorUrl(setInput);
  const { attachments, setAttachments, handleFileChange, removeAttachment } = useMentorAttachments();
  const { isArchiving, archiveProgress, archiveError, setArchiveError, showArchivedNote, setShowArchivedNote, startFreshAfterCommit, setStartFreshAfterCommit, autoExtracted, setAutoExtracted, pendingAction, setPendingAction, archiveSession } = useMentorArchive();
  const { resonanceMemories, isResonanceOpen, setIsResonanceOpen, isReadingContext, sendSuccess, newSessionSuccess, showNewSessionConfirm, setShowNewSessionConfirm, sessionHistory, setSessionHistory, deletedSession, handleDeleteSession, handleUndeleteSession, startFreshSession, onSend } = useMentorEngine(messages, setMessages, isLoading, setIsLoading, handleSendMessage);

  const [webSearchActive, setWebSearchActive] = useState(false);
  const [isMoodSelectorOpen, setIsMoodSelectorOpen] = useState(false);
  const [currentMoodId, setCurrentMoodId] = useState<string>(memoryService.getCurrentMood()?.content || "neutral");
  const [contextGapQuestion, setContextGapQuestion] = useState<string | null>(null);
  const evaluatedMsgCountRef = useRef<number>(0);

  // Automatically check for context gaps after mentor responds (ONCE per mentor response)
  useEffect(() => {
    if (!isLoading && messages.length >= 2 && messages[messages.length - 1].role === "mentor") {
      if (evaluatedMsgCountRef.current !== messages.length) {
        evaluatedMsgCountRef.current = messages.length;
        mentorService.identifyMissingContext(messages).then(q => {
          if (q) setContextGapQuestion(q);
        }).catch(err => {
          console.warn("Context gap evaluation skipped:", err);
        });
      }
    } else if (messages.length > 0 && messages[messages.length - 1].role === "user") {
      setContextGapQuestion(null);
    }
  }, [isLoading, messages]);
  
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
  const [paddingBottom, setPaddingBottom] = useState(0);
  
  // History management

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  
  const handleMarkComplete = React.useCallback((index: number) => {
    setMessages(prev => prev.map((m, i) => i === index ? { ...m, isComplete: !m.isComplete } : m));
  }, [setMessages]);

  const onConsultStrategy = React.useCallback(() => {
    setActiveSubTab("wisdom");
  }, []);

  // Evolution: Wisdom Path should grow with chats and memories.
  // We collect all strategic reports from active messages and historical sessions.
  const strategicReports = React.useMemo(() => {
    const currentMentorMessages = messages.filter(m => m.role === "mentor");
    const historicalMentorMessages = sessionHistory.flatMap(session => 
      session.filter(m => m.role === "mentor")
    );

    const allMentorMessages = [...historicalMentorMessages, ...currentMentorMessages];
    
    // Sort by timestamp (chronological evolution)
    return allMentorMessages
      .filter(m => {
        const parsed = parseMentorResponse(m.content);
        return parsed.insight || parsed.analysis;
      })
      .sort((a, b) => b.timestamp - a.timestamp); // Newest first for current strategy
  }, [messages, sessionHistory]);

  // Get the latest mentor insight to display at the top
  const latestInsight = React.useMemo(() => {
    if (strategicReports.length > 0) {
      const parsed = parseMentorResponse(strategicReports[0].content);
      return parsed.insight || null;
    }
    return null;
  }, [strategicReports]);

  const handleResumeSession = (session: Message[], index: number) => {
    if (messages.length > 2) {
      mentorService.saveSessionToHistory(messages);
    }
    
    const history = mentorService.getSessionHistory() as Message[][];
    history.splice(index, 1);
    mentorService.setSessionHistory(history);
    setSessionHistory(history);

    setMessages(session);
    setActiveSubTab("dialogue");
  };

  const handleArchivePastSession = async (session: Message[], index: number) => {
    await archiveSession(session);
  };

  // Auto-scroll to bottom of dialogue
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  };

  useEffect(() => {
    if (activeSubTab === "dialogue") {
      // Immediate scroll attempt
      scrollToBottom();
      // Secondary attempt after a short delay to account for framer-motion animations
      const timer = setTimeout(scrollToBottom, 300);
      return () => clearTimeout(timer);
    }
  }, [messages, activeSubTab, isLoading]);

  const onSendLocal = React.useCallback(async (overrideMessage?: string) => {
    await onSend(input, attachments, webSearchActive, setInput, setAttachments, setWebSearchActive, overrideMessage);
  }, [input, attachments, webSearchActive, onSend, setInput, setAttachments, setWebSearchActive]);

  const onSendRetry = React.useCallback((content: string) => {
    onSendLocal(content);
  }, [onSendLocal]);

  const handleArchive = async () => {
    if (messages.length < 3 || isArchiving) return;
    setStartFreshAfterCommit(false);
    await archiveSession(messages);
  };

  const startFreshSessionLocal = async () => {
    await startFreshSession(setActiveSubTab);
  };

  useEffect(() => {
    // If we only have the default initial message (not from a real session), 
    // try to get a personalized opening.
    const isDefaultInitial = messages.length === 1 && 
      messages[0].role === "mentor" && 
      messages[0].content.includes("The path begins with the first honest question");
      
    if (isDefaultInitial && activeSubTab === "dialogue") {
      const getPersonalizedOpening = async () => {
        setIsLoading(true);
        try {
            const opening = await mentorService.getOpeningMessage();
            setMessages([{ role: "mentor", content: opening, timestamp: Date.now() }]);
        } catch (error) {
            setMessages([{ role: "mentor", content: "I'm ready to begin whenever you are.", timestamp: Date.now() }]);
        } finally {
            setIsLoading(false);
        }
      };
      getPersonalizedOpening();
    }
  }, [activeSubTab]);

  const handleNewSession = () => {
    const hasUserResponse = messages.some(m => m.role === 'user');
    if (hasUserResponse) {
      setShowNewSessionConfirm(true);
    } else {
      startFreshSessionLocal();
    }
  };

  const handleArchiveAndNew = async () => {
    await archiveSession(messages, () => {
      setStartFreshAfterCommit(true);
    }, () => {
      startFreshSessionLocal();
    });
  };

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-[90vh] md:h-[calc(100vh-8rem)] w-full max-w-7xl min-w-0 mx-auto card-natural overflow-hidden border-natural-border relative bg-natural-bg shadow-2xl">
      {/* Mentor Hub Tab Switcher */}
      <div className="p-2 border-b border-natural-border bg-white/50 backdrop-blur-md z-30 relative group">
        <AnimatePresence>
          {showLeftTabs && (
            <motion.div 
              key="mentor-left-fade"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute left-0 top-0 bottom-0 w-12 z-20 pointer-events-none bg-gradient-to-r from-white via-white/40 to-transparent md:w-16"
            />
          )}
        </AnimatePresence>
        <div 
          ref={tabScrollRef}
          onScroll={checkTabScroll}
          className="flex p-1 bg-natural-border/20 rounded-2xl w-full max-w-xl mx-auto relative gap-1 overflow-x-auto flex-nowrap no-scrollbar scroll-smooth"
        >
          <button 
            onClick={() => setActiveSubTab("foundation")}
            className={`relative flex-shrink-0 py-2 px-3 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.1em] transition-all rounded-xl z-10 min-w-[80px] ${activeSubTab === "foundation" ? "text-natural-heading" : "text-natural-muted hover:text-natural-text"}`}
          >
            <Brain size={14} />
            Foundation
            {activeSubTab === "foundation" && <motion.div layoutId="mentorSubTab" className="absolute inset-0 bg-white rounded-xl shadow-sm -z-10" />}
          </button>
          <button 
            onClick={() => setActiveSubTab("dialogue")}
            className={`relative flex-shrink-0 py-2 px-3 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.1em] transition-all rounded-xl z-10 min-w-[80px] ${activeSubTab === "dialogue" ? "text-natural-heading" : "text-natural-muted hover:text-natural-text"}`}
          >
            <MessageSquare size={14} />
            Dialogue
            {activeSubTab === "dialogue" && <motion.div layoutId="mentorSubTab" className="absolute inset-0 bg-white rounded-xl shadow-sm -z-10" />}
          </button>
          <button 
            onClick={() => setActiveSubTab("wisdom")}
            className={`relative flex-shrink-0 py-2 px-3 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.1em] transition-all rounded-xl z-10 min-w-[80px] ${activeSubTab === "wisdom" ? "text-natural-heading" : "text-natural-muted hover:text-natural-text"}`}
          >
            <Sparkles size={14} />
            Wisdom Path
            {activeSubTab === "wisdom" && <motion.div layoutId="mentorSubTab" className="absolute inset-0 bg-white rounded-xl shadow-sm -z-10" />}
          </button>
          <button
            onClick={() => setActiveSubTab("history")}
            className={`relative flex-shrink-0 py-2 px-3 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.1em] transition-all rounded-xl z-10 min-w-[80px] ${activeSubTab === "history" ? "text-natural-heading" : "text-natural-muted hover:text-natural-text"}`}
          >
            <Archive size={14} />
            History
            {activeSubTab === "history" && <motion.div layoutId="mentorSubTab" className="absolute inset-0 bg-white rounded-xl shadow-sm -z-10" />}
          </button>
        </div>
        <AnimatePresence>
          {showRightTabs && (
            <motion.div 
              key="mentor-right-fade"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute right-0 top-0 bottom-0 w-12 z-20 pointer-events-none bg-gradient-to-l from-white via-white/40 to-transparent md:w-16"
            />
          )}
        </AnimatePresence>
      </div>

      {activeSubTab === "dialogue" ? (
        <DialogueTab
          messages={messages}
          handleNewSession={handleNewSession}
          newSessionSuccess={newSessionSuccess}
          showArchivedNote={showArchivedNote}
          setPendingAction={setPendingAction as any}
          isArchiving={isArchiving}
          showNewSessionConfirm={showNewSessionConfirm}
          archiveProgress={archiveProgress}
          setShowNewSessionConfirm={setShowNewSessionConfirm}
          handleArchiveAndNew={handleArchiveAndNew}
          startFreshSession={startFreshSessionLocal}
          messagesEndRef={messagesEndRef}
          handleMarkComplete={handleMarkComplete}
          onConsultStrategy={onConsultStrategy}
          urlError={urlError}
          setUrlError={setUrlError}
          isMoodSelectorOpen={isMoodSelectorOpen}
          setIsMoodSelectorOpen={setIsMoodSelectorOpen}
          currentMoodId={currentMoodId}
          setCurrentMoodId={setCurrentMoodId}
          attachments={attachments}
          removeAttachment={removeAttachment}
          isUrlInputOpen={isUrlInputOpen}
          setIsUrlInputOpen={setIsUrlInputOpen}
          urlInput={urlInput}
          setUrlInput={setUrlInput}
          handleUrlFetchAndSummarize={handleUrlFetchAndSummarize}
          isUrlFetching={isUrlFetching}
          isReadingContext={isReadingContext}
          input={input}
          setInput={setInput}
          fileInputRef={fileInputRef}
          handleFileChange={handleFileChange}
          isLoading={isLoading}
          sendSuccess={sendSuccess}
          onSend={onSendLocal}
          onSendRetry={onSendRetry}
          webSearchActive={webSearchActive}
          setWebSearchActive={setWebSearchActive}
          resonanceMemories={resonanceMemories}
          isResonanceOpen={isResonanceOpen}
          setIsResonanceOpen={setIsResonanceOpen}
          formatTime={formatTime}
          contextGapQuestion={contextGapQuestion}
          setContextGapQuestion={setContextGapQuestion}
        />
      ) : activeSubTab === "wisdom" ? (
        <WisdomTab
          strategicReports={strategicReports}
          formatTime={formatTime}
          setActiveSubTab={setActiveSubTab}
        />
      ) : activeSubTab === "foundation" ? (
        <FoundationTab />
      ) : (
        <HistoryTab
          sessionHistory={sessionHistory}
          handleResumeSession={handleResumeSession}
          setPendingAction={setPendingAction as any}
        />
      )}

      <AnimatePresence>
        <ConfirmationModal 
          key="confirm-modal"
          pendingAction={pendingAction}
          setPendingAction={setPendingAction as any}
          isArchiving={isArchiving}
          archiveProgress={archiveProgress}
          handleDeleteSession={handleDeleteSession}
          handleArchive={handleArchive}
          handleArchivePastSession={handleArchivePastSession}
          sessionHistory={sessionHistory}
        />

        <AutoExtractModal
          key="auto-extract-modal"
          autoExtracted={autoExtracted as any}
          setAutoExtracted={setAutoExtracted}
          setShowArchivedNote={setShowArchivedNote}
          startFreshAfterCommit={startFreshAfterCommit}
          startFreshSession={startFreshSessionLocal}
          setStartFreshAfterCommit={setStartFreshAfterCommit}
        />
      </AnimatePresence>

      <AnimatePresence>
        {deletedSession && (
          <motion.div 
            key="deleted-session-toast"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-natural-text text-white px-6 py-3 rounded-full text-xs font-bold shadow-xl flex items-center justify-center gap-4 z-50"
          >
            <span>Session deleted.</span>
            <button onClick={handleUndeleteSession} className="flex items-center gap-1 text-natural-border hover:text-white underline">
              <Undo size={12} /> Undo
            </button>
          </motion.div>
        )}

        {showArchivedNote && (
          <motion.div 
            key="archived-note-toast"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-natural-sage text-white px-6 py-3 rounded-full text-xs shadow-xl flex items-center justify-center gap-2 z-50"
          >
            <CheckCircle2 size={16} />
            Session Insights Stored in Memory Vault
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

