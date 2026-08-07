import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, 
  MessageSquare, 
  Compass, 
  Database,
  User,
  Search
} from "lucide-react";
import { TooltipProvider, Tooltip } from "./components/Tooltip";
import MentorChat from "./components/MentorChat";
import MemoryVault from "./components/MemoryVault";
import UserProfile from "./components/UserProfile";
import Onboarding from "./components/Onboarding";
import HomeTab from "./components/HomeTab";
import GrowthTab from "./components/GrowthTab";
import DailyCheckInOverlay from "./components/HomeWidgets/DailyCheckInOverlay";
import GlobalOmnibox from "./components/GlobalOmnibox";
import UpdateNotifier from "./components/UpdateNotifier";
import { mentorService, Attachment } from "./services/mentorService";
import { memoryService } from "./services/memoryService";
import { AckActivity, AckTone, generateAckMessage } from "./utils/ackMessages";

export interface Message {
  role: "user" | "mentor";
  content: string;
  timestamp: number;
  isError?: boolean;
  originalPayload?: string;
  isComplete?: boolean;
  resonanceCount?: number;
  searchUsed?: {
    query: string;
    results: { title: string; url: string; snippet: string }[];
  };
  weights?: Record<string, number>;
  explanation?: string;
  groundingBooks?: string[];
}

export const AckContext = React.createContext<(activity: AckActivity, tone?: AckTone) => void>(() => {});

