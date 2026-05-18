import React, { useState, useRef, useEffect } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "motion/react";
import { Send, User, Sparkles, Loader2, Paperclip, Image, FileText, X, Archive, CheckCircle2, RefreshCcw, Brain, MessageSquare, Trash2, Play, BookmarkPlus, Undo, Smile } from "lucide-react";
import { mentorService, Attachment } from "../services/mentorService";
import { memoryService } from "../services/memoryService";
import { getMoodById, MOODS } from "../constants";
import DecisionLab from "./DecisionLab";
import MessageBubble from "./MessageBubble";
import { Message } from "../App";

interface MentorChatProps {
  initialPrompt?: string | null;
  onPromptHandled?: () => void;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  handleSendMessage: (input: string, attachments?: Attachment[], overrideMessage?: string, mood?: string | null) => Promise<void>;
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
  const [isArchiving, setIsArchiving] = useState(false);
  const [isReadingContext, setIsReadingContext] = useState(false);
  const [showArchivedNote, setShowArchivedNote] = useState(false);
  const [isMoodSelectorOpen, setIsMoodSelectorOpen] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [paddingBottom, setPaddingBottom] = useState(0);
  const [newSessionSuccess, setNewSessionSuccess] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [showNewSessionConfirm, setShowNewSessionConfirm] = useState(false);
  
