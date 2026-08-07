import React, { useState, useEffect, useRef, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, CheckCircle2, Download, Upload, Trash2, HardDrive, Smartphone, RefreshCw, Sparkles } from "lucide-react";
import { useProfileData } from "../hooks/useProfileData";
import { memoryService } from "../services/memoryService";
import { socialService, Person } from "../services/socialService";
import { useUpdateChecker } from "../hooks/useUpdateChecker";
import { AckContext } from "../App";
import CoreIdentityTab from "./UserProfileTabs/CoreIdentityTab";
import MissionTab from "./UserProfileTabs/MissionTab";
import RolesTab from "./UserProfileTabs/RolesTab";
import ChronicleTab from "./UserProfileTabs/ChronicleTab";
import SocialTab from "./UserProfileTabs/SocialTab";

export default function UserProfile() {
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const {
    demographics, setDemographics,
    childrenList, setChildrenList,
    roles, setRoles,
    missionStatement, setMissionStatement,
    vision, setVision,
    people, setPeople,
    earlyLife, setEarlyLife,
    recentEvents, setRecentEvents,
    loadProfileData
  } = useProfileData();
  
  const [activeTab, setActiveTab] = useState<'individual' | 'roles' | 'social' | 'chronicle' | 'mission'>('individual');
  
  const [personalError, setPersonalError] = useState<string | null>(null);
  const [missionError, setMissionError] = useState<string | null>(null);
  const [demographicsError, setDemographicsError] = useState<string | null>(null);
  
  const [isEditingDemographics, setIsEditingDemographics] = useState(false);
  const [isEditingRelationships, setIsEditingRelationships] = useState(false);
  const [isEditingChronicle, setIsEditingChronicle] = useState(false);
  const [isEditingMission, setIsEditingMission] = useState(false);
  const [isEditingRoles, setIsEditingRoles] = useState(false);
  const [showLeftScroll, setShowLeftScroll] = useState(false);
  const [showRightScroll, setShowRightScroll] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  const triggerAck = useContext(AckContext);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { manifest, isChecking, hasUpdate, checkNow, markInstalled } = useUpdateChecker();

  const handleExport = () => {
    const data = {
      memories: localStorage.getItem("pathfinder_memories"),
      people: localStorage.getItem("pathfinder_social_circle"),
      history: localStorage.getItem("pathfinder_session_history"),
      activeSession: localStorage.getItem("pathfinder_active_session"),
      insights: localStorage.getItem("pathfinder_daily_insights")
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pathfinder_identity_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerAck("system", "supportive");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.memories) localStorage.setItem("pathfinder_memories", data.memories);
        if (data.people) localStorage.setItem("pathfinder_social_circle", data.people);
        if (data.history) localStorage.setItem("pathfinder_session_history", data.history);
        if (data.activeSession) localStorage.setItem("pathfinder_active_session", data.activeSession);
        if (data.insights) localStorage.setItem("pathfinder_daily_insights", data.insights);
        
        triggerAck("system", "supportive");
        setTimeout(() => window.location.reload(), 1000);
      } catch (err) {
        console.error("Invalid backup file", err);
        alert("Failed to parse the backup file. It might be corrupted.");
      }
    };
    reader.readAsText(file);
  };

  const handleFactoryReset = () => {
    if (window.confirm("WARNING: This will permanently delete your entire Identity Vault, memories, and chat history. Are you absolutely sure?")) {
      localStorage.removeItem("pathfinder_memories");
      localStorage.removeItem("pathfinder_social_circle");
      localStorage.removeItem("pathfinder_session_history");
      localStorage.removeItem("pathfinder_active_session");
      localStorage.removeItem("pathfinder_daily_insights");
      localStorage.removeItem("pathfinder_onboarding_completed");
      localStorage.removeItem("pathfinder_last_checkin_date");
      localStorage.removeItem("pathfinder_checkin_skip_count");
      localStorage.removeItem("pathfinder_checkin_disabled");
      window.location.reload();
    }
  };

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeftScroll(scrollLeft > 10);
      setShowRightScroll(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    // Initial scroll check
    setTimeout(() => {
      checkScroll();
    }, 100);

    window.addEventListener('resize', checkScroll);
    return () => {
      window.removeEventListener('resize', checkScroll);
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
    <div className="space-y-8 md:space-y-16 pb-12 md:pb-24">
      <header className="space-y-4 md:space-y-6 pt-2 md:pt-4 pb-6 md:pb-12 relative flex justify-between items-start">
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-natural-border opacity-20" />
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
            className="flex items-center gap-1 bg-white/40 p-1 rounded-full w-full max-w-full overflow-x-auto no-scrollbar scroll-smooth shadow-[0_4px_20px_rgba(0,0,0,0.02)]"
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
                {tab === 'individual' ? 'Core Identity' : tab === 'roles' ? 'Core Roles' : tab === 'social' ? 'Inner Circle' : tab === 'chronicle' ? 'Chronicle' : 'Vision'}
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
              <CoreIdentityTab
                demographics={demographics}
                setDemographics={setDemographics}
                isEditingDemographics={isEditingDemographics}
                setIsEditingDemographics={setIsEditingDemographics}
                earlyLife={earlyLife}
                setEarlyLife={setEarlyLife}
                handleSave={handleSave}
                isSaving={isSaving}
                demographicsError={demographicsError}
              />
            )}

            {activeTab === 'mission' && (
              <MissionTab
                missionStatement={missionStatement}
                setMissionStatement={setMissionStatement}
                vision={vision}
                setVision={setVision}
                isEditingMission={isEditingMission}
                setIsEditingMission={setIsEditingMission}
                handleSave={handleSave}
                missionError={missionError}
              />
            )}

            {activeTab === 'roles' && (
              <RolesTab
                roles={roles}
                setRoles={setRoles}
                isEditingRoles={isEditingRoles}
                setIsEditingRoles={setIsEditingRoles}
                handleSave={handleSave}
                isSaving={isSaving}
              />
            )}

            {activeTab === 'chronicle' && (
              <ChronicleTab
                earlyLife={earlyLife}
                setEarlyLife={setEarlyLife}
                recentEvents={recentEvents}
                setRecentEvents={setRecentEvents}
                isEditingChronicle={isEditingChronicle}
                setIsEditingChronicle={setIsEditingChronicle}
                handleSave={handleSave}
                isSaving={isSaving}
                personalError={personalError}
              />
            )}

            {activeTab === 'social' && (
              <SocialTab
                demographics={demographics}
                setDemographics={setDemographics}
                childrenList={childrenList}
                setChildrenList={setChildrenList}
                people={people}
                setPeople={setPeople}
                isEditingRelationships={isEditingRelationships}
                setIsEditingRelationships={setIsEditingRelationships}
                handleSave={handleSave}
                isSaving={isSaving}
                addChild={addChild}
                removeChild={removeChild}
                updateChild={updateChild}
              />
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
        <div className="bg-natural-sub/20 p-8 rounded-[40px] flex gap-6">
          <div className="hidden md:block p-4 bg-white rounded-full self-start shadow-sm">
            <Shield className="text-natural-muted" size={24} />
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

      {/* Android Application & APK Update Engine */}
      <div className="pt-8 space-y-6">
        <h4 className="text-[10px] uppercase font-black tracking-[0.2em] text-emerald-800 border-b border-emerald-900/10 pb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5"><Smartphone size={13} /> Android App & Continuous Release System</span>
          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">Android & Motorola Ready</span>
        </h4>

        {/* Motorola / Android Native PWA & Capacitor Export Section */}
        <div className="bg-emerald-900/10 p-5 rounded-2xl border border-emerald-800/20 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-emerald-700" />
            <h5 className="text-xs font-bold text-natural-heading">Android Native Integration (Motorola XT2513V)</h5>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="bg-white/60 p-4 rounded-xl border border-emerald-900/10 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">Method 1: Google WebAPK (Instant)</span>
              <p className="text-[11px] text-natural-muted leading-relaxed">
                Instantly generates a native Android app on your Motorola via Google Play Services:
              </p>
              <ol className="text-[11px] text-natural-muted space-y-1 pl-4 list-decimal">
                <li>Open Pathfinder in <strong>Chrome</strong> on your Motorola XT2513V.</li>
                <li>Tap <strong>⋮ (Menu)</strong> in top right.</li>
                <li>Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</li>
              </ol>
            </div>

            <div className="bg-white/60 p-4 rounded-xl border border-emerald-900/10 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">Method 2: Capacitor Native APK Build</span>
              <p className="text-[11px] text-natural-muted leading-relaxed">
                We've configured <code>@capacitor/android</code> and <code>capacitor.config.json</code> in this repository:
              </p>
              <ul className="text-[11px] text-natural-muted space-y-1 pl-4 list-disc">
                <li>Export project via <strong>Settings &gt; Export to GitHub / ZIP</strong>.</li>
                <li>Run <code>npx cap add android</code> &amp; <code>npx cap open android</code> to compile native APK in Android Studio.</li>
              </ul>
            </div>
          </div>

          <p className="text-[11px] text-emerald-800 font-medium italic">
            Both pathways produce a standalone, full-screen Android app with your custom launcher icon, offline persistence, and native window handling on your Motorola device.
          </p>
        </div>

        <div className="bg-emerald-900/5 p-6 md:p-8 rounded-[2rem] border border-emerald-900/10 flex flex-col md:flex-row gap-6 justify-between items-center">
          <div className="space-y-2 text-center md:text-left flex-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <h5 className="text-sm font-bold text-natural-heading serif italic">Pathfinder Release Package Archive</h5>
              {hasUpdate && (
                <span className="text-[10px] bg-emerald-700 text-white font-bold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                  New Build Ready
                </span>
              )}
            </div>
            <p className="text-xs text-natural-muted leading-relaxed max-w-sm mx-auto md:mx-0">
              {manifest ? (
                <>Version {manifest.version} • Built {new Date(manifest.buildTime).toLocaleDateString()} at {new Date(manifest.buildTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {(manifest.sizeBytes / (1024 * 1024)).toFixed(2)} MB</>
              ) : (
                "Full web distribution archive packaged with Android metadata manifest."
              )}
            </p>
            {manifest?.sha256 && (
              <p className="text-[10px] font-mono text-natural-muted/60 truncate max-w-xs mx-auto md:mx-0">
                SHA256: {manifest.sha256.substring(0, 20)}...
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              onClick={() => checkNow()}
              disabled={isChecking}
              className="flex items-center gap-2 px-4 py-2 bg-white text-emerald-900 border border-emerald-800/20 rounded-full text-[10px] uppercase tracking-widest font-black hover:bg-emerald-50 transition-colors"
            >
              <RefreshCw size={12} className={isChecking ? "animate-spin" : ""} />
              {isChecking ? "Checking..." : "Check for Updates"}
            </button>

            <a
              href="/download/apk"
              download="pathfinder-release.apk"
              onClick={markInstalled}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700 text-white rounded-full text-[10px] uppercase tracking-widest font-black hover:bg-emerald-800 transition-colors shadow-sm"
              title="Download latest release archive package"
            >
              <Download size={14} /> Download Package Archive
            </a>
          </div>
        </div>
      </div>

      {/* Data Portability Section */}
      <div className="pt-8 space-y-6">
        <h4 className="text-[10px] uppercase font-black tracking-[0.2em] text-natural-clay border-b border-natural-border/30 pb-2 flex items-center justify-between">
          <span>Data Portability & Ownership</span>
          <HardDrive size={12} className="text-natural-muted/50" />
        </h4>
        <div className="bg-white/40 p-6 md:p-8 rounded-[2rem] border border-natural-border/30 flex flex-col md:flex-row gap-6 justify-between items-center">
          <div className="space-y-2 text-center md:text-left flex-1">
            <h5 className="text-sm font-bold text-natural-heading serif italic">Your data is entirely local.</h5>
            <p className="text-xs text-natural-muted leading-relaxed max-w-sm mx-auto md:mx-0">
              Your memories, identities, and chat history are stored in your browser. 
              Export them to create a backup, or move to another device.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-natural-heading text-white rounded-full text-[10px] uppercase tracking-widest font-black hover:scale-105 transition-transform"
            >
              <Download size={14} /> Export Backup
            </button>
            
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleImport} 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-white text-natural-heading border border-natural-border/40 rounded-full text-[10px] uppercase tracking-widest font-black hover:bg-natural-sub/30 transition-colors"
            >
              <Upload size={14} /> Restore
            </button>
            
            <button 
              onClick={handleFactoryReset}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-full text-[10px] uppercase tracking-widest font-black hover:bg-red-100 transition-colors ml-auto md:ml-4"
              title="Factory Reset"
            >
              <Trash2 size={14} /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