type Tab = "home" | "chat" | "growth" | "vault" | "profile";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [isOmniboxOpen, setIsOmniboxOpen] = useState(false);
  const [ackMessage, setAckMessage] = useState<string | null>(null);
  const [initialChatPrompt, setInitialChatPrompt] = useState<string | null>(null);

  // Keyboard shortcut for Omnibox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOmniboxOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Lifted Chat State
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = mentorService.getActiveSession();
    if (saved && saved.length > 0) return saved as Message[];
    return [
      { role: "mentor", content: "[CORE_INSIGHT]: The path begins with the first honest question.\n\n[GUIDANCE]: Hello. I am here to listen and guide. What crossroads are you standing at today?", timestamp: Date.now() }
    ];
  });
  const [isLoading, setIsLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const onboarded = localStorage.getItem("pathfinder_onboarding_completed");
    if (!onboarded) {
      setShowOnboarding(true);
    } else {
      // Check if we need to show the daily check-in
      const today = new Date().toDateString();
      const lastCheckIn = localStorage.getItem("pathfinder_last_checkin_date");
      const skipCount = parseInt(localStorage.getItem("pathfinder_checkin_skip_count") || "0", 10);
      const isPermanentlySkipped = localStorage.getItem("pathfinder_checkin_disabled") === "true";

      if (lastCheckIn !== today && !isPermanentlySkipped && skipCount < 3) {
        setShowCheckIn(true);
      }
    }
  }, []);

  const handleCheckInComplete = (skipped: boolean) => {
    const today = new Date().toDateString();
    localStorage.setItem("pathfinder_last_checkin_date", today);
    
    if (skipped) {
      const skipCount = parseInt(localStorage.getItem("pathfinder_checkin_skip_count") || "0", 10) + 1;
      localStorage.setItem("pathfinder_checkin_skip_count", skipCount.toString());
      if (skipCount >= 3) {
         localStorage.setItem("pathfinder_checkin_disabled", "true");
         setAckMessage("Check-in widget docked to Home due to continuous skips.");
      }
    } else {
      localStorage.setItem("pathfinder_checkin_skip_count", "0");
    }
    
    setShowCheckIn(false);
  };

  useEffect(() => {
    if (ackMessage) {
      const t = setTimeout(() => setAckMessage(null), 5000);
      return () => clearTimeout(t);
    }
  }, [ackMessage]);

  // Persistent session saving
  useEffect(() => {
    mentorService.saveActiveSession(messages);
  }, [messages]);

  const handleSendMessage = async (input: string, attachments: Attachment[] = [], overrideMessage?: string, mood?: string | null, webSearch?: boolean) => {
    const userMessage = (overrideMessage || input).trim();
    const currentAttachments = [...attachments];
    
    // Check resonance before sending
    const resonance = memoryService.getRelevantMemoriesList(userMessage);
    
    setMessages(prev => [...prev, { 
      role: "user", 
      content: userMessage, 
      timestamp: Date.now(),
      resonanceCount: resonance.length 
    }]);
    setIsLoading(true);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const responseData = await mentorService.getAdvice(
        userMessage, 
        currentAttachments, 
        mood || null, 
        abortControllerRef.current.signal, 
        messages,
        webSearch,
        true
      );
      
      const responseText = typeof responseData === 'string' ? responseData : responseData.text;
      const searchUsed = typeof responseData === 'string' ? undefined : responseData.searchUsed;
      const weights = typeof responseData === 'string' ? undefined : responseData.weights;
      const explanation = typeof responseData === 'string' ? undefined : responseData.explanation;
      const groundingBooks = typeof responseData === 'string' ? undefined : responseData.groundingBooks;

      setMessages(prev => [...prev, { 
        role: "mentor", 
        content: responseText || "The path is unclear. Let us try to rephrase.", 
        timestamp: Date.now(),
        resonanceCount: resonance.length, // Assume same resonance used for advice context
        searchUsed,
        weights,
        explanation,
        groundingBooks
      }]);
    } catch (error: any) {
      let errorMessage = error instanceof Error ? error.message : "Our connection is momentarily shadowed. Please try again.";

      // Handle AbortError specifically
      if (error.name === 'AbortError' || error.message?.includes("aborted")) {
        // If it was a manual abort from App.tsx re-triggering, we return silently
        if (abortControllerRef.current?.signal.aborted && !error.message?.includes("longer than usual") && !error.reason) {
          // If we have a signal from the ref and it's aborted, but it's NOT the timeout one
          // and there's no reason (browser native abort), check if it was us.
          if (error.message === "signal is aborted without reason" || !error.message) {
             return;
          }
        }
        
        // If it was a timeout or has a specific reason, we want to show it
        if (error.message?.includes("longer than usual") || (error.reason && error.reason.message)) {
          errorMessage = error.reason?.message || error.message;
        } else {
          // Fallback for other aborts that reached here
          errorMessage = "The mentor is deep in thought and taking longer than usual. Please try again in a moment.";
        }
      } else if (error?.status === 429) {
        errorMessage = "Pathfinder's limit for today has been reached. Let the silence guide you until tomorrow.";
      } else if (error?.status === 503) {
        errorMessage = "The mentor is deep in thought and experiencing high demand. Please try again in a moment.";
      }

      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: "mentor", content: errorMessage, timestamp: Date.now(), isError: true, originalPayload: userMessage }]);
    } finally {
      if (abortControllerRef.current && !abortControllerRef.current.signal.aborted) {
        setIsLoading(false);
      }
    }
  };

  const triggerAck = (activity: AckActivity, tone: AckTone = 'supportive') => {
    setAckMessage(generateAckMessage(activity, tone));
  };

  const navItems = [
    { id: "growth", label: "Path", icon: <Trophy size={20} /> },
    { id: "vault", label: "Vault", icon: <Database size={20} /> },
    { id: "home", label: "Reflect", icon: <Compass size={28} /> },
    { id: "chat", label: "Mentor", icon: <MessageSquare size={20} /> },
    { id: "profile", label: "Foundation", icon: <User size={20} /> },
  ];

  return (
    <AckContext.Provider value={triggerAck}>
    <TooltipProvider>
      <UpdateNotifier />
      <div className="min-h-screen flex flex-col bg-natural-bg font-sans selection:bg-natural-sage/20 text-natural-text pb-32">
        <GlobalOmnibox 
          isOpen={isOmniboxOpen} 
          onClose={() => setIsOmniboxOpen(false)} 
          onNavigate={(tab) => {
            setActiveTab(tab as Tab);
          }}
        />
        {showOnboarding && <Onboarding onComplete={() => setShowOnboarding(false)} />}
        {!showOnboarding && showCheckIn && (
          <DailyCheckInOverlay 
            onComplete={(skipped: boolean) => handleCheckInComplete(skipped)} 
          />
        )}
        
        <AnimatePresence>
          {ackMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -20, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: -20, x: "-50%" }}
              className="fixed top-24 left-1/2 z-[70] bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full border border-natural-border shadow-soft text-natural-heading text-sm serif tracking-wide font-medium"
            >
              {ackMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
      <header className="flex items-center justify-between px-8 py-6 bg-transparent sticky top-0 z-40 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-natural-sage rounded-full flex items-center justify-center text-white shadow-sm shadow-natural-sage/20">
            <Compass size={20} />
          </div>
          <div className="flex flex-col">
            <span className="serif text-lg font-semibold text-natural-heading tracking-tight">The Crossroads</span>
            <span className="text-[8px] uppercase tracking-[0.2em] text-natural-muted font-bold -mt-1">Perspective Hub</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-white/50 border border-natural-border px-4 py-2 rounded-2xl">
          <button
            onClick={() => setIsOmniboxOpen(true)}
            className="flex items-center gap-2 text-[9px] uppercase tracking-widest text-natural-muted hover:text-natural-heading font-black cursor-pointer transition-colors border-r border-natural-border/60 pr-3"
            title="Global Search (Cmd/Ctrl + K)"
          >
            <Search size={12} /> Search Vault
          </button>
          {localStorage.getItem("pathfinder_checkin_disabled") === "true" && (
            <button 
              type="button"
              onClick={() => {
                localStorage.removeItem("pathfinder_checkin_disabled");
                localStorage.setItem("pathfinder_checkin_skip_count", "0");
                window.location.reload();
              }}
              className="text-[9px] uppercase tracking-widest text-natural-sage hover:text-natural-heading font-black cursor-pointer transition-colors border-r border-natural-border/60 pr-3"
              title="Re-enable Daily Focus Check-in"
            >
              Re-enable Focus overlay
            </button>
          )}
          <button 
            type="button"
            onClick={() => {
              localStorage.removeItem("pathfinder_onboarding_completed");
              window.location.reload();
            }}
            className="text-[9px] uppercase tracking-widest text-natural-clay hover:text-natural-heading font-black cursor-pointer transition-colors border-r border-natural-border/60 pr-3"
            title="Reset storage to retake onboarding"
          >
            Reset Onboarding
          </button>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-natural-sage animate-pulse"></div>
            <span className="text-[10px] uppercase tracking-widest text-natural-muted font-bold">Pathfinder 3.1 Online</span>
          </div>
        </div>
      </header>

      {/* Navigation - Bottom UI */}
      <div className="fixed bottom-8 left-0 right-0 z-50 px-6 pointer-events-none">
        <nav className="max-w-xl mx-auto bg-white/80 backdrop-blur-2xl border border-natural-border px-4 py-3 rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center justify-between pointer-events-auto">
          {navItems.map((item) => {
            const isMain = item.id === "home";
            const isActive = activeTab === item.id;
            
            return (
              <Tooltip key={item.id} content={item.label} side="top">
                <button
                  onClick={() => setActiveTab(item.id as Tab)}
                  className={`
                    relative flex flex-col items-center justify-center transition-all duration-300 group
                    ${isMain 
                      ? "w-16 h-16 rounded-full bg-natural-heading text-white -mt-12 shadow-xl shadow-natural-heading/30 hover:scale-105 active:scale-95" 
                      : "flex-1 px-1 h-12 text-natural-muted hover:text-natural-sage"}
                    ${isActive && !isMain ? "text-natural-sage font-bold" : ""}
                  `}
                >
                  <span className={`transition-transform duration-300 ${!isMain && isActive ? "scale-110" : "group-hover:scale-110"}`}>
                    {item.icon}
                  </span>
                  {!isMain && (
                    <span className={`text-[8px] uppercase tracking-tighter mt-1 font-bold ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"} transition-opacity`}>
                      {item.label}
                    </span>
                  )}
                  {isActive && !isMain && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute -bottom-1 w-1 h-1 bg-natural-sage rounded-full"
                    />
                  )}
                </button>
              </Tooltip>
            );
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden">
        <div className="max-w-6xl mx-auto p-4 sm:p-8 md:p-12">
          <AnimatePresence mode="wait">
            {activeTab === "home" && (
              <HomeTab 
                key="home" 
                onStartChat={(prompt) => {
                  setInitialChatPrompt(prompt);
                  setActiveTab("chat");
                }}
                onNavigate={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === "chat" && (
              <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                <MentorChat 
                  initialPrompt={initialChatPrompt} 
                  onPromptHandled={() => setInitialChatPrompt(null)} 
                  messages={messages}
                  setMessages={setMessages}
                  isLoading={isLoading}
                  setIsLoading={setIsLoading}
                  handleSendMessage={handleSendMessage}
                />
              </motion.div>
            )}

            {activeTab === "vault" && (
              <motion.div key="vault" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <MemoryVault />
              </motion.div>
            )}

            {activeTab === "profile" && (
              <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <UserProfile />
              </motion.div>
            )}

            {activeTab === "growth" && (
              <motion.div key="growth" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <GrowthTab />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      </div>
    </TooltipProvider>
    </AckContext.Provider>
  );
}

