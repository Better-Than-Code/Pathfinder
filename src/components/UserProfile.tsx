import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, Target, Save, CheckCircle2, ChevronRight, ChevronDown, AlertCircle, Pencil, Check, X, Shield, Users, Heart, Bookmark, MessageSquare, Sparkles, Plus, Clock, Trash2, Briefcase, GraduationCap, CircleUserRound, Quote, Activity, Flame, Ban, Coffee, TrendingUp } from "lucide-react";
import { memoryService, Memory } from "../services/memoryService";
import { socialService, Person, PersonTag } from "../services/socialService";
import { Role, Child, UserDemographics } from "../types";

export function parseHabitText(content: string) {
  const lowercase = content.toLowerCase();
  let action: "practicing" | "building" | "breaking" | "stopped" | "neutral" = "neutral";
  let text = content;
  let frequency = "Daily";

  const freqMatch = content.match(/\(frequency:\s*([^)]+)\)/i) || content.match(/\(freq:\s*([^)]+)\)/i);
  if (freqMatch) {
    frequency = freqMatch[1].trim();
    text = text.replace(/\s*\([^)]+\)/, "").trim();
  }

  if (lowercase.startsWith("trying to break:") || lowercase.startsWith("breaking:")) {
    action = "breaking";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else if (lowercase.startsWith("trying to build:") || lowercase.startsWith("building:")) {
    action = "building";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else if (lowercase.startsWith("stopped:") || lowercase.startsWith("broken:") || lowercase.startsWith("quit:")) {
    action = "stopped";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else if (lowercase.startsWith("practicing:") || lowercase.startsWith("doing:") || lowercase.startsWith("habit:")) {
    action = "practicing";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else {
    // keyword matching
    if (lowercase.includes("quit") || lowercase.includes("stopped") || lowercase.includes("broke") || lowercase.includes("quit ")) {
      action = "stopped";
    } else if (lowercase.includes("building") || lowercase.includes("start")) {
      action = "building";
    } else if (lowercase.includes("break") || lowercase.includes("stop")) {
      action = "breaking";
    } else {
      action = "practicing";
    }
  }

  if (text.includes(" (Frequency:")) {
    text = text.split(" (Frequency:")[0].trim();
  }

  return { action, text, frequency };
}

export default function UserProfile() {
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Structured State
  const [demographics, setDemographics] = useState<UserDemographics>({ 
    age: "", 
    profession: "", 
    location: "",
    relationship: "",
    spouseName: "",
    spouseRole: "",
    hasChildren: false,
    childrenCount: "",
    coreValues: "",
    dietaryPreferences: "",
    sleepHabits: "",
    energyCycles: "",
    personalityType: ""
  });
  const [childrenList, setChildrenList] = useState<Child[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [missionStatement, setMissionStatement] = useState("");
  const [vision, setVision] = useState({ shortTerm: "", longTerm: "" });
  const [people, setPeople] = useState<Person[]>([]);
  const [newPerson, setNewPerson] = useState<Omit<Person, "id" | "mentionCount">>({
    name: "",
    tag: "friend",
    yearsKnown: 0,
    frequency: 5,
    importance: 5,
    context: "",
    roleInLife: ""
  });
  
  const [isAddingPerson, setIsAddingPerson] = useState(false);
  const [history, setHistory] = useState("");
  const [earlyLife, setEarlyLife] = useState("");
  const [recentEvents, setRecentEvents] = useState<{ id: string; date: string; title: string; description: string }[]>([]);
  const [activeTab, setActiveTab] = useState<'individual' | 'roles' | 'social' | 'chronicle' | 'mission'>('individual');
  const [socialFilter, setSocialFilter] = useState<'all' | 'inner' | 'family'>('all');
  
  const [personalError, setPersonalError] = useState<string | null>(null);
  const [missionError, setMissionError] = useState<string | null>(null);
  const [demographicsError, setDemographicsError] = useState<string | null>(null);
  
  const [isEditingDemographics, setIsEditingDemographics] = useState(false);
  const [isEditingRelationships, setIsEditingRelationships] = useState(false);
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [isEditingChronicle, setIsEditingChronicle] = useState(false);
  const [isEditingMission, setIsEditingMission] = useState(false);
  const [isEditingRoles, setIsEditingRoles] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [showLeftScroll, setShowLeftScroll] = useState(false);
  const [showRightScroll, setShowRightScroll] = useState(false);
  const [showLeftSocial, setShowLeftSocial] = useState(false);
  const [showRightSocial, setShowRightSocial] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const socialScrollRef = useRef<HTMLDivElement>(null);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeftScroll(scrollLeft > 10);
      setShowRightScroll(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const checkSocialScroll = () => {
    if (socialScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = socialScrollRef.current;
      setShowLeftSocial(scrollLeft > 10);
      setShowRightSocial(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  // Habits & Life Rhythms state
  const [habits, setHabits] = useState<Memory[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [habitName, setHabitName] = useState("");
  const [habitAction, setHabitAction] = useState<"practicing" | "building" | "breaking" | "stopped">("practicing");
  const [habitFrequency, setHabitFrequency] = useState("Daily");
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);

  const loadHabits = () => {
    const list = memoryService.getMemories().filter(m => 
      m.category === "personal" && 
      (m.subCategory === "Habits" || m.tags?.includes("habit")) &&
      !m.isForgotten
    );
    setHabits(list);
  };

  const groupedHabits = {
    ongoing: habits.filter((h) => {
      const { action } = parseHabitText(h.content);
      return action === "practicing";
    }),
    building: habits.filter((h) => parseHabitText(h.content).action === "building"),
    breaking: habits.filter((h) => parseHabitText(h.content).action === "breaking"),
    stopped: habits.filter((h) => parseHabitText(h.content).action === "stopped")
  };

  const handleSaveHabit = () => {
    if (!habitName.trim()) return;

    const actionPrefix = habitAction === "building" ? "trying to build: " :
                        habitAction === "breaking" ? "trying to break: " :
                        habitAction === "stopped" ? "stopped: " : "practicing: ";

    const content = `${actionPrefix}${habitName} (Frequency: ${habitFrequency})`;

    if (editingHabitId) {
      memoryService.upsertMemory(editingHabitId, content, "personal", undefined, ["habit"], "Habits");
      setEditingHabitId(null);
    } else {
      memoryService.saveMemory(content, "personal", ["habit"], "Habits");
    }

    setHabitName("");
    setHabitAction("practicing");
    setHabitFrequency("Daily");
    setIsAddingHabit(false);
    loadHabits();
  };

  const handleEditHabit = (memo: Memory) => {
    setEditingHabitId(memo.id);
    
    // Parse it so we can pre-populate form
    const lowercase = memo.content.toLowerCase();
    let cleanName = memo.content;
    let act: "practicing" | "building" | "breaking" | "stopped" = "practicing";
    let freq = "Daily";

    // Extract frequency if any
    const freqMatch = memo.content.match(/\(frequency:\s*([^)]+)\)/i) || memo.content.match(/\(freq:\s*([^)]+)\)/i);
    if (freqMatch) {
      freq = freqMatch[1].trim();
      cleanName = cleanName.replace(/\s*\([^)]+\)/, "");
    }

    if (lowercase.startsWith("trying to break:") || lowercase.startsWith("breaking:")) {
      act = "breaking";
      cleanName = memo.content.substring(memo.content.indexOf(":") + 1).trim();
    } else if (lowercase.startsWith("trying to build:") || lowercase.startsWith("building:")) {
      act = "building";
      cleanName = memo.content.substring(memo.content.indexOf(":") + 1).trim();
    } else if (lowercase.startsWith("stopped:") || lowercase.startsWith("broken:") || lowercase.startsWith("quit:")) {
      act = "stopped";
      cleanName = memo.content.substring(memo.content.indexOf(":") + 1).trim();
    } else if (lowercase.startsWith("practicing:") || lowercase.startsWith("doing:") || lowercase.startsWith("habit:")) {
      act = "practicing";
      cleanName = memo.content.substring(memo.content.indexOf(":") + 1).trim();
    }

    // Filter secondary frequency trigger if still there
    if (cleanName.includes(" (Frequency:")) {
      cleanName = cleanName.split(" (Frequency:")[0].trim();
    }

    setHabitName(cleanName);
    setHabitAction(act);
    setHabitFrequency(freq);
    setIsAddingHabit(true);
  };

  const handleDeleteHabit = (id: string) => {
    memoryService.deleteMemory(id);
    loadHabits();
  };

  useEffect(() => {
    loadHabits();
    const memories = memoryService.getMemories();
    const personal = memories.find(m => m.category === "personal" && (m.subCategory === "Profile" || (m.content.includes("Age:") && !m.tags?.includes("habit"))))?.content || "";
    
    // Helper function for ultra-robust, line-by-line metadata extraction that is immune to history narrative overlaps.
    const lines = personal.split("\n");
    const findValue = (key: string): string => {
      const prefix = `${key}:`;
      const matchedLine = lines.find(l => l.trim().startsWith(prefix));
      if (matchedLine) {
        return matchedLine.substring(matchedLine.indexOf(":") + 1).trim();
      }
      return "";
    };

    const ageVal = findValue("Age") || (personal.match(/Age: (.*)/)?.[1] || "");
    const profVal = findValue("Profession") || (personal.match(/Profession: (.*)/)?.[1] || "");
    const locVal = findValue("Location") || (personal.match(/Location: (.*)/)?.[1] || "");
    const relVal = findValue("Relationship") || (personal.match(/Relationship: (.*)/)?.[1] || "");
    
    const spouseNameVal = findValue("SpouseName") || (personal.match(/SpouseName: (.*)/)?.[1] || "");
    const spouseRoleVal = findValue("SpouseRole") || (personal.match(/SpouseRole: (.*)/)?.[1] || "");
    const hasChildrenVal = findValue("HasChildren") || (personal.match(/HasChildren: (.*)/)?.[1] || "");
    const childrenCountVal = findValue("ChildrenCount") || (personal.match(/ChildrenCount: (.*)/)?.[1] || "");
    const coreValuesVal = findValue("CoreValues") || (personal.match(/CoreValues: (.*)/)?.[1] || "");
    const dietaryVal = findValue("DietaryPreferences") || (personal.match(/DietaryPreferences: (.*)/)?.[1] || "");
    const sleepVal = findValue("SleepHabits") || (personal.match(/SleepHabits: (.*)/)?.[1] || "");
    const energyVal = findValue("EnergyCycles") || (personal.match(/EnergyCycles: (.*)/)?.[1] || "");
    const personalityVal = findValue("PersonalityType") || (personal.match(/PersonalityType: (.*)/)?.[1] || "");
    
    const missionVal = findValue("MissionStatement") || (personal.match(/MissionStatement: (.*)/)?.[1] || "");
    const visionShortVal = findValue("VisionShort") || (personal.match(/VisionShort: (.*)/)?.[1] || "");
    const visionLongVal = findValue("VisionLong") || (personal.match(/VisionLong: (.*)/)?.[1] || "");

    const childrenListStr = findValue("ChildrenList");
    const rolesStr = findValue("Roles");

    // Extract history narrative
    const historyPart = personal.split("[HISTORY]")?.[1]?.trim() || 
                       personal.replace(/Age:.*\n|Profession:.*\n|Location:.*\n|Relationship:.*\n|SpouseName:.*\n|SpouseRole:.*\n|HasChildren:.*\n|ChildrenCount:.*\n|ChildrenList:.*\n|Roles:.*\n|MissionStatement:.*\n|CoreValues:.*\n|DietaryPreferences:.*\n|SleepHabits:.*\n|EnergyCycles:.*\n|PersonalityType:.*\n/g, "").trim();

    setDemographics({
      age: ageVal,
      profession: profVal,
      location: locVal,
      relationship: relVal,
      spouseName: spouseNameVal,
      spouseRole: spouseRoleVal,
      hasChildren: hasChildrenVal === "true",
      childrenCount: childrenCountVal,
      coreValues: coreValuesVal,
      dietaryPreferences: dietaryVal,
      sleepHabits: sleepVal,
      energyCycles: energyVal,
      personalityType: personalityVal
    });

    let loadedChildren: Child[] = [];
    if (childrenListStr) {
      try {
        loadedChildren = JSON.parse(childrenListStr);
      } catch (e) {
        // Fallback to legacy regex extraction
        const childrenListMatch = personal.match(/ChildrenList: \[(.*)\]/);
        if (childrenListMatch) {
          try {
            loadedChildren = JSON.parse(`[${childrenListMatch[1]}]`);
          } catch (e2) {}
        }
      }
    } else {
      // Fallback to regex
      const childrenListMatch = personal.match(/ChildrenList: \[(.*)\]/);
      if (childrenListMatch) {
        try {
          loadedChildren = JSON.parse(`[${childrenListMatch[1]}]`);
        } catch (e2) {}
      }
    }
    setChildrenList(loadedChildren);

    let loadedRoles: Role[] = [];
    if (rolesStr) {
      try {
        loadedRoles = JSON.parse(rolesStr);
      } catch (e) {
        // Fallback to legacy regex extraction
        const rolesMatch = personal.match(/Roles: \[(.*)\]/);
        if (rolesMatch) {
          try {
            loadedRoles = JSON.parse(`[${rolesMatch[1]}]`);
          } catch (e2) {}
        }
      }
    } else {
      // Fallback to regex
      const rolesMatch = personal.match(/Roles: \[(.*)\]/);
      if (rolesMatch) {
        try {
          loadedRoles = JSON.parse(`[${rolesMatch[1]}]`);
        } catch (e2) {}
      }
    }
    setRoles(loadedRoles);

    setMissionStatement(missionVal);
    setVision({
      shortTerm: visionShortVal,
      longTerm: visionLongVal
    });

    // Parse earlyLife and recentEvents from historyPart
    let earlyLifeVal = "";
    let loadedRecentEvents: { id: string; date: string; title: string; description: string }[] = [];

    if (historyPart.includes("[EARLY_LIFE]")) {
      const parts = historyPart.split("[EARLY_LIFE]");
      const remaining = parts[1] || "";
      if (remaining.includes("[RECENT_EVENTS]")) {
        const subParts = remaining.split("[RECENT_EVENTS]");
        earlyLifeVal = subParts[0]?.trim() || "";
        const jsonStr = subParts[1]?.trim() || "";
        try {
          loadedRecentEvents = JSON.parse(jsonStr);
        } catch (e) {
          console.error("Error parsing recent events:", e);
        }
      } else {
        earlyLifeVal = remaining.trim();
      }
    } else {
      earlyLifeVal = historyPart;
    }

    setEarlyLife(earlyLifeVal);
    setRecentEvents(loadedRecentEvents);
    setHistory(historyPart);

    setPeople(socialService.getPeople());
    
    // Initial scroll check
    setTimeout(() => {
      checkScroll();
      checkSocialScroll();
    }, 100);

    window.addEventListener('resize', checkScroll);
    window.addEventListener('resize', checkSocialScroll);
    return () => {
      window.removeEventListener('resize', checkScroll);
      window.removeEventListener('resize', checkSocialScroll);
    };
  }, []);

  const handleSave = () => {
    try {
      let hasError = false;
      
      // Validate Demographics (only if editing)
      if (isEditingDemographics) {
        if (demographics.age && isNaN(parseInt(demographics.age))) {
          setDemographicsError("Age must be a number.");
          hasError = true;
        } else {
          setDemographicsError(null);
        }
      } else {
        setDemographicsError(null);
      }

      setPersonalError(null);
      setMissionError(null);

      if (hasError) return;

      setIsSaving(true);
      
      // Safe fallback variables
      const safePeople = Array.isArray(people) ? people : [];
      const safeChildrenList = Array.isArray(childrenList) ? childrenList : [];
      const safeRoles = Array.isArray(roles) ? roles : [];
      
      // Gather social landscape for memory safely
      const socialString = safePeople
        .filter(p => p && p.name)
        .map(p => `${p.name} (${p.tag || ""}, ${p.roleInLife || ""}, ${p.context || ""})`)
        .join("; ");

      // Save full compiled chronicle inside [HISTORY] for backwards compatibility
      const personalContent = `Age: ${demographics.age || ""}\nProfession: ${demographics.profession || ""}\nLocation: ${demographics.location || ""}\nRelationship: ${demographics.relationship || ""}\nSpouseName: ${demographics.spouseName || ""}\nSpouseRole: ${demographics.spouseRole || ""}\nHasChildren: ${demographics.hasChildren || false}\nChildrenCount: ${demographics.childrenCount || ""}\nChildrenList: ${JSON.stringify(safeChildrenList)}\nRoles: ${JSON.stringify(safeRoles)}\nMissionStatement: ${missionStatement || ""}\nVisionShort: ${vision.shortTerm || ""}\nVisionLong: ${vision.longTerm || ""}\nCoreValues: ${demographics.coreValues || ""}\nDietaryPreferences: ${demographics.dietaryPreferences || ""}\nSleepHabits: ${demographics.sleepHabits || ""}\nEnergyCycles: ${demographics.energyCycles || ""}\nPersonalityType: ${demographics.personalityType || ""}\nSocialLandscape: ${socialString}\n\n[HISTORY]\n[EARLY_LIFE]\n${earlyLife || ""}\n\n[RECENT_EVENTS]\n${JSON.stringify(recentEvents)}`;

      const memories = memoryService.getMemories();
      const personalId = memories.find(m => m.category === "personal" && (m.subCategory === "Profile" || (m.content.includes("Age:") && !m.tags?.includes("habit"))))?.id || Math.random().toString(36).substr(2, 9);

      memoryService.upsertMemory(personalId, personalContent, "personal", undefined, ["profile"], "Profile");
      socialService.savePeople(safePeople);

      setTimeout(() => {
        setIsSaving(false);
        setShowSuccess(true);
        setIsEditingDemographics(false);
        setIsEditingRelationships(false);
        setIsEditingChronicle(false);
        setIsEditingMission(false);
        setIsEditingRoles(false);
        setTimeout(() => setShowSuccess(false), 3000);
      }, 800);
    } catch (err) {
      console.error("Critical error in Identity Vault save:", err);
      setIsSaving(false);
    }
  };

  const addChild = () => setChildrenList([...childrenList, { name: "", age: "" }]);
  const removeChild = (index: number) => setChildrenList(childrenList.filter((_, i) => i !== index));
  const updateChild = (index: number, field: "name" | "age", value: string) => {
    const newList = [...childrenList];
    newList[index][field] = value;
    setChildrenList(newList);
  };

  return (
    <div className="space-y-16 pb-24">
      <header className="space-y-6 pt-4 pb-12 border-b border-natural-border/40">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-natural-clay">
            <Shield size={14} className="fill-current/10" />
            <span className="text-[10px] uppercase tracking-[0.3em] font-black">Identity Vault</span>
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-7xl serif text-natural-heading italic leading-tight">Foundation</h2>
          <p className="max-w-xl text-natural-muted text-xs leading-relaxed opacity-80">
            This is your private core—the fundamental truths that ground your mentorship. 
            These memories are immutable anchors for your Path.
          </p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="relative group px-1">
          <AnimatePresence>
            {showLeftScroll && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute left-0 top-0 bottom-0 w-12 z-10 pointer-events-none rounded-l-full bg-gradient-to-r from-natural-bg via-natural-bg/40 to-transparent md:w-16"
              />
            )}
          </AnimatePresence>

          <div 
            ref={scrollRef}
            onScroll={checkScroll}
            className="flex items-center gap-1 bg-white/50 p-1 rounded-full w-full max-w-full border border-natural-border/40 overflow-x-auto no-scrollbar scroll-smooth"
          >
            {(['individual', 'roles', 'social', 'chronicle', 'mission'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex-none ${
                  activeTab === tab 
                    ? "bg-natural-heading text-white shadow-lg" 
                    : "text-natural-muted hover:text-natural-heading"
                }`}
              >
                {tab === 'individual' ? 'Core Identity' : tab === 'roles' ? 'Roles' : tab === 'social' ? 'Landscape' : tab === 'chronicle' ? 'Chronicle' : 'Vision'}
              </button>
            ))}
          </div>

          <AnimatePresence>
            {showRightScroll && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute right-0 top-0 bottom-0 w-12 z-10 pointer-events-none rounded-r-full bg-gradient-to-l from-natural-bg via-natural-bg/40 to-transparent md:w-16"
              />
            )}
          </AnimatePresence>
        </div>
      </header>

      <div className="min-h-[500px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'individual' && (
               <div className="max-w-3xl space-y-8">
                <section className="space-y-6">
                  <div className="flex justify-between items-center group">
                    <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted">Core Identity Architecture</h3>
                    <button 
                      onClick={() => setIsEditingDemographics(!isEditingDemographics)}
                      className="text-[10px] font-black uppercase text-natural-clay transition-opacity flex items-center gap-1"
                    >
                      {isEditingDemographics ? <X size={12}/> : <Pencil size={12} />} {isEditingDemographics ? "Cancel" : "Refine Identifiers"}
                    </button>
                  </div>

                  <div className="space-y-6">
                    {/* CORE IDENTITY CARD */}
                    <div className={`card-natural p-8 transition-all duration-500 ${isEditingDemographics ? "ring-2 ring-natural-clay/20 bg-white shadow-xl" : "bg-white/50 border-natural-border/30"}`}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                        <div className="space-y-1">
                          <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted/60 font-mono">Chronicle (Age)</label>
                          {isEditingDemographics ? (
                            <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading" value={demographics.age} onChange={e => setDemographics(prev => ({ ...prev, age: e.target.value }))} placeholder="e.g. 34" />
                          ) : (
                            <p className="text-xl serif text-natural-heading">{demographics.age || <span className="text-natural-muted/20">...</span>}</p>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted/60 font-mono">Current Meridian (Location)</label>
                          {isEditingDemographics ? (
                            <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading" value={demographics.location} onChange={e => setDemographics(prev => ({ ...prev, location: e.target.value }))} placeholder="e.g. Kyoto, Japan" />
                          ) : (
                            <p className="text-xl serif text-natural-heading">{demographics.location || <span className="text-natural-muted/20">...</span>}</p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted/60 font-mono">Lifework (Profession)</label>
                          {isEditingDemographics ? (
                            <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading" value={demographics.profession} onChange={e => setDemographics(prev => ({ ...prev, profession: e.target.value }))} placeholder="e.g. Independent Craft" />
                          ) : (
                            <p className="text-xl serif text-natural-heading">{demographics.profession || <span className="text-natural-muted/20">...</span>}</p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted/60 font-mono">Personality Archetype</label>
                          {isEditingDemographics ? (
                            <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading" value={demographics.personalityType} onChange={e => setDemographics(prev => ({ ...prev, personalityType: e.target.value }))} placeholder="e.g. INFJ-A" />
                          ) : (
                            <p className="text-xl serif text-natural-heading">{demographics.personalityType || <span className="text-natural-muted/20">...</span>}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* BIOLOGICAL RHYTHM CARD */}
                    <div className={`card-natural p-8 transition-all duration-500 ${isEditingDemographics ? "ring-2 ring-natural-clay/20 bg-white shadow-xl" : "bg-white/50 border-natural-border/30"}`}>
                      <h4 className="text-[9px] uppercase tracking-[0.2em] font-black text-natural-muted mb-8">Biological Anchors</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-widest font-bold text-natural-muted/60">Dietary Standard</label>
                          {isEditingDemographics ? (
                             <select className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif text-natural-heading" value={demographics.dietaryPreferences} onChange={e => setDemographics(prev => ({ ...prev, dietaryPreferences: e.target.value }))}>
                               <option value="">Select...</option>
                               {["Omnivore", "Plant-based", "Pescatarian", "Vegan", "Keto", "Paleo", "Other"].map(op => <option key={op} value={op}>{op}</option>)}
                             </select>
                          ) : (
                            <p className="text-xl serif text-natural-heading">{demographics.dietaryPreferences || <span className="text-natural-muted/20">...</span>}</p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-widest font-bold text-natural-muted/60">Energy Cycles</label>
                          {isEditingDemographics ? (
                            <select className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif text-natural-heading" value={demographics.energyCycles} onChange={e => setDemographics(prev => ({ ...prev, energyCycles: e.target.value }))}>
                              <option value="">Select...</option>
                              {["Morning Lark", "Night Owl", "Balanced", "Fluctuating"].map(op => <option key={op} value={op}>{op}</option>)}
                            </select>
                          ) : (
                            <p className="text-xl serif text-natural-heading">{demographics.energyCycles || <span className="text-natural-muted/20">...</span>}</p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-widest font-bold text-natural-muted/60">Sleep Architecture</label>
                          {isEditingDemographics ? (
                            <input type="text" className="w-full bg-transparent border-b border-natural-border py-1 focus:outline-none focus:border-natural-clay text-lg serif italic text-natural-heading" value={demographics.sleepHabits} onChange={e => setDemographics(prev => ({ ...prev, sleepHabits: e.target.value }))} placeholder="e.g. 7h, Consistent" />
                          ) : (
                            <p className="text-xl serif text-natural-heading">{demographics.sleepHabits || <span className="text-natural-muted/20">...</span>}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="space-y-4">
                  <div className={`card-natural p-12 transition-all duration-500 bg-natural-heading text-white selection:bg-white/20`}>
                      <div className="space-y-6">
                        <div className="flex items-center gap-3">
                          <Sparkles size={14} className="text-natural-sage" />
                          <label className="text-[10px] uppercase tracking-[0.4em] font-black text-white/40">The Moral Compass</label>
                        </div>
                        {isEditingDemographics ? (
                          <textarea 
                            className="w-full bg-white/5 border border-white/10 p-6 focus:outline-none focus:border-natural-sage rounded-2xl text-[11px] text-white resize-none h-40 placeholder:text-white/20 font-bold uppercase tracking-[0.2em] leading-loose"
                            value={demographics.coreValues}
                            onChange={e => setDemographics(prev => ({ ...prev, coreValues: e.target.value }))}
                            placeholder="LIST YOUR NON-NEGOTIABLE VALUES..."
                          />
                        ) : (
                          <p className="text-md uppercase tracking-[0.3em] font-black leading-[2.5] text-center max-w-xl mx-auto">
                            {demographics.coreValues || "DEFINE YOUR CORE VALUES TO ANCHOR YOUR MENTOR"}
                          </p>
                        )}
                      </div>
                  </div>
                </section>

                {/* HABITS & LIFE RHYTHMS */}
                <section className="space-y-6">
                  <div className={`card-natural p-8 md:p-10 transition-all duration-300 bg-white shadow-xl hover:shadow-2xl border ${isAddingHabit ? "border-natural-sage/30 ring-1 ring-natural-sage/10" : "border-natural-border/30"} rounded-3xl`}>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-natural-border/10 pb-6 mb-6">
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-natural-heading flex items-center gap-2">
                          <Activity size={16} className="text-natural-sage animate-pulse" /> Habits & Life Rhythms
                        </h3>
                        <p className="text-[10px] text-natural-muted uppercase tracking-widest font-bold mt-1">Core behavioral routines & behavioral anchors for grounding Pathfinder</p>
                      </div>
                      <button 
                        onClick={() => {
                          setEditingHabitId(null);
                          setHabitName("");
                          setHabitAction("practicing");
                          setHabitFrequency("Daily");
                          setIsAddingHabit(!isAddingHabit);
                        }}
                        className={`px-4 py-2.5 rounded-xl text-[9px] uppercase font-black tracking-widest transition-all flex items-center gap-1.5 ${
                          isAddingHabit 
                            ? "bg-natural-sub text-natural-muted hover:bg-natural-earth" 
                            : "bg-natural-sage text-white hover:bg-natural-sage/90 shadow-sm"
                        }`}
                      >
                        {isAddingHabit ? <X size={10} /> : <Plus size={10} />}
                        {isAddingHabit ? "Cancel" : "Add Routine"}
                      </button>
                    </div>

                    {isAddingHabit && (
                      <div className="bg-natural-sub/10 rounded-2xl p-6 border border-natural-border/20 mb-6 space-y-4">
                        <h4 className="text-[9px] uppercase tracking-widest font-black text-natural-heading">
                          {editingHabitId ? "Edit Identity Anchor" : "Log Behavioral Anchor"}
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[8px] uppercase tracking-widest font-bold text-natural-muted">Routine / Habit Name</label>
                            <input 
                              type="text" 
                              value={habitName}
                              onChange={(e) => setHabitName(e.target.value)}
                              placeholder="e.g. 15m mindfulness, Smoking, Morning espresso..."
                              className="w-full text-xs px-3 py-2 bg-white border border-natural-border rounded-xl focus:outline-none focus:border-natural-sage text-natural-text font-medium"
                            />
                          </div>
                          
                          <div className="space-y-1.5">
                            <label className="text-[8px] uppercase tracking-widest font-bold text-natural-muted">Frequency / Periodicity</label>
                            <div className="grid grid-cols-2 gap-1.5">
                              {["Daily", "Weekly", "Cycle-based", "Occasional"].map((freq) => (
                                <button 
                                  key={freq}
                                  type="button"
                                  onClick={() => setHabitFrequency(freq)}
                                  className={`py-1.5 px-3 rounded-lg text-[9px] uppercase font-black tracking-wider transition-all text-center border ${
                                    habitFrequency === freq 
                                      ? "bg-natural-heading text-white border-natural-heading" 
                                      : "bg-white text-natural-muted border-natural-border/60 hover:bg-natural-sub/15"
                                  }`}
                                >
                                  {freq}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[8px] uppercase tracking-widest font-bold text-natural-muted">Anchor Status / Nature</label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {[
                              { id: "practicing", label: "Ongoing Routine", color: "border-emerald-500/20 text-emerald-700 bg-emerald-500/5 hover:bg-emerald-500/10", active: "bg-emerald-500 text-white border-emerald-500" },
                              { id: "building", label: "Trying to Build", color: "border-amber-500/20 text-amber-700 bg-amber-500/5 hover:bg-amber-500/10", active: "bg-amber-500 text-white border-amber-500" },
                              { id: "breaking", label: "Trying to Break", color: "border-rose-500/20 text-rose-700 bg-rose-500/5 hover:bg-rose-500/10", active: "bg-rose-500 text-white border-rose-500" },
                              { id: "stopped", label: "Stopped / Quit", color: "border-slate-500/20 text-slate-700 bg-slate-500/5 hover:bg-slate-500/10", active: "bg-slate-500 text-white border-slate-500" }
                            ].map((st) => (
                              <button 
                                key={st.id}
                                type="button"
                                onClick={() => setHabitAction(st.id as any)}
                                className={`py-2 px-3 border rounded-xl text-[9px] uppercase font-bold tracking-widest transition-all text-center ${
                                  habitAction === st.id ? st.active : st.color
                                }`}
                              >
                                {st.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 text-[9px] uppercase font-black tracking-widest pt-2">
                          <button 
                            type="button" 
                            onClick={() => {
                              setIsAddingHabit(false);
                              setEditingHabitId(null);
                            }} 
                            className="px-4 py-2 bg-natural-sub text-natural-muted rounded-xl hover:bg-natural-earth transition-all"
                          >
                            Cancel
                          </button>
                          <button 
                            type="button" 
                            onClick={handleSaveHabit}
                            className="px-4 py-2 bg-natural-heading text-white rounded-xl hover:brightness-110 transition-all shadow-sm"
                          >
                            {editingHabitId ? "Update Anchor" : "Secure Anchor"}
                          </button>
                        </div>
                      </div>
                    )}                     {habits.length === 0 ? (
                      <div className="text-center py-10 px-4 bg-natural-sub/5 rounded-2xl border border-dashed border-natural-border/50">
                        <Activity size={24} className="mx-auto text-natural-muted/30 mb-2" />
                        <p className="text-xs text-natural-muted italic">No distinct habits or life rhythms recorded yet.</p>
                        <p className="text-[10px] text-natural-muted/60 mt-1 max-w-sm mx-auto leading-relaxed">
                          Pathfinder can automatically extract these from your dialogs when you mention starting, breaking, or practicing routines. You can also add them manually above.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {[
                          {
                            id: "ongoing",
                            title: "Ongoing Routines",
                            count: groupedHabits.ongoing.length,
                            items: groupedHabits.ongoing,
                            icon: <Coffee size={16} className="text-emerald-500" />,
                            badgeClass: "bg-emerald-500/10 text-emerald-700",
                            borderClass: "border-emerald-500/10",
                            panelClass: "bg-emerald-500/[0.01]",
                            emptyText: "No active ongoing routines logged."
                          },
                          {
                            id: "building",
                            title: "Habits to Build",
                            count: groupedHabits.building.length,
                            items: groupedHabits.building,
                            icon: <Flame size={16} className="text-amber-500 shrink-0" />,
                            badgeClass: "bg-amber-500/10 text-amber-700",
                            borderClass: "border-amber-500/10",
                            panelClass: "bg-amber-500/[0.01]",
                            emptyText: "No habits currently targeted to build."
                          },
                          {
                            id: "breaking",
                            title: "Habits to Break / Avoid",
                            count: groupedHabits.breaking.length,
                            items: groupedHabits.breaking,
                            icon: <TrendingUp size={16} className="text-rose-500 shrink-0" />,
                            badgeClass: "bg-rose-500/10 text-rose-700",
                            borderClass: "border-rose-500/10",
                            panelClass: "bg-rose-500/[0.01]",
                            emptyText: "No bad habits or vices targeted to break."
                          },
                          {
                            id: "stopped",
                            title: "Stopped / Quit Vices",
                            count: groupedHabits.stopped.length,
                            items: groupedHabits.stopped,
                            icon: <Ban size={16} className="text-slate-400 shrink-0" />,
                            badgeClass: "bg-slate-200 text-slate-700 dark:bg-slate-800/40 dark:text-slate-400",
                            borderClass: "border-slate-400/10",
                            panelClass: "bg-slate-400/[0.005]",
                            emptyText: "No stopped, broken, or quit vices logged yet."
                          }
                        ].map((group) => {
                          const isExpanded = !!expandedGroups[group.id];
                          const previewText = group.items.length > 0
                            ? group.items.map(item => parseHabitText(item.content).text).join(", ")
                            : "None";

                          return (
                            <div 
                              key={group.id} 
                              className={`border ${group.borderClass} rounded-2xl overflow-hidden transition-all duration-300 shadow-sm`}
                            >
                              {/* Collapsible Header Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  setExpandedGroups(prev => ({
                                    ...prev,
                                    [group.id]: !prev[group.id]
                                  }));
                                }}
                                className="w-full flex items-center justify-between p-4 bg-natural-sub/10 hover:bg-natural-sub/20 transition-all text-left focus:outline-none"
                              >
                                <div className="flex items-center gap-3 min-w-0 flex-1 mr-2">
                                  {group.icon}
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold text-natural-heading">{group.title}</span>
                                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-black tracking-wider ${group.badgeClass}`}>
                                        {group.count === 0 ? "Empty" : group.count === 1 ? "1 Habit" : `${group.count} Habits`}
                                      </span>
                                    </div>
                                    {!isExpanded && (
                                      <p className="text-[10px] text-natural-muted truncate font-medium mt-0.5">
                                        <span className="opacity-60 font-semibold uppercase tracking-wider text-[8px] mr-1">Preview:</span>
                                        {previewText}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="text-natural-muted hover:text-natural-heading transition-colors shrink-0">
                                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                </div>
                              </button>

                              {/* Collapsible Content */}
                              {isExpanded && (
                                <div className={`p-4 ${group.panelClass} border-t border-natural-border/5 space-y-3`}>
                                  {group.items.length === 0 ? (
                                    <div className="p-4 text-center border border-dashed border-natural-border/30 rounded-xl">
                                      <p className="text-[10px] text-natural-muted italic">{group.emptyText}</p>
                                    </div>
                                  ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                      {group.items.map((item) => {
                                        const { action, text, frequency } = parseHabitText(item.content);
                                        
                                        // Style config based on action for consistency inside card
                                        let cardStyles = {
                                          bg: "bg-emerald-500/[0.02] border-emerald-500/10 hover:border-emerald-500/20 shadow-emerald-500/[0.02] hover:bg-emerald-500/[0.04]",
                                          badge: "bg-emerald-500/10 text-emerald-700",
                                          icon: <Coffee size={14} className="text-emerald-500 shrink-0" />,
                                          label: "Ongoing"
                                        };
                                        
                                        if (action === "building") {
                                          cardStyles = {
                                            bg: "bg-amber-500/[0.02] border-amber-500/10 hover:border-amber-500/20 shadow-amber-500/[0.02] hover:bg-amber-500/[0.04]",
                                            badge: "bg-amber-500/10 text-amber-700",
                                            icon: <Flame size={14} className="text-amber-500 shrink-0 animate-pulse" />,
                                            label: "Building"
                                          };
                                        } else if (action === "breaking") {
                                          cardStyles = {
                                            bg: "bg-rose-500/[0.02] border-rose-500/10 hover:border-rose-500/20 shadow-rose-500/[0.02] hover:bg-rose-500/[0.04]",
                                            badge: "bg-rose-500/10 text-rose-700",
                                            icon: <TrendingUp size={14} className="text-rose-500 shrink-0" />,
                                            label: "Breaking"
                                          };
                                        } else if (action === "stopped") {
                                          cardStyles = {
                                            bg: "bg-slate-400/[0.015] border-slate-400/10 hover:border-slate-400/25 hover:bg-slate-400/[0.035] shadow-slate-400/[0.01]",
                                            badge: "bg-slate-200 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400",
                                            icon: <Ban size={14} className="text-slate-400 shrink-0" />,
                                            label: "Stopped"
                                          };
                                        }

                                        return (
                                          <div 
                                            key={item.id}
                                            className={`p-4 rounded-xl border transition-all duration-300 shadow-sm relative group flex flex-col justify-between ${cardStyles.bg}`}
                                          >
                                            <div>
                                              <div className="flex justify-between items-start gap-3">
                                                <div className="flex gap-2.5 items-start min-w-0 flex-1">
                                                  <div className="mt-0.5">{cardStyles.icon}</div>
                                                  <div className="space-y-1 min-w-0 flex-1">
                                                    <h4 className={`text-xs font-bold text-natural-heading leading-relaxed truncate ${action === 'stopped' ? 'line-through text-natural-muted font-normal' : ''}`} title={text}>
                                                      {text}
                                                    </h4>
                                                    <div className="flex flex-wrap gap-1.5 items-center">
                                                      <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${cardStyles.badge}`}>
                                                        {cardStyles.label}
                                                      </span>
                                                      {frequency && (
                                                        <span className="text-[8px] px-1.5 py-0.5 bg-natural-sub text-natural-muted rounded-full font-semibold uppercase tracking-wider">
                                                          {frequency}
                                                        </span>
                                                      )}
                                                    </div>
                                                  </div>
                                                </div>

                                                <div className="flex gap-1 shrink-0">
                                                  <button 
                                                    type="button"
                                                    onClick={() => handleEditHabit(item)}
                                                    className="p-1 px-1.5 border border-natural-border/20 text-[9px] text-natural-muted hover:text-natural-heading hover:bg-natural-sub rounded-lg transition-all font-bold"
                                                    title="Edit life anchor"
                                                  >
                                                    <Pencil size={10} />
                                                  </button>
                                                  <button 
                                                    type="button"
                                                    onClick={() => handleDeleteHabit(item.id)}
                                                    className="p-1 px-1.5 border border-red-500/10 hover:border-red-500/35 text-[9px] text-natural-muted hover:text-red-500 hover:bg-red-50/10 rounded-lg transition-all font-bold"
                                                    title="Forget anchor"
                                                  >
                                                    <Trash2 size={10} />
                                                  </button>
                                                </div>
                                              </div>
                                            </div>

                                            {/* Satisfying state toggler directly inside card */}
                                            <div className="border-t border-natural-border/5 pt-2.5 mt-3 flex justify-between items-center gap-2">
                                              <span className="text-[7px] text-natural-muted uppercase tracking-widest font-black shrink-0">Shift:</span>
                                              <div className="flex gap-1 overflow-x-auto no-scrollbar">
                                                {[
                                                  { id: "practicing", tooltip: "Active Routine", label: "doing" },
                                                  { id: "building", tooltip: "Wants to build", label: "start" },
                                                  { id: "breaking", tooltip: "Wants to break", label: "break" },
                                                  { id: "stopped", tooltip: "Quit / Stopped", label: "stopped" }
                                                ].map((st) => (
                                                  <button 
                                                    key={st.id}
                                                    type="button"
                                                    onClick={() => {
                                                      const actionPrefix = st.id === "building" ? "trying to build: " :
                                                                          st.id === "breaking" ? "trying to break: " :
                                                                          st.id === "stopped" ? "stopped: " : "practicing: ";
                                                      const newContent = `${actionPrefix}${text} (Frequency: ${frequency})`;
                                                      memoryService.upsertMemory(item.id, newContent, "personal", undefined, ["habit"], "Habits");
                                                      loadHabits();
                                                    }}
                                                    className={`text-[7px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                                                      action === st.id 
                                                        ? "bg-natural-heading text-white shadow-sm" 
                                                        : "bg-natural-sub/40 text-natural-muted hover:bg-natural-sub"
                                                    }`}
                                                    title={st.tooltip}
                                                  >
                                                    {st.label}
                                                  </button>
                                                ))}
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>

                <div className="flex flex-col items-center pt-8 gap-4">
                    {demographicsError && (
                      <p className="text-xs text-red-500 font-bold">{demographicsError}</p>
                    )}
                    <button 
                      onClick={handleSave}
                      disabled={isSaving}
                      className="bg-natural-heading text-natural-bg px-12 py-5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] hover:scale-105 transition-all shadow-2xl flex items-center gap-3 disabled:opacity-50"
                    >
                      {isSaving ? "Safeguarding..." : "Seal Identity"}
                      <Shield size={16} />
                    </button>
                </div>
               </div>
            )}

            {activeTab === 'mission' && (
              <div className="max-w-4xl mx-auto py-12 px-4 space-y-24">
                <section className="space-y-12">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-6 pb-6 border-b border-natural-border/20">
                    <div className="space-y-2 text-center md:text-left flex-1">
                      <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted flex items-center gap-2 justify-center md:justify-start">
                        <Quote size={14} className="text-natural-clay/40 text-left rotate-180" />
                        Constitution & Core Purpose
                      </h3>
                      <p className="text-xs text-natural-muted italic max-w-lg">
                        "Begin with the end in mind." Your mission statement is your core constitution—the standard by which you measure everything else.
                      </p>
                    </div>
                    <button 
                      onClick={() => setIsEditingMission(!isEditingMission)}
                      className="text-[10px] font-black uppercase text-natural-clay flex items-center gap-2 hover:bg-natural-clay/5 px-4 py-2 rounded-full border border-natural-clay/15 transition-all"
                    >
                      {isEditingMission ? <X size={12}/> : <Pencil size={12} />} 
                      {isEditingMission ? "Cancel Editing" : "Refine Vision"}
                    </button>
                  </div>

                  <div className="relative group">
                    {isEditingMission ? (
                      <div className="space-y-6">
                        <textarea 
                          className="w-full bg-white border-2 border-natural-border p-12 rounded-[2rem] text-2xl serif italic text-natural-heading text-center focus:outline-none focus:border-natural-clay transition-all min-h-[300px] shadow-2xl shadow-natural-clay/5"
                          value={missionStatement}
                          onChange={e => setMissionStatement(e.target.value)}
                          placeholder="My mission is to..."
                        />
                        <div className="flex justify-center gap-4">
                           <button 
                            onClick={handleSave}
                            className="bg-natural-heading text-white px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl"
                          >
                            Seal the Vision
                          </button>
                          <button 
                            onClick={() => setIsEditingMission(false)}
                            className="bg-natural-sub text-natural-muted px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-natural-border transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div 
                        onClick={() => setIsEditingMission(true)}
                        className="cursor-pointer group relative bg-white p-16 rounded-[3rem] border border-natural-border/60 shadow-sm hover:shadow-2xl transition-all duration-700 hover:-translate-y-1"
                      >
                        <div className="absolute top-8 left-8 opacity-10 group-hover:opacity-20 transition-opacity">
                          <Sparkles size={40} className="text-natural-clay" />
                        </div>
                        <p className="text-3xl md:text-4xl serif italic text-natural-heading leading-relaxed text-center">
                          {missionStatement || "Click to define your core purpose..."}
                        </p>
                        <div className="mt-12 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[10px] font-black uppercase tracking-widest text-natural-clay flex items-center gap-2">
                            Refine the Constitution <Pencil size={12} />
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {missionError && (
                    <p className="text-xs text-red-500 font-bold text-center">{missionError}</p>
                  )}
                </section>

                <section className="space-y-12">
                   <div className="text-center space-y-4">
                     <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted">Vision Horizon</h3>
                     <p className="text-xs text-natural-muted">Define the specific landmarks of your future journey.</p>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="bg-white p-10 rounded-[2.5rem] border border-natural-border/60 space-y-6">
                        <div className="flex items-center gap-3">
                           <Clock size={16} className="text-natural-clay" />
                           <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Short-Term (Next 1-3 Years)</label>
                        </div>
                        {isEditingMission ? (
                          <textarea 
                            className="w-full bg-natural-sub/30 border border-natural-border p-4 rounded-2xl text-[11px] min-h-[150px] resize-none focus:outline-none focus:border-natural-clay"
                            value={vision.shortTerm}
                            onChange={e => setVision({...vision, shortTerm: e.target.value})}
                            placeholder="Where will you be in 1-3 years?"
                          />
                        ) : (
                          <p className="text-sm serif italic text-natural-heading leading-relaxed">
                            {vision.shortTerm || "Focusing on immediate alignment..."}
                          </p>
                        )}
                      </div>

                      <div className="bg-white p-10 rounded-[2.5rem] border border-natural-border/60 space-y-6">
                        <div className="flex items-center gap-3">
                           <Target size={16} className="text-natural-sage" />
                           <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Long-Term (5+ Years)</label>
                        </div>
                        {isEditingMission ? (
                          <textarea 
                            className="w-full bg-natural-sub/30 border border-natural-border p-4 rounded-2xl text-[11px] min-h-[150px] resize-none focus:outline-none focus:border-natural-clay"
                            value={vision.longTerm}
                            onChange={e => setVision({...vision, longTerm: e.target.value})}
                            placeholder="Your ultimate destination..."
                          />
                        ) : (
                          <p className="text-sm serif italic text-natural-heading leading-relaxed">
                            {vision.longTerm || "The distant horizon is yet to be mapped..."}
                          </p>
                        )}
                      </div>
                   </div>
                </section>
              </div>
            )}

            {activeTab === 'roles' && (
              <div className="max-w-5xl mx-auto">
                 <section className="space-y-12">
                    <div className="flex justify-between items-end">
                      <div className="space-y-2">
                         <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-natural-muted">Identity Roles</h3>
                         <p className="text-xs text-natural-muted max-w-md">
                           We wear many hats. Define your key roles to ensure each area of your life has a dedicated mission and standard.
                         </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => setIsEditingRoles(!isEditingRoles)}
                          className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all border ${
                            isEditingRoles 
                              ? "bg-natural-clay/10 text-natural-clay border-natural-clay/20" 
                              : "text-natural-muted border-natural-border/40 hover:text-natural-heading hover:border-natural-border"
                          }`}
                        >
                          {isEditingRoles ? <Check size={14}/> : <Pencil size={14} />} {isEditingRoles ? "Done Refining" : "Refine Roles"}
                        </button>
                        <button 
                          onClick={() => {
                            const newRole: Role = {
                              id: Math.random().toString(36).substr(2, 9),
                              title: "New Role",
                              statement: "",
                              priorities: []
                            };
                            setRoles([...roles, newRole]);
                            setIsEditingRoles(true);
                          }}
                          className="bg-natural-clay text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-all shadow-lg"
                        >
                          <Plus size={14} /> Add New Role
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {roles.map((role, idx) => (
                        <motion.div 
                          layout
                          key={role.id}
                          className={`bg-white rounded-3xl border shadow-sm transition-all p-8 flex flex-col group ${isEditingRoles ? "border-natural-clay/30 shadow-md ring-1 ring-natural-clay/5" : "border-natural-border hover:shadow-xl"}`}
                        >
                          <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-3 flex-1 mr-4">
                              <div className="w-10 h-10 rounded-2xl bg-natural-clay/10 flex items-center justify-center text-natural-clay flex-none">
                                <CircleUserRound size={20} />
                              </div>
                              {isEditingRoles ? (
                                <input 
                                  className="text-xl serif italic font-bold bg-transparent border-b border-natural-border focus:outline-none focus:border-natural-clay w-full"
                                  value={role.title}
                                  onChange={e => {
                                    const newRoles = [...roles];
                                    newRoles[idx].title = e.target.value;
                                    setRoles(newRoles);
                                  }}
                                  placeholder="Role Title"
                                />
                              ) : (
                                <h4 className="text-xl serif italic text-natural-heading font-bold">{role.title}</h4>
                              )}
                            </div>
                            {isEditingRoles && (
                              <button 
                                onClick={() => setRoles(roles.filter(r => r.id !== role.id))}
                                className="text-natural-muted/20 hover:text-red-400 p-2 transition-colors flex-none"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>

                          <div className="space-y-6 flex-1">
                            <div className="space-y-2">
                              <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted/60">Role Mission</label>
                              {isEditingRoles ? (
                                <textarea 
                                  className="w-full bg-natural-sub/30 border border-natural-border p-4 rounded-2xl text-[11px] min-h-[100px] resize-none focus:outline-none focus:border-natural-clay"
                                  value={role.statement}
                                  onChange={e => {
                                    const newRoles = [...roles];
                                    newRoles[idx].statement = e.target.value;
                                    setRoles(newRoles);
                                  }}
                                  placeholder="In this role, I strive to..."
                                />
                              ) : (
                                <p className="text-xs leading-loose text-natural-text italic opacity-80">
                                  {role.statement || "No mission defined for this role."}
                                </p>
                              )}
                            </div>

                            <div className="space-y-3">
                              <div className="flex justify-between items-center">
                                <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted/60">Key Priorities</label>
                                {isEditingRoles && (
                                  <button 
                                    onClick={() => {
                                      const newRoles = [...roles];
                                      newRoles[idx].priorities = [...(newRoles[idx].priorities || []), ""];
                                      setRoles(newRoles);
                                    }}
                                    className="text-[8px] uppercase font-black text-natural-clay hover:bg-natural-clay/10 px-2 py-1 rounded transition-all flex items-center gap-1"
                                  >
                                    <Plus size={8} /> Add Priority
                                  </button>
                                )}
                              </div>
                              
                              <div className="space-y-2">
                                {(role.priorities || []).map((priority, pIdx) => (
                                  <div key={pIdx} className="flex items-center gap-2 group/item">
                                    <div className="w-1 h-1 rounded-full bg-natural-clay/40 flex-none" />
                                    {isEditingRoles ? (
                                      <div className="flex-1 flex items-center gap-2">
                                        <input 
                                          className="flex-1 bg-transparent border-b border-natural-border/40 py-1 text-[11px] focus:outline-none focus:border-natural-clay"
                                          value={priority}
                                          onChange={e => {
                                            const newRoles = [...roles];
                                            newRoles[idx].priorities[pIdx] = e.target.value;
                                            setRoles(newRoles);
                                          }}
                                          placeholder="Define a standard or focus..."
                                        />
                                        <button 
                                          onClick={() => {
                                            const newRoles = [...roles];
                                            newRoles[idx].priorities = newRoles[idx].priorities.filter((_, i) => i !== pIdx);
                                            setRoles(newRoles);
                                          }}
                                          className="text-natural-muted/20 hover:text-red-400 p-1 opacity-0 group-hover/item:opacity-100 transition-all"
                                        >
                                          <X size={10} />
                                        </button>
                                      </div>
                                    ) : (
                                      <p className="text-[11px] text-natural-muted leading-relaxed">
                                        {priority}
                                      </p>
                                    )}
                                  </div>
                                ))}
                                {!isEditingRoles && (!role.priorities || role.priorities.length === 0) && (
                                  <p className="text-[10px] text-natural-muted/40 italic">No priorities defined.</p>
                                )}
                              </div>
                            </div>
                          </div>

                          {!isEditingRoles && (
                            <div className="mt-8 pt-6 border-t border-natural-border/40 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                               <span className="text-[9px] uppercase font-black text-natural-clay tracking-widest">Architectural Anchor</span>
                               <button 
                                 onClick={() => setIsEditingRoles(true)}
                                 className="text-[9px] uppercase font-black text-natural-muted hover:text-natural-heading flex items-center gap-1"
                               >
                                 Refine Role <Pencil size={10} />
                               </button>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                 </section>
                 
                 <div className="mt-16 flex justify-center">
                    <button 
                      onClick={handleSave}
                      disabled={isSaving}
                      className="bg-natural-heading text-white px-10 py-4 rounded-full text-xs font-black uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-2xl flex items-center gap-3 disabled:opacity-50"
                    >
                      {isSaving ? "Syncing Identity..." : "Seal Identity Architecture"}
                      <Shield size={16} />
                    </button>
                 </div>
              </div>
            )}

            {activeTab === 'chronicle' && (
              <div className="max-w-4xl mx-auto">
                 <section className="space-y-8">
                   <div className="flex justify-between items-center">
                     <div className="space-y-1">
                        <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-natural-muted">The Chronicle</h3>
                        <p className="text-xs text-natural-muted">The narrative of your journey. Your roots, turning points, and collected wisdom.</p>
                     </div>
                     <button 
                       onClick={() => setIsEditingChronicle(!isEditingChronicle)}
                       className="text-[10px] font-black uppercase text-natural-clay flex items-center gap-2 hover:bg-natural-clay/5 px-4 py-2 rounded-full transition-all"
                     >
                       {isEditingChronicle ? <X size={14}/> : <Pencil size={14} />} {isEditingChronicle ? "Cancel" : "Refine Chronicle"}
                     </button>
                   </div>

                   <div className="relative">
                     {isEditingChronicle ? (
                       <div className="space-y-10">
                         {/* Foundational Roots Editor */}
                         <div className="bg-white p-8 rounded-[2rem] border border-natural-border/60 space-y-4">
                           <div className="space-y-1">
                             <label className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-clay block">Foundational Roots (Permanent Heritage)</label>
                             <p className="text-[11px] text-natural-muted">Your early life, unchanging childhood backstory, and core formative environments.</p>
                           </div>
                           <textarea 
                             className="w-full bg-natural-sub/35 border border-natural-border p-6 rounded-2xl text-base serif italic text-natural-heading leading-relaxed focus:outline-none focus:border-natural-clay transition-all min-h-[220px]"
                             value={earlyLife}
                             onChange={e => setEarlyLife(e.target.value)}
                             placeholder="The story of your early beginnings begins here..."
                           />
                         </div>

                         {/* Recent Milestones Editor */}
                         <div className="bg-white p-8 rounded-[2rem] border border-natural-border/60 space-y-6">
                           <div className="flex justify-between items-center">
                             <div className="space-y-1">
                               <label className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-clay block">Recent Milestones & Epochs</label>
                               <p className="text-[11px] text-natural-muted">Add, remove, or modify key life milestones and chronological progress checkpoints.</p>
                             </div>
                             <button
                               onClick={() => setRecentEvents([...recentEvents, { id: Math.random().toString(36).substr(2, 9), date: "", title: "", description: "" }])}
                               className="bg-natural-clay text-white text-[9px] font-black uppercase tracking-wider px-4 py-2 rounded-full hover:scale-105 transition-all flex items-center gap-1.5"
                             >
                               <Plus size={12} /> Add Milestone
                             </button>
                           </div>

                           {recentEvents.length === 0 ? (
                             <div className="p-8 border-2 border-dashed border-natural-border/40 rounded-2xl text-center space-y-2">
                               <p className="text-xs text-natural-muted/60">No recent history events added yet.</p>
                               <button
                                 onClick={() => setRecentEvents([{ id: Math.random().toString(36).substr(2, 9), date: "", title: "", description: "" }])}
                                 className="text-[10px] font-black text-natural-clay uppercase hover:underline"
                               >
                                 Create your first milestone
                               </button>
                             </div>
                           ) : (
                             <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                               {recentEvents.map((event, index) => (
                                 <div key={event.id} className="p-6 bg-natural-sub/30 rounded-2xl border border-natural-border/50 space-y-4 relative group">
                                   <button
                                     onClick={() => setRecentEvents(recentEvents.filter(e => e.id !== event.id))}
                                     className="absolute top-4 right-4 text-natural-muted/40 hover:text-red-500 transition-colors p-1 rounded-lg"
                                   >
                                     <Trash2 size={14} />
                                   </button>
                                   <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                                     <div className="sm:col-span-1">
                                       <label className="text-[8px] font-mono tracking-widest uppercase text-natural-muted block mb-1 font-bold">Year / Date</label>
                                       <input
                                         type="text"
                                         className="w-full bg-white border border-natural-border/80 px-3 py-2 rounded-xl text-xs font-mono text-natural-heading focus:outline-none focus:border-natural-clay"
                                         value={event.date}
                                         onChange={e => {
                                           const updated = [...recentEvents];
                                           updated[index].date = e.target.value;
                                           setRecentEvents(updated);
                                         }}
                                         placeholder="e.g. 2024"
                                       />
                                     </div>
                                     <div className="sm:col-span-3">
                                       <label className="text-[8px] font-mono tracking-widest uppercase text-natural-muted block mb-1 font-bold">Milestone Title</label>
                                       <input
                                         type="text"
                                         className="w-full bg-white border border-natural-border/80 px-3 py-2 rounded-xl text-xs font-bold text-natural-heading focus:outline-none focus:border-natural-clay"
                                         value={event.title}
                                         onChange={e => {
                                           const updated = [...recentEvents];
                                           updated[index].title = e.target.value;
                                           setRecentEvents(updated);
                                         }}
                                         placeholder="e.g. Completed mentorship certification"
                                       />
                                     </div>
                                   </div>
                                   <div>
                                     <label className="text-[8px] font-mono tracking-widest uppercase text-natural-muted block mb-1 font-bold">Event Description</label>
                                     <textarea
                                       className="w-full bg-white border border-natural-border/80 p-3 rounded-xl text-xs text-natural-muted focus:outline-none focus:border-natural-clay min-h-[80px]"
                                       value={event.description}
                                       onChange={e => {
                                         const updated = [...recentEvents];
                                         updated[index].description = e.target.value;
                                         setRecentEvents(updated);
                                       }}
                                       placeholder="Provide some details or impact of this event..."
                                     />
                                   </div>
                                 </div>
                               ))}
                             </div>
                           )}
                         </div>
                       </div>
                     ) : (
                       <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
                         {/* Left Side: Foundational Roots Narrative (Span 2) */}
                         <div className="md:col-span-2 space-y-4">
                           <div className="space-y-1">
                             <h4 className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-clay font-mono">Foundational Roots</h4>
                             <p className="text-[11px] text-natural-muted/70">Early years and legacy backstory</p>
                           </div>
                           <div className="bg-white/40 p-8 rounded-[2rem] border border-natural-border/60 min-h-[350px] flex flex-col justify-between">
                             <div className="prose prose-natural max-w-none">
                               <p className="text-base serif italic text-natural-heading leading-relaxed whitespace-pre-wrap opacity-95 first-letter:text-4xl first-letter:float-left first-letter:mr-3 first-letter:font-bold first-letter:text-natural-clay">
                                 {earlyLife || "Your early lifepaths remain unwritten..."}
                               </p>
                             </div>
                             <div className="pt-6 border-t border-natural-border/30 flex items-center gap-2 text-natural-muted/40">
                               <Clock size={12} />
                               <span className="text-[9px] uppercase tracking-wider font-bold">Unchanging Heritage</span>
                             </div>
                           </div>
                         </div>

                         {/* Right Side: Recent Milestones Timeline (Span 3) */}
                         <div className="md:col-span-3 space-y-4">
                           <div className="space-y-1">
                             <h4 className="text-[10px] uppercase tracking-[0.2em] font-black text-natural-clay font-mono">Recent Milestones</h4>
                             <p className="text-[11px] text-natural-muted/70">Recent dynamic chapters & progress epochs</p>
                           </div>
                           <div className="bg-white/40 p-8 rounded-[2rem] border border-natural-border/60 min-h-[350px]">
                             {recentEvents.length === 0 ? (
                               <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
                                 <Clock size={24} className="text-natural-muted/20" />
                                 <p className="text-xs text-natural-muted italic">No recent chronological milestones reported. Click "Refine Chronicle" to add checkpoints.</p>
                               </div>
                             ) : (
                               <div className="relative border-l border-natural-border/40 pl-6 ml-2 space-y-8">
                                 {[...recentEvents]
                                   .sort((a, b) => {
                                     const parseDateForSorting = (dateStr: string): number => {
                                       if (!dateStr) return -Infinity;
                                       
                                       // Try parsing full date string
                                       const ts = Date.parse(dateStr);
                                       if (!isNaN(ts)) return ts;
                                       
                                       // Fallback: extract 4-digit year numbers
                                       const years = dateStr.match(/\d{4}/g);
                                       if (years && years.length > 0) {
                                         const year = parseInt(years[years.length - 1], 10);
                                         const lower = dateStr.toLowerCase();
                                         let monthOffset = 0;
                                         const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
                                         for (let i = 0; i < months.length; i++) {
                                           if (lower.includes(months[i])) {
                                             monthOffset = (i + 1) / 13;
                                             break;
                                           }
                                         }
                                         return year + monthOffset;
                                       }
                                       
                                       const num = parseInt(dateStr, 10);
                                       return !isNaN(num) ? num : 0;
                                     };
                                     
                                     return parseDateForSorting(b.date) - parseDateForSorting(a.date);
                                   })
                                   .map((event) => (
                                     <div key={event.id} className="relative group">
                                       {/* Timeline Bullet */}
                                       <div className="absolute -left-[31px] top-1.5 w-2.5 h-2.5 rounded-full bg-natural-clay border-2 border-white ring-4 ring-natural-clay/10 group-hover:scale-125 transition-all duration-300" />
                                       <div className="space-y-1">
                                         <span className="text-[10px] uppercase font-bold text-natural-clay font-mono tracking-widest">
                                           {event.date || "Date Unspecified"}
                                         </span>
                                         <h5 className="text-sm font-bold text-natural-heading">
                                           {event.title || "Untitled Milestone"}
                                         </h5>
                                         {event.description && (
                                           <p className="text-xs text-natural-muted leading-relaxed whitespace-pre-wrap font-medium opacity-95">
                                             {event.description}
                                           </p>
                                         )}
                                       </div>
                                     </div>
                                   ))}
                               </div>
                             )}
                           </div>
                         </div>
                       </div>
                     )}
                   </div>

                   <div className="flex justify-center pt-8 flex-col items-center gap-4">
                      {personalError && (
                        <p className="text-xs text-red-500 font-bold">{personalError}</p>
                      )}
                      <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-natural-heading text-white px-10 py-4 rounded-full text-xs font-black uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-2xl flex items-center gap-3 disabled:opacity-50"
                      >
                        {isSaving ? "Safeguarding Chronicle..." : "Commit to Chronicle"}
                        <Save size={16} />
                      </button>
                   </div>
                 </section>
              </div>
            )}

            {activeTab === 'social' && (
               <div className="max-w-4xl mx-auto space-y-12">
                <section className="space-y-6">
                  <div className="flex justify-between items-center group">
                    <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted">The Social Tapestry</h3>
                    <button 
                      onClick={() => setIsEditingRelationships(!isEditingRelationships)}
                      className="text-[10px] font-black uppercase text-natural-clay transition-opacity flex items-center gap-1"
                    >
                      {isEditingRelationships ? <X size={12}/> : <Pencil size={12} />} {isEditingRelationships ? "Cancel" : "Refine Tapestry"}
                    </button> 
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className={`card-natural p-8 transition-all duration-500 ${isEditingRelationships ? "ring-2 ring-natural-clay/20 bg-white shadow-xl" : "bg-white/50 border-natural-border/30"}`}>
                        <div className="space-y-6">
                          <div className="flex items-center gap-2">
                            <Heart size={14} className="text-natural-clay" />
                            <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted font-mono">Primary Anchor (Partner)</label>
                          </div>
                          {isEditingRelationships ? (
                            <div className="space-y-4">
                              <div>
                                <label className="text-[8px] font-bold text-natural-muted/65 uppercase tracking-wide block mb-1 font-mono">Relationship Type</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-natural-sub/50 border border-natural-border/70 p-3 focus:outline-none rounded-xl text-xs serif focus:border-natural-clay transition-all"
                                  value={demographics.relationship}
                                  onChange={e => setDemographics(prev => ({ ...prev, relationship: e.target.value }))}
                                  placeholder="e.g. Spouse / Life Partner"
                                />
                              </div>
                              <div>
                                <label className="text-[8px] font-bold text-natural-muted/65 uppercase tracking-wide block mb-1 font-mono">Partner Name</label>
                                <input 
                                  type="text" 
                                  placeholder="Name" 
                                  className="w-full bg-natural-sub border border-natural-border p-3 focus:outline-none rounded-xl text-xs serif focus:border-natural-clay transition-all"
                                  value={demographics.spouseName}
                                  onChange={e => setDemographics(prev => ({ ...prev, spouseName: e.target.value }))}
                                />
                              </div>
                              <div>
                                <label className="text-[8px] font-bold text-natural-muted/65 uppercase tracking-wide block mb-1 font-mono">Partner Life Role / Context</label>
                                <input 
                                  type="text" 
                                  placeholder="e.g. Highschool sweetheart, Support Coordinator" 
                                  className="w-full bg-natural-sub border border-natural-border p-3 focus:outline-none rounded-xl text-xs serif focus:border-natural-clay transition-all"
                                  value={demographics.spouseRole}
                                  onChange={e => setDemographics(prev => ({ ...prev, spouseRole: e.target.value }))}
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-xl serif text-natural-heading">{demographics.relationship || <span className="text-natural-muted/20">Single</span>}</p>
                              {demographics.spouseName && (
                                <p className="text-xs font-bold text-natural-clay italic">
                                  {demographics.spouseName}
                                </p>
                              )}
                              {demographics.spouseName && demographics.spouseRole && (
                                <p className="text-[10px] text-natural-muted font-medium opacity-80 leading-relaxed">
                                  {demographics.spouseRole}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                    </div>

                    <div className={`card-natural p-8 transition-all duration-500 ${isEditingRelationships ? "ring-2 ring-natural-clay/20 bg-white shadow-xl" : "bg-white/50 border-natural-border/30"}`}>
                        <div className="space-y-6">
                          <div className="flex items-center gap-2">
                            <Users size={14} className="text-natural-clay" />
                            <label className="text-[8px] uppercase tracking-[0.2em] font-black text-natural-muted font-mono">Legacy (Children)</label>
                          </div>
                          {isEditingRelationships ? (
                            <div className="space-y-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input 
                                  type="checkbox"
                                  className="accent-natural-clay text-natural-clay"
                                  checked={demographics.hasChildren}
                                  onChange={e => setDemographics(prev => ({ ...prev, hasChildren: e.target.checked }))}
                                />
                                <span className="text-[10px] uppercase font-black text-natural-muted">Has Descendants</span>
                              </label>
                              {demographics.hasChildren && (
                                <div className="space-y-3">
                                  {childrenList.map((child, idx) => (
                                    <div key={`edit-child-${idx}`} className="flex gap-2 items-center">
                                      <input 
                                        className="flex-1 bg-natural-sub p-2.5 rounded-xl border border-natural-border/60 text-xs serif focus:outline-none focus:border-natural-clay w-2/3" 
                                        value={child.name || ""} 
                                        onChange={e => updateChild(idx, "name", e.target.value)} 
                                        placeholder="Child Name" 
                                      />
                                      <input 
                                        className="w-16 bg-natural-sub p-2.5 rounded-xl border border-natural-border/60 text-xs focus:outline-none focus:border-natural-clay text-center" 
                                        value={child.age || ""} 
                                        onChange={e => updateChild(idx, "age", e.target.value)} 
                                        placeholder="Age" 
                                        type="text"
                                      />
                                      <button 
                                        onClick={() => removeChild(idx)} 
                                        className="text-red-400 p-2 hover:bg-red-50 rounded-lg transition-colors flex-none"
                                        title="Delete offspring record"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    </div>
                                  ))}
                                  <button 
                                    onClick={addChild} 
                                    className="text-[9px] font-black text-natural-clay flex items-center gap-1.5 uppercase hover:opacity-80 transition-opacity"
                                  >
                                    <Plus size={10} /> Add Descendant
                                  </button>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-xl serif text-natural-heading">
                                {demographics.hasChildren ? `${childrenList.length} Descendant${childrenList.length === 1 ? '' : 's'}` : "No descendants"}
                              </p>
                              {demographics.hasChildren && childrenList.length > 0 && (
                                <ul className="space-y-1.5 pl-1">
                                  {childrenList.map((child, idx) => (
                                    <li key={`view-child-${idx}`} className="text-xs text-natural-muted flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 rounded-full bg-natural-clay" />
                                      <span className="font-bold text-natural-text">{child.name || "Unnamed"}</span>
                                      {child.age && <span className="opacity-60 text-[10px] font-mono">({child.age} yrs old)</span>}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}
                        </div>
                    </div>
                  </div>
                </section>

                <section className="space-y-6 pt-6 border-t border-natural-border/20">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                       <Users size={12} className="text-natural-clay/40" />
                       <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted">The social Landscape</h3>
                    </div>
                    
                    <div className="relative group/social w-full md:w-auto">
                      <AnimatePresence>
                        {showLeftSocial && (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute left-0 top-0 bottom-0 w-12 z-10 pointer-events-none rounded-l-full bg-gradient-to-r from-natural-sub via-natural-sub/40 to-transparent md:w-16"
                          />
                        )}
                      </AnimatePresence>
                      <div 
                        ref={socialScrollRef}
                        onScroll={checkSocialScroll}
                        className="flex items-center gap-1 bg-natural-sub px-1 py-1 rounded-full border border-natural-border/30 overflow-x-auto no-scrollbar scroll-smooth"
                      >
                        {(['all', 'inner', 'family'] as const).map((f) => (
                          <button
                            key={f}
                            onClick={() => setSocialFilter(f)}
                            className={`px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex-none ${
                              socialFilter === f 
                                ? "bg-white text-natural-clay shadow-sm" 
                                : "text-natural-muted/60 hover:text-natural-muted"
                            }`}
                          >
                            {f === 'all' ? 'Every Connection' : f === 'inner' ? 'Inner Circle' : 'Family Only'}
                          </button>
                        ))}
                      </div>
                      <AnimatePresence>
                        {showRightSocial && (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute right-0 top-0 bottom-0 w-12 z-10 pointer-events-none rounded-r-full bg-gradient-to-l from-natural-sub via-natural-sub/40 to-transparent md:w-16"
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {people
                      .filter(p => {
                        if (socialFilter === 'inner') return p.importance >= 8;
                        if (socialFilter === 'family') return p.tag === 'family';
                        return true;
                      })
                      .sort((a, b) => b.importance - a.importance)
                      .map((person) => (
                      <div 
                        key={person.id} 
                        onClick={() => setSelectedPerson(person)}
                        className="bg-white p-6 rounded-3xl border border-natural-border/60 hover:shadow-xl transition-all group relative overflow-hidden cursor-pointer"
                      >
                        <div className={`absolute top-0 left-0 w-full h-1 ${person.tag === 'family' ? 'bg-natural-clay' : person.tag === 'friend' ? 'bg-natural-sage' : 'bg-natural-muted/20'}`} />
                        <h4 className="text-xs serif font-bold text-natural-heading mb-1">{person.name}</h4>
                        <div className="flex justify-between items-center">
                           <span className="text-[8px] uppercase tracking-widest font-black text-natural-muted/60">{person.tag}</span>
                           <span className="text-[8px] font-black text-natural-clay">{person.importance}/10</span>
                        </div>
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                             onClick={(e) => { 
                               e.stopPropagation();
                               socialService.deletePerson(person.id); 
                               setPeople(people.filter(p => p.id !== person.id)); 
                             }} 
                             className="text-red-400 p-1 hover:bg-red-50 rounded-lg transition-colors"
                           >
                             <Trash2 size={10} />
                           </button>
                        </div>
                      </div>
                    ))}
                    
                    {people.filter(p => {
                      if (socialFilter === 'inner') return p.importance >= 8;
                      if (socialFilter === 'family') return p.tag === 'family';
                      return true;
                    }).length === 0 && (
                      <div className="col-span-1 md:col-span-3 bg-natural-sub/30 border border-dashed border-natural-border/60 p-12 rounded-[2rem] text-center space-y-3">
                        <Users className="mx-auto text-natural-clay/40" size={24} />
                        <h5 className="text-[10px] uppercase font-black tracking-widest text-natural-muted">Tapestry Unfilled</h5>
                        <p className="text-xs text-natural-muted leading-relaxed max-w-sm mx-auto">
                          {socialFilter === 'inner' 
                            ? "No inner circle connections mapped with high importance (8+/10) yet." 
                            : socialFilter === 'family' 
                              ? "No family members mapped in your current social Landscape." 
                              : "No interactive connections mapped inside your private circle yet."}
                        </p>
                      </div>
                    )}

                    <button 
                      onClick={() => setSelectedPerson({
                        id: "new",
                        name: "",
                        tag: "friend",
                        yearsKnown: 0,
                        frequency: 5,
                        importance: 5,
                        context: "",
                        roleInLife: "",
                        mentionCount: 0
                      })}
                      className="border-2 border-dashed border-natural-border/40 rounded-3xl p-6 flex flex-col items-center justify-center gap-2 text-natural-muted hover:border-natural-clay hover:text-natural-clay transition-all min-h-[120px]"
                    >
                      <Plus size={20} />
                      <span className="text-[9px] uppercase font-black tracking-widest">Map Connection</span>
                    </button>
                  </div>
                </section>
                
                <div className="mt-16 flex justify-center">
                  <button 
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-natural-heading text-white px-10 py-4 rounded-full text-xs font-black uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-2xl flex items-center gap-3 disabled:opacity-50"
                  >
                    {isSaving ? "Safeguarding Tapestry..." : "Seal Social Tapestry"}
                    <Shield size={16} />
                  </button>
                </div>
               </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Notification */}
      <div className="fixed bottom-20 right-8 md:bottom-12 md:right-12 z-40">
        <AnimatePresence>
          {showSuccess && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="bg-natural-sage text-white px-6 py-3 rounded-2xl flex items-center gap-3 shadow-xl shadow-natural-sage/20 whitespace-nowrap"
            >
              <CheckCircle2 size={18} />
              <span className="text-xs font-bold uppercase tracking-widest">Grounding Updated</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Advice Section */}
      <div className="pt-8">
        <div className="bg-natural-sub/30 border border-natural-border p-8 rounded-[40px] flex gap-6">
          <div className="hidden md:block p-4 bg-white rounded-full self-start shadow-sm">
            <AlertCircle className="text-natural-muted" size={24} />
          </div>
          <div className="space-y-4">
            <h4 className="text-lg serif text-natural-heading">A Note on Memory</h4>
            <p className="text-natural-muted leading-relaxed text-sm">
              Pathfinder doesn't just store these as static text. It uses them to build a dynamic profile of your "frequency". 
              When you edit these, your mentor's subsequent advice will immediately adjust to the new context. 
              Be radical with your honesty here—the more accurate the Foundation, the more piercing the guidance.
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedPerson && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPerson(null)}
              className="absolute inset-0 bg-natural-heading/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 md:p-12 space-y-8">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted">Connection Detail</h3>
                    <p className="text-xl serif italic text-natural-heading">
                      {selectedPerson.id === "new" ? "New Perspective" : "Update Connection"}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedPerson(null)}
                    className="p-2 hover:bg-natural-sub rounded-full transition-colors"
                  >
                    <X size={20} className="text-natural-muted" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Name field */}
                  <div className="space-y-2">
                    <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Full Name / Identity</label>
                    <input 
                      type="text" 
                      className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay serif text-lg text-natural-heading"
                      value={selectedPerson.name}
                      onChange={e => setSelectedPerson({...selectedPerson, name: e.target.value})}
                      placeholder="e.g. Marcus Aurelius"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Tag selection */}
                    <div className="space-y-2">
                      <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Tapestry Role</label>
                      <select 
                        className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-sm"
                        value={selectedPerson.tag}
                        onChange={e => setSelectedPerson({...selectedPerson, tag: e.target.value as PersonTag})}
                      >
                        <option value="family">Family</option>
                        <option value="friend">Friend</option>
                        <option value="acquaintance">Acquaintance</option>
                      </select>
                    </div>

                    {/* Years Known */}
                    <div className="space-y-2">
                      <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Years Known</label>
                      <input 
                        type="number" 
                        className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-sm"
                        value={selectedPerson.yearsKnown}
                        onChange={e => setSelectedPerson({...selectedPerson, yearsKnown: parseInt(e.target.value) || 0})}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Frequency */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Frequency</label>
                        <span className="text-[10px] font-mono text-natural-clay">{selectedPerson.frequency}/10</span>
                      </div>
                      <input 
                        type="range" min="1" max="10"
                        className="w-full accent-natural-clay"
                        value={selectedPerson.frequency}
                        onChange={e => setSelectedPerson({...selectedPerson, frequency: parseInt(e.target.value)})}
                      />
                    </div>

                    {/* Importance */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Importance</label>
                        <span className="text-[10px] font-mono text-natural-sage">{selectedPerson.importance}/10</span>
                      </div>
                      <input 
                        type="range" min="1" max="10"
                        className="w-full accent-natural-sage"
                        value={selectedPerson.importance}
                        onChange={e => setSelectedPerson({...selectedPerson, importance: parseInt(e.target.value)})}
                      />
                    </div>
                  </div>

                  {/* Context */}
                  <div className="space-y-2">
                    <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Context / Bond Nature</label>
                    <textarea 
                      className="w-full bg-natural-sub border border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-xs h-20 resize-none italic"
                      placeholder="What is the nature of this connection? What do they represent in your tapestry?"
                      value={selectedPerson.context}
                      onChange={e => setSelectedPerson({...selectedPerson, context: e.target.value})}
                    />
                  </div>

                  {/* Role in Life */}
                  <div className="space-y-2">
                    <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Life Role (e.g. Mentor, Rival, Anchor)</label>
                    <input 
                      type="text" 
                      className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-xs"
                      value={selectedPerson.roleInLife || ""}
                      onChange={e => setSelectedPerson({...selectedPerson, roleInLife: e.target.value})}
                      placeholder="Their specific archetype in your journey"
                    />
                  </div>

                  {selectedPerson.tag === "family" && (
                    <div className="space-y-2">
                      <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Specific Family Role</label>
                      <input 
                        type="text" 
                        className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-xs"
                        value={selectedPerson.familyRole || ""}
                        onChange={e => setSelectedPerson({...selectedPerson, familyRole: e.target.value})}
                        placeholder="e.g. Elder Brother, Maternal Aunt"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Relationship Intent / Goal</label>
                    <input 
                      type="text" 
                      className="w-full bg-natural-sub border-b border-natural-border px-4 py-3 rounded-xl focus:outline-none focus:border-natural-clay text-xs"
                      value={selectedPerson.relationshipGoals || ""}
                      onChange={e => setSelectedPerson({...selectedPerson, relationshipGoals: e.target.value})}
                      placeholder="e.g. Deepen trust, Rebuild bridge"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    onClick={() => {
                      if (!selectedPerson.name.trim()) return;
                      
                      if (selectedPerson.id === "new") {
                        const { id, ...newP } = selectedPerson;
                        const added = socialService.addPerson(newP);
                        setPeople(prev => [...prev, added]);
                      } else {
                        socialService.updatePerson(selectedPerson.id, selectedPerson);
                        setPeople(prev => prev.map(p => p.id === selectedPerson.id ? selectedPerson : p));
                      }
                      setSelectedPerson(null);
                    }}
                    className="flex-1 bg-natural-heading text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:brightness-110 shadow-xl"
                  >
                    Seal Connection
                  </button>
                  <button 
                    onClick={() => setSelectedPerson(null)}
                    className="px-8 bg-natural-sub text-natural-muted py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-natural-border transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
