import MeditationFlow from './HomeWidgets/MeditationFlow';
import FocusManager from './HomeWidgets/FocusManager';
import MoodTracker from './HomeWidgets/MoodTracker';
import DailyBriefing from './HomeWidgets/DailyBriefing';
import ReflectionCard from "./HomeWidgets/ReflectionCard";
import VaultEcho from "./HomeWidgets/VaultEcho";
import QuickActions from "./HomeWidgets/QuickActions";
import DiscrepancyAlerts from './HomeWidgets/DiscrepancyAlerts';
import { discrepancyDetector, DiscrepancyAlert } from '../services/mentor/discrepancyDetector';
import React, { useState, useEffect, useRef, cloneElement, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Compass,
  History,
  ArrowLeft,
  X,
  Send,
  Check,
  CheckCircle2,
  Quote,
  Brain,
  MessageSquare,
  Database,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Loader2,
  Signal,
  RefreshCcw,
  Sparkles
} from "lucide-react";
import { Tooltip } from "./Tooltip";
import { MOODS, getMoodById } from "../constants";
import { mentorService } from "../services/mentorService";
import { memoryService, Memory } from "../services/memoryService";
import { focusService, FocusItem } from "../services/focusService";
import { AckContext } from "../App";


interface HomeTabProps {
  key?: string;
  onStartChat: (initialPrompt: string | null) => void;
  onNavigate: (tab: "vault" | "chat" | "profile") => void;
}

export default function HomeTab({ onStartChat, onNavigate }: HomeTabProps) {
  const [reflection, setReflection] = useState<string>("");
  const [vaultEcho, setVaultEcho] = useState<Memory | null>(null);
  const [reflectionInput, setReflectionInput] = useState<string>("");
  const [focusItems, setFocusItems] = useState<FocusItem[]>([]);
  const [activeFocusId, setActiveFocusId] = useState<string | null>(null);
  const [isReflectionSubmitted, setIsReflectionSubmitted] = useState(false);
  const [isOpenReflectionSubmitted, setIsOpenReflectionSubmitted] = useState(false);
  const [discrepancyAlerts, setDiscrepancyAlerts] = useState<DiscrepancyAlert[]>([]);
  const triggerAck = useContext(AckContext);
  
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setFocusItems(focusService.syncWithMemoryVault());
    
    try {
      setDiscrepancyAlerts(discrepancyDetector.detectDiscrepancies());
    } catch (e) {
      console.error("Discrepancy detection failed:", e);
    }

    // Stochastic Resurfacing: Pick a random memory to echo on home
    const memories = memoryService.getMemories().filter(m => !m.isForgotten && m.category !== 'mood');
    if (memories.length > 0) {
      const randomMemo = memories[Math.floor(Math.random() * memories.length)];
      setVaultEcho(randomMemo);
    }
  }, []);

  useEffect(() => {
    const fetchReflection = async () => {
      const todayKey = `daily_reflection_${new Date().toISOString().slice(0, 10)}`;
      const cached = localStorage.getItem(todayKey);
      if (cached) {
        setReflection(cached);
        return;
      }

      try {
        const res = await mentorService.getDailyReflection();
        const reflectionText = res || "How can you be 1% better today than yesterday?";
        setReflection(reflectionText);
        localStorage.setItem(todayKey, reflectionText);
      } catch (error) {
        console.error(error);
      }
    };

    fetchReflection();

    // Re-check when the user returns to the app
    const handleFocusOrVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchReflection();
      }
    };

    window.addEventListener("focus", handleFocusOrVisibility);
    document.addEventListener("visibilitychange", handleFocusOrVisibility);

    return () => {
      window.removeEventListener("focus", handleFocusOrVisibility);
      document.removeEventListener("visibilitychange", handleFocusOrVisibility);
    };
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const newHeight = Math.min(textareaRef.current.scrollHeight, 120);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [reflectionInput]);




  const handleReflectionSend = () => {
    if (!reflectionInput.trim()) return;
    onStartChat(`I was reflecting on this: ${reflectionInput}`);
    setReflectionInput("");
    setIsOpenReflectionSubmitted(true);
    triggerAck('journal', 'celebratory');
    setTimeout(() => {
      setIsOpenReflectionSubmitted(false);
    }, 4000);
  };


  const handleDeleteFocus = (id: string) => {
    focusService.deleteFocusItem(id);
    setFocusItems(prev => prev.filter(i => i.id !== id));
  };

  const handleToggleCompletion = (id: string) => {
    const updated = focusService.toggleCompletion(id);
    setFocusItems(updated);
    triggerAck('focus', 'celebratory');
  };

  const handleAddHabit = (content: string, recurrence: "daily" | "weekly") => {
    focusService.saveFocusItem(content, recurrence);
    setFocusItems(focusService.getFocusItems());
  };

  const toggleFocusStatus = (id: string) => {
    focusService.toggleFocus(id);
    const updatedItems = focusService.getFocusItems();
    setFocusItems(updatedItems);
    
    // If we just activated it, set it as active focus
    const activatedItem = updatedItems.find(i => i.id === id);
    if (activatedItem?.isActive) {
      setActiveFocusId(id);
    } else if (activeFocusId === id) {
      setActiveFocusId(null);
    }
  };


  return (
    <motion.div
      key="home"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-10"
    >
      {/* Hero Header */}
      <header className="flex justify-between items-end border-b border-natural-border pb-10">
        <div className="space-y-2">
          <span className="text-[10px] uppercase tracking-[0.3em] text-natural-muted font-bold">Current perspective</span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl serif text-natural-heading leading-tight">Your choices define your landscape.</h1>
        </div>
      </header>

      {/* Discrepancy Socratic Audits */}
      <DiscrepancyAlerts alerts={discrepancyAlerts} onStartChat={onStartChat} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Daily Insight Section */}
        <div className="lg:col-span-4 space-y-6">
          <MeditationFlow 
            reflection={reflection}
            activeFocusId={activeFocusId}
            onStartChat={onStartChat}
          />

          {/* Mood Logging & History */}
          <MoodTracker />

          <FocusManager 
            focusItems={focusItems}
            activeFocusId={activeFocusId}
            toggleFocusStatus={toggleFocusStatus}
            handleDeleteFocus={handleDeleteFocus}
            handleToggleCompletion={handleToggleCompletion}
            handleAddHabit={handleAddHabit}
            onNavigate={onNavigate}
          />
        </div>

        {/* Reflection Card */}
        <div className="lg:col-span-8 flex flex-col gap-6 md:gap-8">
          <ReflectionCard
            textareaRef={textareaRef}
            reflectionInput={reflectionInput}
            setReflectionInput={setReflectionInput}
            handleReflectionSend={handleReflectionSend}
            isOpenReflectionSubmitted={isOpenReflectionSubmitted}
          />

          <VaultEcho 
            vaultEcho={vaultEcho}
            setVaultEcho={setVaultEcho}
            onStartChat={onStartChat}
          />
        </div>
      </div>

      {/* Global Signals Section (News) */}
      <DailyBriefing onStartChat={onStartChat} />

      {/* Quick Actions */}
      <QuickActions onNavigate={onNavigate} />
    </motion.div>
  );
}