  // History management
  const [sessionHistory, setSessionHistory] = useState<Message[][]>(mentorService.getSessionHistory() as Message[][]);
  const [deletedSession, setDeletedSession] = useState<{ index: number, session: Message[] } | null>(null);
  const [pendingAction, setPendingAction] = useState<{ type: 'archive' | 'delete', index: number } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parseMentorResponse = (content: string) => {
    // Define structural tags for parsing
    const tagMarkers = ["CORE_INSIGHT", "GUIDANCE", "ANALYSIS"];

    // Helper to remove any lingering tag markers from a string
    const stripTags = (str: string) => {
      let result = str;
      tagMarkers.forEach(tag => {
        // Regex to remove the tag marker and optional colon/whitespace, e.g., "[GUIDANCE]:"
        const regex = new RegExp(`\\[${tag}\\]:?\\s*`, 'gi');
        result = result.replace(regex, '');
      });
      return result.trim();
    };

    // 1. Try to extract using standard tag-based patterns
    const insightMatch = content.match(/\[CORE_INSIGHT\]:?\s*([\s\S]*?)(?=\[GUIDANCE\]|\[ANALYSIS\]|$)/i);
    const guidanceMatch = content.match(/\[GUIDANCE\]:?\s*([\s\S]*?)(?=\[CORE_INSIGHT\]|\[ANALYSIS\]|$)/i);
    const analysisMatch = content.match(/\[ANALYSIS\]:?\s*([\s\S]*?)(?=\[CORE_INSIGHT\]|\[GUIDANCE\]|$)/i);

    if (insightMatch || guidanceMatch || analysisMatch) {
       const rawAnalysis = analysisMatch ? analysisMatch[1] : "";
       const actionsMatch = rawAnalysis.match(/### Strategic Actions\s*([\s\S]*?)(?=###|$)/i);
       const reflectionMatch = rawAnalysis.match(/### A Question for Reflection\s*([\s\S]*?)(?=###|$)/i);

       return {
         insight: insightMatch ? stripTags(insightMatch[1]) : "",
         guidance: insightMatch ? stripTags(insightMatch[1]) : (guidanceMatch ? stripTags(guidanceMatch[1]) : ""),
         analysis: analysisMatch ? stripTags(rawAnalysis) : "",
         actions: actionsMatch ? actionsMatch[1].trim().split('\n')
            .map(line => line.replace(/^[\-\*\d\.\s]+/, '').trim())
            .filter(line => line.length > 5 && line.length < 100).slice(0, 3) : [],
         reflectionQuestion: reflectionMatch ? reflectionMatch[1].trim() : ""
       };
    }

    // 2. If no tags, fall back to "concise conversational" logic, ensuring it's sanitized
    const textWithoutTags = stripTags(content);
    const parts = textWithoutTags.split(/\n\n+/);
    return {
      insight: "",
      guidance: parts[0] || "",
      analysis: "",
      actions: [] as string[],
      reflectionQuestion: ""
    };
  };

  const handleMarkComplete = (index: number) => {
    setMessages(prev => prev.map((m, i) => i === index ? { ...m, isComplete: !m.isComplete } : m));
  };

  const getFriendlyErrorMessage = (error: any): string => {
    const message = error instanceof Error ? error.message : String(error);
    if (message.toLowerCase().includes("failed to fetch") || message.toLowerCase().includes("offline")) {
      return "It seems there's a network issue. Please check your connection to continue our conversation.";
    }
    if (message.includes("429") || message.toLowerCase().includes("rate limit")) {
      return "I'm receiving many requests right now. Let's pause for a moment, and then we can continue.";
    }
    if (message.includes("401") || message.toLowerCase().includes("unauthorized")) {
      return "It seems our session needs a refresh. Please try reloading the page.";
    }
    return "Something didn't quite work as expected. Let's try that again in a moment.";
  };

  // Evolution: Wisdom Path should grow with chats and memories.
  // We collect all strategic reports from active messages and historical sessions.
  const getAllStrategicReports = () => {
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
  };

  const strategicReports = getAllStrategicReports();

  // Get the latest mentor insight to display at the top
  const getLatestInsight = () => {
    if (strategicReports.length > 0) {
      const parsed = parseMentorResponse(strategicReports[0].content);
      return parsed.insight || null;
    }
    return null;
  };

  const latestInsight = getLatestInsight();

  const handleDeleteSession = (index: number) => {
    const history = [...sessionHistory];
    const removed = history.splice(index, 1)[0];
    setSessionHistory(history);
    mentorService.setSessionHistory(history);
    setDeletedSession({ index, session: removed });
    
    setTimeout(() => {
      setDeletedSession(prev => prev?.index === index ? null : prev);
    }, 5000);
  };

  const handleUndeleteSession = () => {
    if (!deletedSession) return;
    const history = [...sessionHistory];
    history.splice(deletedSession.index, 0, deletedSession.session);
    setSessionHistory(history);
    mentorService.setSessionHistory(history);
    setDeletedSession(null);
  };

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
    try {
      await mentorService.summarizeAndStoreSession(session);
      setShowArchivedNote(true);
      setTimeout(() => setShowArchivedNote(false), 3000);
    } catch (error) {
      setArchiveError(getFriendlyErrorMessage(error));
      setTimeout(() => setArchiveError(null), 8000);
    }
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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: Attachment[] = [];
    for (const file of Array.from(files) as File[]) {
      const reader = new FileReader();
      const promise = new Promise<Attachment>((resolve) => {
        reader.onload = (event) => {
          const result = event.target?.result as string;
          const base64 = result.split(',')[1];
          resolve({
            mimeType: file.type || "application/octet-stream",
            data: base64,
            name: file.name
          });
        };
        reader.readAsDataURL(file);
      });
      newAttachments.push(await promise);
    }
    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const onSend = async (overrideMessage?: string) => {
    if ((!input.trim() && !overrideMessage && attachments.length === 0) || isLoading) return;

    const mood = memoryService.getCurrentMood()?.content;
    
    const msg = (overrideMessage || input).trim();
    const currentAtts = [...attachments];
    
    if (!overrideMessage) setInput("");
    setAttachments([]);
    setSendSuccess(true);
    setTimeout(() => setSendSuccess(false), 1000);
    
    // Virtual delay to show "Context Synchronizing"
    setIsReadingContext(true);
    await new Promise(r => setTimeout(r, 1200));
    setIsReadingContext(false);

    try {
      await handleSendMessage(msg, currentAtts, overrideMessage, mood);
    } catch (error) {
      console.error("SendMessage error details:", error);
      // We need to surface this in the UI since the user sent the message
      setMessages(prev => [
        ...prev,
        {
          role: "mentor",
          content: `I'm sorry, I couldn't process your message. ${getFriendlyErrorMessage(error)}`,
          timestamp: Date.now(),
          isError: true,
          originalPayload: msg
        }
      ]);
    }
  };

  const handleArchive = async () => {
    if (messages.length < 3 || isArchiving) return;

    setIsArchiving(true);
    try {
      setArchiveError(null);
      await mentorService.summarizeAndStoreSession(messages);
      setShowArchivedNote(true);
      setTimeout(() => setShowArchivedNote(false), 5000);
    } catch (error: any) {
      console.error("Archive error details:", error);
      setArchiveError(getFriendlyErrorMessage(error));
      setTimeout(() => setArchiveError(null), 8000);
    } finally {
      setIsArchiving(false);
    }
  };

  const startFreshSession = async () => {
    if (messages.length > 2) {
      mentorService.saveSessionToHistory(messages);
      setSessionHistory(mentorService.getSessionHistory() as Message[][]);
    }

    setIsLoading(true);
    try {
      const openingContent = await mentorService.getOpeningMessage();
    
      const newMessages: Message[] = [
        { role: "mentor", content: openingContent, timestamp: Date.now() }
      ];
      setMessages(newMessages);
    } catch(error) {
      setMessages([{ role: "mentor", content: "I'm ready to begin whenever you are. " + getFriendlyErrorMessage(error), timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
    }
    setActiveSubTab("dialogue");
    setNewSessionSuccess(true);
    setShowNewSessionConfirm(false);
    setTimeout(() => setNewSessionSuccess(false), 2000);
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
      startFreshSession();
    }
  };

  const handleArchiveAndNew = async () => {
    setIsArchiving(true);
    try {
      setArchiveError(null);
      await mentorService.summarizeAndStoreSession(messages);
      setShowArchivedNote(true);
      setTimeout(() => setShowArchivedNote(false), 5000);
      startFreshSession();
    } catch (error: any) {
      console.error("Archive error during new session:", error);
      setArchiveError(getFriendlyErrorMessage(error));
      setTimeout(() => setArchiveError(null), 8000);
      startFreshSession();
    } finally {
      setIsArchiving(false);
    }
  };

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-[90vh] md:h-[calc(100vh-8rem)] max-w-7xl mx-auto card-natural overflow-hidden border-natural-border relative bg-natural-bg shadow-2xl">
      {/* Mentor Hub Tab Switcher */}
      <div className="p-2 border-b border-natural-border bg-white/50 backdrop-blur-md z-30">
        <div className="flex p-1 bg-natural-border/20 rounded-2xl w-full max-w-xl mx-auto relative gap-1 overflow-x-auto flex-nowrap scrollbar-hide">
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
      </div>

      {activeSubTab === "dialogue" ? (
        <>
          <div className="bg-natural-sub/20 px-6 py-3 border-b border-natural-border flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-natural-sage animate-pulse" />
                <span className="text-[10px] uppercase font-bold tracking-widest text-natural-muted">Consultation</span>
              </div>
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={handleNewSession}
                className={`flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest transition-colors border-l border-natural-border/50 pl-4 ${newSessionSuccess ? 'text-natural-sage' : 'text-natural-muted hover:text-natural-text'}`}
              >
                {newSessionSuccess ? <CheckCircle2 size={12} /> : <RefreshCcw size={12} />}
                {newSessionSuccess ? 'Started' : 'New Session'}
              </motion.button>
            </div>
            <div className="flex items-center gap-4">
              {showArchivedNote ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-natural-sage transition-colors"
                >
                  <CheckCircle2 size={12} />
                  Vaulted
                </motion.div>
              ) : (
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPendingAction({ type: 'archive', index: -1 })}
                  disabled={messages.length < 3 || isArchiving}
                  className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-natural-muted hover:text-natural-sage transition-colors disabled:opacity-30"
                >
                  {isArchiving ? <Loader2 size={12} className="animate-spin" /> : <Archive size={12} />}
                  Archive
                </motion.button>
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
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={handleArchiveAndNew}
                      disabled={isArchiving}
                      className="w-full py-4 bg-natural-heading text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-natural-text transition-all flex items-center justify-center gap-2 shadow-lg"
                    >
                      {isArchiving ? <Loader2 size={16} className="animate-spin" /> : <Archive size={16} />}
                      Summarize & Archive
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
            {archiveError && (
              <motion.div 
                key="archived-error-toast"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute top-28 left-1/2 -translate-x-1/2 z-10 bg-natural-clay text-white px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 shadow-xl max-w-[80%] text-center"
              >
                <X size={14} /> {archiveError}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex-1 overflow-y-auto p-1 md:p-4 space-y-6 scrollbar-hide">
            <AnimatePresence initial={false}>
              {messages.map((m, idx) => {
                const parsed = m.role === "mentor" ? parseMentorResponse(m.content) : null;
                const hasAnalysis = parsed && parsed.analysis && parsed.analysis.length > 0;
                return (
                  <MessageBubble 
                    key={idx}
                    message={m}
                    index={idx}
                    parsed={parsed}
                    hasAnalysis={hasAnalysis}
                    onConsultStrategy={() => setActiveSubTab("wisdom")}
                    onSendRetry={onSend}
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
            <div ref={messagesEndRef} />
          </div>

          <div className="p-2 border-t border-natural-border bg-natural-sub/30 space-y-2">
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
                      <div key={idx} className="relative group rounded-xl overflow-hidden shadow-sm border border-natural-border bg-white flex-shrink-0" style={{ width: '70px', height: '70px' }}>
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

            <div className="relative flex items-center bg-white border border-natural-border rounded-full shadow-sm focus-within:ring-2 focus-within:ring-natural-sage focus-within:border-transparent transition-all">
              <button
                onClick={() => setIsMoodSelectorOpen(!isMoodSelectorOpen)}
                className={`pl-4 pr-1 transition-colors flex-shrink-0 focus:outline-none ${isMoodSelectorOpen ? 'text-natural-sage' : 'text-natural-muted hover:text-natural-sage'}`}
                title="Select mood"
              >
                <Smile size={20} />
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="pl-2 pr-2 text-natural-muted hover:text-natural-sage transition-colors flex-shrink-0 focus:outline-none"
                title="Attach images or documents"
              >
                <Paperclip size={20} />
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSend()}
                placeholder="Share your reflection..."
                className="flex-1 py-2 px-3 bg-transparent focus:outline-none text-sm text-natural-text placeholder:text-natural-muted"
              />
              
              {isMoodSelectorOpen && (
                <div className="absolute bottom-full left-0 mb-2 p-2 bg-white border border-natural-border shadow-xl rounded-2xl flex flex-wrap gap-1 z-50 w-64">
                   {MOODS.map(mood => (
                      <button 
                        key={mood.id}
                        onClick={() => {
                          memoryService.logMood(mood.id, true);
                          setIsMoodSelectorOpen(false);
                          // Force a re-render or update state if needed, but for now this is okay as it writes to localStorage
                        }}
                        className={`flex items-center gap-2 p-2 rounded-xl text-xs hover:opacity-80 transition-opacity ${mood.color}`}
                      >
                        {mood.icon}
                        {mood.label}
                      </button>
                   ))}
                </div>
              )}
              <input 
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple
                className="hidden"
                accept="image/*,.pdf,.txt,.md"
              />
              <div className="pr-2 pl-2 flex items-center">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onSend()}
                  disabled={isLoading || (!input.trim() && attachments.length === 0)}
                  className={`p-3 text-white rounded-full flex items-center justify-center transition-all shadow-sm disabled:opacity-30 flex-shrink-0 ${sendSuccess ? 'bg-natural-sage' : 'bg-natural-heading hover:bg-natural-text'}`}
                  title="Send message"
                >
                  {sendSuccess ? <CheckCircle2 size={18} /> : <Send size={18} />}
                </motion.button>
              </div>
            </div>
          </div>

          {/* New Dynamic Suggestion Section */}
          {!isLoading && messages.length > 0 && messages[messages.length-1].role === 'mentor' && (
             <div className="px-6 py-3 flex gap-2 overflow-x-auto scrollbar-hide border-t border-natural-border/20 bg-natural-sub/20">
              {(() => {
                const lastMsg = messages[messages.length-1];
                const parsed = parseMentorResponse(lastMsg.content);
                const content = lastMsg.content.toLowerCase();
                
                const suggestions = [...(parsed?.actions || [])];
                if (content.includes("strategy") || content.includes("plan")) suggestions.push("How to implement this?");
                if (content.includes("emotion") || content.includes("feeling")) suggestions.push("How to process this?");
                if (suggestions.length === 0) {
                    suggestions.push("Tell me more", "Explore options", "What are the risks?");
                }
                
                return suggestions.slice(0, 4).map((action, i) => (
                  <motion.button 
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={() => onSend(action.includes("?") ? action : `I'd like to explore this: ${action}`)}
                    className="px-4 py-2 bg-white border border-natural-border rounded-full text-[10px] font-black uppercase tracking-widest text-natural-muted hover:bg-natural-sage hover:text-white hover:border-natural-sage transition-all shadow-sm whitespace-nowrap"
                  >
                    {action}
                  </motion.button>
                ));
              })()}
             </div>
          )}
        </>
      ) : activeSubTab === "wisdom" ? (
        <motion.div 
          key="wisdom-view"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-hide bg-natural-bg/30"
        >
          <div className="max-w-2xl mx-auto space-y-12 pb-20">
             <header className="text-center space-y-3 py-16">
              <div className="w-20 h-20 bg-natural-heading text-white rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl relative">
                 <Sparkles size={36} />
                 <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-natural-sage rounded-full flex items-center justify-center border-4 border-natural-bg">
                    <Brain size={16} className="text-white" />
                 </div>
              </div>
              <h3 className="text-5xl serif text-natural-heading italic tracking-tight">Perspective Hub</h3>
              <p className="text-[10px] text-natural-muted uppercase font-black tracking-[0.5em] mb-2 text-center">Road Across Crossroads</p>
              <div className="flex items-center justify-center gap-4 text-[9px] uppercase font-black tracking-[0.4em] text-natural-muted">
                 <div className="w-12 h-[1px] bg-natural-border" />
                 Pathfinder 3.1 Online
                 <div className="w-12 h-[1px] bg-natural-border" />
              </div>
            </header>

            <div className="px-4 space-y-16">
              {strategicReports.map((m, i) => {
                const parsed = parseMentorResponse(m.content);

                return (
                  <motion.div 
                    key={`strategic-report-${m.timestamp}-${i}`}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="relative"
                  >
                    <div className="flex items-center gap-6 mb-10">
                       <span className="text-[10px] font-black tracking-widest text-natural-muted min-w-[120px]">
                         {new Date(m.timestamp).toLocaleDateString(undefined, { month: 'short', day: '2-digit', year: 'numeric' })}
                       </span>
                       <div className="flex-1 h-[1px] bg-natural-border" />
                       <span className="text-[9px] font-bold text-natural-border uppercase tracking-widest">{formatTime(m.timestamp)}</span>
                    </div>

                    <div className="space-y-10">
                      {parsed.insight && (
                        <div className="p-10 md:p-14 bg-white border border-natural-border rounded-[3rem] shadow-sm relative group overflow-hidden">
                          <Play size={48} className="absolute -top-6 -right-6 text-natural-heading opacity-5 rotate-12" />
                          <span className="text-[9px] uppercase font-black tracking-[0.3em] text-natural-sage block mb-8">Core Frequency</span>
                          <p className="text-3xl serif italic text-natural-heading leading-[1.45] text-balance">
                            "{parsed.insight}"
                          </p>
                        </div>
                      )}

                      {parsed.analysis && (
                        <div className="card-natural p-12 md:p-16 border-natural-border shadow-2xl bg-natural-bg/50 backdrop-blur-sm relative rounded-[3rem]">
                           <div className="absolute top-0 right-12 w-px h-12 bg-natural-heading" />
                           <span className="text-[10px] uppercase font-black tracking-[0.3em] text-natural-muted block mb-12">Strategic Alignment Report</span>
                           
                           <div className="markdown-body prose-lg prose-slate max-w-none 
                             prose-headings:serif prose-headings:italic prose-headings:text-natural-heading prose-headings:font-normal
                             prose-h3:text-2xl prose-h3:mt-12 prose-h3:mb-6 prose-h3:border-b prose-h3:border-natural-border prose-h3:pb-2
                             prose-p:text-natural-text prose-p:leading-relaxed prose-p:text-lg
                             prose-li:text-natural-text prose-li:text-lg">
                             <Markdown remarkPlugins={[remarkGfm]}>{parsed.analysis}</Markdown>
                           </div>
                           
                           <div className="mt-16 pt-10 border-t border-natural-border flex justify-between items-center">
                              <div className="flex items-center gap-3">
                                 <div className="w-2 h-2 rounded-full bg-natural-heading shadow-[0_0_8px_rgba(var(--natural-heading),0.5)]" />
                                 <span className="text-[10px] uppercase font-black tracking-[0.2em] text-natural-heading">Active Strategy</span>
                              </div>
                              <span className="text-[9px] uppercase font-bold tracking-widest text-natural-muted italic">Evolving Path Data</span>
                           </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
              
              {strategicReports.length === 0 && (
                <div className="text-center py-20 animate-pulse">
                  <p className="text-xl serif italic text-natural-muted mb-4">The path is currently silent.</p>
                  <button 
                    onClick={() => setActiveSubTab("dialogue")}
                    className="text-[10px] uppercase font-black tracking-widest text-natural-sage hover:underline"
                  >
                    Initiate Dialogue to Uncover Wisdom
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ) : activeSubTab === "foundation" ? (
        <motion.div 
          key="foundation-view"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-hide bg-natural-bg/30"
        >
          <div className="max-w-2xl mx-auto py-10 space-y-6">
            <header className="text-center space-y-2 mb-10">
              <h3 className="text-2xl serif text-natural-heading">Foundation Laboratory</h3>
              <p className="text-[10px] uppercase font-black tracking-widest text-natural-muted">Map your variables and test your intuition.</p>
            </header>
            <DecisionLab />
          </div>
        </motion.div>
      ) : (
        <div className="flex-1 overflow-y-auto p-8 space-y-4 relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-natural-muted">Past Sessions</h3>
          </div>
          
          {sessionHistory.length === 0 ? (
            <p className="text-sm text-natural-muted italic">No past sessions yet.</p>
          ) : (
            sessionHistory.map((session, i) => (
              <div key={i} className="p-4 border border-natural-border rounded-2xl bg-natural-bg/50 hover:bg-natural-bg transition-colors flex justify-between gap-4 group">
                <div className="flex-1 overflow-hidden space-y-2">
                  <p className="text-[10px] text-natural-muted mb-2">{session.length} messages • {new Date(session[session.length - 1].timestamp).toLocaleDateString()}</p>
                  
                  <div className="space-y-1">
                    {session.slice(0, 3).map((msg, msgIdx) => (
                      <p key={msgIdx} className="text-xs text-natural-text truncate">
                        <span className="font-bold opacity-50 mr-2">{msg.role === "mentor" ? "Pathfinder" : "You"}</span> 
                        {msg.content}
                      </p>
                    ))}
                    {session.length > 3 && (
                      <p className="text-xs text-natural-muted italic mt-1">...and {session.length - 3} more</p>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col gap-2 items-center justify-center opacity-10 md:opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleResumeSession(session, i)} 
                    className="p-2 bg-white rounded-full text-natural-sage hover:bg-natural-sage hover:text-white transition-colors shadow-sm"
                    title="Resume Session"
                  >
                    <Play size={14} fill="currentColor" />
                  </button>
                  <button 
                    onClick={() => setPendingAction({ type: 'archive', index: i })}
                    className="p-2 bg-white rounded-full text-natural-muted hover:text-natural-clay transition-colors shadow-sm"
                    title="Extract Insights to Memory"
                  >
                    <BookmarkPlus size={14} />
                  </button>
                  <button 
                    onClick={() => setPendingAction({ type: 'delete', index: i })}
                    className="p-2 bg-white rounded-full text-natural-muted hover:text-red-500 transition-colors shadow-sm"
                    title="Delete Session"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}

          {/* Global Confirmation Modal */}
          {pendingAction && (
              <div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-md flex items-center justify-center p-6">
                <div className="bg-white border border-natural-border shadow-2xl rounded-3xl p-8 max-w-sm w-full text-center space-y-6">
                  <div className={`w-16 h-16 ${pendingAction.type === 'delete' ? 'bg-red-50' : 'bg-natural-sub'} rounded-full flex items-center justify-center mx-auto text-${pendingAction.type === 'delete' ? 'red-500' : 'natural-heading'}`}>
                    {pendingAction.type === 'delete' ? <Trash2 size={32} /> : <Archive size={32} />}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-natural-heading mb-2">
                       {pendingAction.type === 'delete' ? "Delete session?" : "Archive insights?"}
                    </h3>
                    <p className="text-sm text-natural-muted leading-relaxed">
                      {pendingAction.type === 'delete' 
                        ? "This will permanently remove the session from your history."
                        : "This will summarize these reflections and store them in your Memory Vault."}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={async () => {
                        if (pendingAction.type === 'delete') {
                           handleDeleteSession(pendingAction.index);
                        } else {
                           if (pendingAction.index === -1) {
                             handleArchive();
                           } else {
                             await handleArchivePastSession(sessionHistory[pendingAction.index], pendingAction.index);
                           }
                        }
                        setPendingAction(null);
                      }}
                      className={`w-full py-4 text-white rounded-full text-xs font-black uppercase tracking-widest transition-all shadow-lg ${pendingAction.type === 'delete' ? 'bg-red-500 hover:bg-red-600' : 'bg-natural-heading hover:bg-natural-text'}`}
                    >
                      {pendingAction.type === 'delete' ? "Delete" : "Archive"}
                    </button>
                    <button
                      onClick={() => setPendingAction(null)}
                      className="w-full py-4 bg-white border border-natural-border text-natural-muted rounded-full text-xs font-black uppercase tracking-widest hover:bg-natural-bg transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
          )}

          <AnimatePresence>
            {deletedSession && (
              <motion.div 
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
      )}
    </div>
  );
}

