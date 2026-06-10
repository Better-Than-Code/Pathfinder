import { useState } from "react";
import { Message } from "../App";
import { mentorService, Attachment } from "../services/mentorService";
import { memoryService, Memory } from "../services/memoryService";
import { socialService } from "../services/socialService";

export function getFriendlyErrorMessage(error: any): string {
  const message = error instanceof Error ? error.message : String(error);
  
  if (message.includes("Pathfinder's limit") || 
      message.includes("longer than usual") || 
      message.includes("overwhelmed") ||
      message.includes("Rate exceeded")) {
    return message;
  }

  if (message.toLowerCase().includes("failed to fetch") || message.toLowerCase().includes("offline")) {
    return "It seems there's a network issue. Please check your connection to continue our conversation.";
  }
  
  if (message.includes("429") || message.toLowerCase().includes("rate limit")) {
    return "Pathfinder is currently at rest. Please try again in a little while.";
  }

  if (message.includes("401") || message.toLowerCase().includes("unauthorized")) {
    return "It seems our session needs a refresh. Please try reloading the page.";
  }

  if (error.name === 'AbortError' || message.includes("aborted")) {
    return "The mentor was interrupted. Please try again.";
  }

  return message || "Something didn't quite work as expected. Let's try that again in a moment.";
}

export function useMentorEngine(
  messages: Message[],
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>,
  isLoading: boolean,
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>,
  handleSendMessage: (input: string, attachments?: Attachment[], overrideMessage?: string, mood?: string | null, webSearch?: boolean) => Promise<void>
) {
  const [resonanceMemories, setResonanceMemories] = useState<Memory[]>([]);
  const [isResonanceOpen, setIsResonanceOpen] = useState(false);
  const [isReadingContext, setIsReadingContext] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  
  const [newSessionSuccess, setNewSessionSuccess] = useState(false);
  const [showNewSessionConfirm, setShowNewSessionConfirm] = useState(false);

  const [sessionHistory, setSessionHistory] = useState<Message[][]>(mentorService.getSessionHistory() as Message[][]);
  const [deletedSession, setDeletedSession] = useState<{ index: number, session: Message[] } | null>(null);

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

  const startFreshSession = async (setActiveSubTab: (tab: "dialogue" | "wisdom" | "foundation" | "history") => void) => {
    setShowNewSessionConfirm(false);
    setActiveSubTab("dialogue");
    setNewSessionSuccess(true);
    setTimeout(() => setNewSessionSuccess(false), 2000);

    if (messages.length > 2) {
      mentorService.saveSessionToHistory(messages);
      setSessionHistory(mentorService.getSessionHistory() as Message[][]);
    }

    setMessages([]);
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
  };

  const onSend = async (
    input: string, 
    attachments: Attachment[], 
    webSearchActive: boolean, 
    setInput: (val: string) => void,
    setAttachments: (atts: Attachment[]) => void,
    setWebSearchActive: (val: boolean) => void,
    overrideMessage?: string
  ) => {
    if ((!input.trim() && !overrideMessage && attachments.length === 0) || isLoading) return;

    const mood = memoryService.getCurrentMood()?.content;
    const msg = (overrideMessage || input).trim();
    const currentAtts = [...attachments];
    
    if (!overrideMessage) {
      const allPeople = socialService.getPeople();
      allPeople.forEach(person => {
        if (msg.toLowerCase().includes(person.name.toLowerCase())) {
          socialService.incrementMention(person.name, msg);
        }
      });
    }
    
    const resonance = memoryService.getRelevantMemoriesList(msg);
    setResonanceMemories(resonance);
    if (resonance.length > 0) {
      setIsResonanceOpen(true);
      setTimeout(() => setIsResonanceOpen(false), 8000);
    }

    if (!overrideMessage) setInput("");
    setAttachments([]);
    setSendSuccess(true);
    setTimeout(() => setSendSuccess(false), 1000);
    
    setIsReadingContext(true);
    await new Promise(r => setTimeout(r, 1200));
    setIsReadingContext(false);

    try {
      await handleSendMessage(msg, currentAtts, overrideMessage, mood, webSearchActive);
      setWebSearchActive(false);
    } catch (error) {
      console.error("SendMessage error details:", error);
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

  return {
    resonanceMemories,
    isResonanceOpen,
    setIsResonanceOpen,
    isReadingContext,
    sendSuccess,
    newSessionSuccess,
    showNewSessionConfirm,
    setShowNewSessionConfirm,
    sessionHistory,
    setSessionHistory,
    deletedSession,
    handleDeleteSession,
    handleUndeleteSession,
    startFreshSession,
    onSend
  };
}
