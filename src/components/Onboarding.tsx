import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, 
  Target, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Compass,
  Heart,
  BookOpen,
  Plus,
  Trash2,
  Moon,
  Sun,
  Activity,
  Award
} from "lucide-react";
import { memoryService } from "../services/memoryService";
import { Child, Role } from "../types";

interface OnboardingProps {
  onComplete: () => void;
}

// Visual layout categories for step tracking
const STEPS = [
  { id: "welcome", title: "Begin the Journey" },
  { id: "identity", title: "Identity Anchor" },
  { id: "rhythms", title: "Life Rhythms" },
  { id: "relationships", title: "Social Landscape" },
  { id: "vision", title: "North Star & Legacy" },
  { id: "wisdom", title: "Philosophical Echoes" },
  { id: "finish", title: "Attunement Complete" }
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);

  // Demographics / Identity State
  const [age, setAge] = useState("");
  const [profession, setProfession] = useState("");
  const [location, setLocation] = useState("");
  const [personalityType, setPersonalityType] = useState("");

  // Lifestyle & Energy State
  const [coreValues, setCoreValues] = useState("");
  const [energyCycles, setEnergyCycles] = useState("");
  const [sleepHabits, setSleepHabits] = useState("");
  const [dietaryPreferences, setDietaryPreferences] = useState("");

  // Relationship & Family State
  const [relationship, setRelationship] = useState("Single");
  const [spouseName, setSpouseName] = useState("");
  const [spouseRole, setSpouseRole] = useState("");
  const [hasChildren, setHasChildren] = useState(false);
  const [childrenCount, setChildrenCount] = useState("");
  const [childrenList, setChildrenList] = useState<Child[]>([]);

  // Core Vision State
  const [missionStatement, setMissionStatement] = useState("");
  const [visionShort, setVisionShort] = useState("");
  const [visionLong, setVisionLong] = useState("");

  // Wisdom & Influences State
  const [influences, setInfluences] = useState("");

  const step = STEPS[currentStep];

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      finalize();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const addChildRow = () => {
    setChildrenList([...childrenList, { name: "", age: "" }]);
    const currentCountValue = parseInt(childrenCount) || 0;
    setChildrenCount((currentCountValue + 1).toString());
  };

  const removeChildRow = (index: number) => {
    const updated = childrenList.filter((_, idx) => idx !== index);
    setChildrenList(updated);
    if (updated.length > 0) {
      setChildrenCount(updated.length.toString());
    } else {
      setChildrenCount("");
    }
  };

  const updateChildField = (index: number, field: "name" | "age", value: string) => {
    const updated = [...childrenList];
    updated[index][field] = value;
    setChildrenList(updated);
  };

  const finalize = () => {
    try {
      // 1. Compile demographic / profile state matching UserProfile schema string
      const socialString = relationship !== "Single" && spouseName
        ? `${spouseName} (spouse, ${spouseRole || "Partner"}, Anchor Partner)`
        : "";

      // Construct beautifully structured smart roles matching user answers
      const defaultRoles: Role[] = [];
      if (profession) {
        defaultRoles.push({
          id: Math.random().toString(36).substr(2, 9),
          title: "Professional",
          statement: `To build and excel with high integrity as a ${profession}.`,
          icon: "Briefcase",
          priorities: ["Cultivate clean focus", "Drive impactful contributions"]
        });
      }
      if (relationship !== "Single") {
        defaultRoles.push({
          id: Math.random().toString(36).substr(2, 9),
          title: "Partner",
          statement: spouseName 
            ? `To support, grow alongside, and nurture my alignment with ${spouseName}.` 
            : `To support and build an aligned life structure with my partner.`,
          icon: "Heart",
          priorities: ["Schedule high-presence quality time", "Maintain honest & clear communication"]
        });
      }
      if (hasChildren && childrenList.length > 0) {
        defaultRoles.push({
          id: Math.random().toString(36).substr(2, 9),
          title: "Parent",
          statement: `To model wisdom, patience, and love for my children: ${childrenList.map(c => c.name || "Child").join(", ")}.`,
          icon: "Sparkles",
          priorities: ["Prioritize playful attention", "Teach deliberate life fundamentals"]
        });
      }
      // General Core Self-management Role
      defaultRoles.push({
        id: Math.random().toString(36).substr(2, 9),
        title: "Self Mastery",
        statement: `To sustain full vitality, alignment, and calm perspective through daily rhythms.`,
        icon: "User",
        priorities: ["Anchor mind in self-reflection", "Honour organic sleep and energy shifts"]
      });

      const personalContent = `Age: ${age || ""}\nProfession: ${profession || ""}\nLocation: ${location || ""}\nRelationship: ${relationship || ""}\nSpouseName: ${spouseName || ""}\nSpouseRole: ${spouseRole || ""}\nHasChildren: ${hasChildren || false}\nChildrenCount: ${childrenCount || ""}\nChildrenList: ${JSON.stringify(childrenList)}\nRoles: ${JSON.stringify(defaultRoles)}\nMissionStatement: ${missionStatement || ""}\nVisionShort: ${visionShort || ""}\nVisionLong: ${visionLong || ""}\nCoreValues: ${coreValues || ""}\nDietaryPreferences: ${dietaryPreferences || ""}\nSleepHabits: ${sleepHabits || ""}\nEnergyCycles: ${energyCycles || ""}\nSocialLandscape: ${socialString}\n\n[HISTORY]\n[EARLY_LIFE]\n\n\n[RECENT_EVENTS]\n[]`;

      // Find if we already have it first to prevent duplicates
      const memories = memoryService.getMemories();
      const personalId = memories.find(m => m.category === "personal" && (m.subCategory === "Profile" || (m.content.includes("Age:") && !m.tags?.includes("habit"))))?.id;

      if (personalId) {
        memoryService.upsertMemory(personalId, personalContent, "personal", undefined, ["profile"], "Profile");
      } else {
        memoryService.saveMemory(personalContent, "personal", ["profile"], "Profile");
      }

      // 2. Save individual influences to legacy wisdom section if written
      if (influences.trim()) {
        memoryService.saveMemory(`Onboarding Echoes & Influences: ${influences}`, "wisdom", ["inspiration", "books"]);
      }

      // Target legacy key settings
      localStorage.setItem("pathfinder_onboarding_completed", "true");
      onComplete();
    } catch (err) {
      console.error("Failed to complete onboarding synchronization:", err);
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-natural-bg/95 backdrop-blur shadow-2xl flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-[40px] shadow-2xl shadow-natural-heading/10 border border-natural-border overflow-hidden flex flex-col relative max-h-[90vh] h-[720px] md:h-[780px]">
        
        {/* Progress bar tracking dynamic stages */}
        <div className="absolute top-0 left-0 right-0 h-1.5 flex gap-1 z-10">
          {STEPS.map((_, idx) => (
            <div 
              key={idx}
              className={`flex-1 transition-all duration-500 ${idx <= currentStep ? "bg-natural-sage" : "bg-natural-sub"}`}
            />
          ))}
        </div>

        {/* Dynamic step wrapper */}
        <div className="flex-1 overflow-y-auto p-8 sm:p-12 focus:outline-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              
              {/* STAGE 0: Welcome Display */}
              {step.id === "welcome" && (
                <div className="space-y-8 py-4 text-center">
                  <div className="w-20 h-20 bg-natural-sage/10 text-natural-sage rounded-full flex items-center justify-center mx-auto animate-spin-slow">
                    <Compass size={36} />
                  </div>
                  <div className="space-y-4 max-w-md mx-auto">
                    <h2 className="text-3xl sm:text-4xl serif text-natural-heading">Every crossroad is an invitation to choose.</h2>
                    <p className="text-sm text-natural-muted leading-relaxed font-sans mt-2">
                       Pathfinder is your quiet workspace for deliberate choices, intentional living, and personal philosophy.
                    </p>
                    <p className="text-xs text-natural-muted italic">
                      Let's set up your foundational "Identity Vault" profile step-by-step so your mentor is beautifully calibrated to your presence.
                    </p>
                  </div>
                  <div className="p-6 bg-natural-sub/30 rounded-2xl max-w-md mx-auto border border-natural-border/30">
                    <p className="text-[10px] uppercase font-black tracking-widest text-natural-muted">Commitment to Privacy</p>
                    <p className="text-[10px] text-natural-muted/80 mt-1">All details are stored solely inside your local system vault. Pathfinder is entirely private.</p>
                  </div>
                </div>
              )}

              {/* STAGE 1: Profile Demographics */}
              {step.id === "identity" && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-natural-clay/10 text-natural-clay rounded-xl flex items-center justify-center shrink-0">
                      <User size={20} />
                    </div>
                    <div>
                      <h2 className="text-2xl serif text-natural-heading">Who are you today?</h2>
                      <p className="text-xs text-natural-muted font-sans">Anchoring your primary context so Pathfinder addresses you correctly.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="age">Age</label>
                      <input 
                        id="age"
                        type="text" 
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="e.g. 34" 
                        className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="profession">Profession or Focus</label>
                      <input 
                        id="profession"
                        type="text" 
                        value={profession}
                        onChange={(e) => setProfession(e.target.value)}
                        placeholder="e.g. Architect, Student, parent" 
                        className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="location">Current Location</label>
                      <input 
                        id="location"
                        type="text" 
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Chicago, IL" 
                        className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="personality">Personality Type or Character</label>
                      <input 
                        id="personality"
                        type="text" 
                        value={personalityType}
                        onChange={(e) => setPersonalityType(e.target.value)}
                        placeholder="e.g. INTJ, Reflective thinker, Builder" 
                        className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-3 rounded-xl transition-all text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STAGE 2: Core Rhythms & Lifestyle */}
              {step.id === "rhythms" && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-natural-sage/10 text-natural-sage rounded-xl flex items-center justify-center shrink-0">
                      <Activity size={20} />
                    </div>
                    <div>
                      <h2 className="text-2xl serif text-natural-heading">Life Rhythms & Values</h2>
                      <p className="text-xs text-natural-muted">Calibrating your energy, habits, and guiding elements.</p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="coreValues">Core Guiding Values</label>
                      <textarea 
                        id="coreValues"
                        value={coreValues}
                        onChange={(e) => setCoreValues(e.target.value)}
                        placeholder="e.g. Deliberation, Freedom, Mental Clarity, Family, Mastery..." 
                        rows={2}
                        className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-4 rounded-2xl transition-all text-xs focus:outline-none resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-natural-muted">Energy Window</span>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { id: "Morning Lark", label: "Morning Lark", icon: <Sun size={12} /> },
                            { id: "Night Owl", label: "Night Owl", icon: <Moon size={12} /> },
                            { id: "Fluid Wave", label: "Fluid Rhythms", icon: <Activity size={12} /> }
                          ].map(opt => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setEnergyCycles(opt.id)}
                              className={`flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-xl transition-all border ${
                                energyCycles === opt.id 
                                  ? "bg-natural-heading text-white border-transparent shadow shadow-natural-heading/10" 
                                  : "bg-natural-sub/30 text-natural-text border-transparent hover:border-natural-border/30 hover:bg-natural-sub"
                              }`}
                            >
                              {opt.icon}
                              <span>{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="sleepHabits">Sleep Pattern Description</label>
                        <input 
                          id="sleepHabits"
                          type="text" 
                          value={sleepHabits}
                          onChange={(e) => setSleepHabits(e.target.value)}
                          placeholder="e.g. 7-8 hours, deep rest; light sleeper" 
                          className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-2.5 rounded-xl transition-all text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="dietary">Dietary / Body Fuel Preferences</label>
                      <input 
                        id="dietary"
                        type="text" 
                        value={dietaryPreferences}
                        onChange={(e) => setDietaryPreferences(e.target.value)}
                        placeholder="e.g. Plant-leaning, whole foods; intuitive eating" 
                        className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 px-4 py-2.5 rounded-xl transition-all text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STAGE 3: Relationships & Social Circle */}
              {step.id === "relationships" && (
                <div className="space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-natural-clay/10 text-natural-clay rounded-xl flex items-center justify-center shrink-0">
                      <Heart size={20} />
                    </div>
                    <div>
                      <h2 className="text-2xl serif text-natural-heading">Social Landscape</h2>
                      <p className="text-xs text-natural-muted">Aligning the coordinates of your partners, family, and loved ones.</p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-1">
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-natural-muted">Relationship Status</span>
                      <div className="flex flex-wrap gap-1.5">
                        {["Single", "In a Relationship", "Married", "Divorced", "Family Focus"].map(opt => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setRelationship(opt)}
                            className={`text-xs px-3.5 py-1.5 rounded-xl transition-all border ${
                              relationship === opt 
                                ? "bg-natural-heading text-white border-transparent shadow shadow-natural-heading/10" 
                                : "bg-natural-sub/30 text-natural-text border-transparent hover:border-natural-border/30 hover:bg-natural-sub"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Conditional Spouse fields */}
                    {relationship !== "Single" && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-natural-sub/20 rounded-2xl border border-natural-border/20"
                      >
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="spouseName">Partner's Name</label>
                          <input 
                            id="spouseName"
                            type="text" 
                            value={spouseName}
                            onChange={(e) => setSpouseName(e.target.value)}
                            placeholder="e.g. Clara" 
                            className="w-full bg-white border border-natural-border/30 focus:border-natural-sage/50 px-4 py-2.5 rounded-xl transition-all text-xs focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="spouseRole">Their Role / Vibe in Your Growth</label>
                          <input 
                            id="spouseRole"
                            type="text" 
                            value={spouseRole}
                            onChange={(e) => setSpouseRole(e.target.value)}
                            placeholder="e.g. Secure Anchor, Fellow Dreamer" 
                            className="w-full bg-white border border-natural-border/30 focus:border-natural-sage/50 px-4 py-2.5 rounded-xl transition-all text-xs focus:outline-none"
                          />
                        </div>
                      </motion.div>
                    )}

                    {/* Children Toggle and Dynamic CRUD */}
                    <div className="space-y-3 border-t border-natural-border/25 pt-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-natural-heading">Do you have children?</span>
                          <p className="text-[10px] text-natural-muted">Helpful for mapping dependents and life roles.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setHasChildren(!hasChildren);
                            if(!hasChildren && childrenList.length === 0) {
                              setChildrenList([{ name: "", age: "" }]);
                              setChildrenCount("1");
                            } else if (hasChildren) {
                              setChildrenList([]);
                              setChildrenCount("");
                            }
                          }}
                          className={`flex items-center gap-2 text-xs px-4 py-2 rounded-xl border font-bold transition-all ${
                            hasChildren 
                              ? "bg-natural-sage text-white border-transparent" 
                              : "bg-natural-sub/30 text-natural-muted border-transparent hover:bg-natural-sub"
                          }`}
                        >
                          {hasChildren ? "Yes" : "No"}
                        </button>
                      </div>

                      {hasChildren && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="space-y-3 p-4 bg-natural-sub/10 rounded-2xl border border-natural-border/30"
                        >
                          <div className="flex justify-between items-center pb-2 border-b border-natural-border/20">
                            <span className="text-[10px] font-black uppercase tracking-widest text-natural-muted">Children List Archive</span>
                            <button 
                              type="button"
                              onClick={addChildRow}
                              className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest bg-white border border-natural-border/30 text-natural-heading px-2.5 py-1 rounded-lg hover:bg-natural-sub transition-colors"
                            >
                              <Plus size={10} /> Add Child
                            </button>
                          </div>

                          <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                            {childrenList.map((child, index) => (
                              <div key={index} className="flex gap-2 items-center">
                                <span className="text-[9px] font-bold text-natural-muted w-4">{index + 1}.</span>
                                <input 
                                  type="text" 
                                  value={child.name}
                                  onChange={(e) => updateChildField(index, "name", e.target.value)}
                                  placeholder="Child's Name" 
                                  className="flex-1 bg-white border border-natural-border/20 focus:border-natural-sage/50 px-3 py-2 rounded-xl transition-all text-xs focus:outline-none"
                                />
                                <input 
                                  type="text" 
                                  value={child.age}
                                  onChange={(e) => updateChildField(index, "age", e.target.value)}
                                  placeholder="Age" 
                                  className="w-14 bg-white border border-natural-border/20 focus:border-natural-sage/50 px-2 py-2 rounded-xl transition-all text-xs text-center focus:outline-none"
                                />
                                <button 
                                  type="button"
                                  onClick={() => removeChildRow(index)}
                                  className="p-2 border border-red-500/10 hover:border-red-500/35 text-natural-muted hover:text-red-500 hover:bg-red-50/10 rounded-xl transition-all"
                                  title="Remove line"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </div>

                  </div>
                </div>
              )}

              {/* STAGE 4: Core Mission & Vision */}
              {step.id === "vision" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-natural-sage/10 text-natural-sage rounded-xl flex items-center justify-center shrink-0">
                      <Target size={20} />
                    </div>
                    <div>
                      <h2 className="text-2xl serif text-natural-heading">North Star & Horizons</h2>
                      <p className="text-xs text-natural-muted">Defining your current chapter mission and vision targets.</p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="mission">Current Mission Statement</label>
                      <span className="text-[9px] text-natural-muted block mb-1">A simple, powerful sentence defining what this current life chapter is for.</span>
                      <textarea 
                        id="mission"
                        value={missionStatement}
                        onChange={(e) => setMissionStatement(e.target.value)}
                        placeholder="e.g. To architect secure independence, support my household's baseline vitality, and remain continuously curious." 
                        rows={2}
                        className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-4 rounded-2xl transition-all text-xs focus:outline-none resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="visionShort">Short-term Goal (6-12 Months)</label>
                        <span className="text-[8px] text-natural-muted block mb-1">Your core, actionable milestone.</span>
                        <textarea 
                          id="visionShort"
                          value={visionShort}
                          onChange={(e) => setVisionShort(e.target.value)}
                          placeholder="e.g. Build out a consistent 4-day workout cadence, complete technical transition project, establish savings baseline..." 
                          rows={3}
                          className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-3 rounded-2xl transition-all text-xs focus:outline-none resize-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="visionLong">Long-term Vision (10 Years)</label>
                        <span className="text-[8px] text-natural-muted block mb-1">Your ultimate legacy or lifestyle goal.</span>
                        <textarea 
                          id="visionLong"
                          value={visionLong}
                          onChange={(e) => setVisionLong(e.target.value)}
                          placeholder="e.g. Launching an independent design collective, cultivating a remote off-grid homestead, lecturing incoming builders..." 
                          rows={3}
                          className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-3 rounded-2xl transition-all text-xs focus:outline-none resize-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STAGE 5: Philosophical Influences */}
              {step.id === "wisdom" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-natural-clay/10 text-natural-clay rounded-xl flex items-center justify-center shrink-0">
                      <BookOpen size={20} />
                    </div>
                    <div>
                      <h2 className="text-2xl serif text-natural-heading">Philosophical Echoes</h2>
                      <p className="text-xs text-natural-muted">Which thinkers, essays, or codes of conduct anchor your philosophy?</p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-natural-muted" htmlFor="influences">Influences & Guides</label>
                    <textarea 
                      id="influences"
                      value={influences}
                      onChange={(e) => setInfluences(e.target.value)}
                      placeholder="e.g. Marcus Aurelius' Meditations, Stoicism, Peter Drucker’s essays, my grandmother’s quiet persistence—the simple daily codes that shape how I respond to conflict." 
                      rows={5}
                      className="w-full bg-natural-sub/50 border border-transparent focus:border-natural-sage/50 p-5 rounded-3xl transition-all text-sm focus:outline-none resize-none"
                    />
                    <p className="text-[9px] text-natural-muted italic">This anchors inside your Wisdom Vault memories, allowing Pathfinder to reference these ideas in guidance.</p>
                  </div>
                </div>
              )}

              {/* STAGE 6: Attunement Complete */}
              {step.id === "finish" && (
                <div className="space-y-8 py-4 text-center">
                  <div className="w-20 h-20 bg-natural-sage/10 text-natural-sage rounded-full flex items-center justify-center mx-auto animate-pulse">
                    <Check size={36} />
                  </div>
                  <div className="space-y-3 max-w-md mx-auto">
                    <h2 className="text-3xl serif text-natural-heading">Grounding Completed.</h2>
                    <p className="text-sm text-natural-muted leading-relaxed font-sans">
                      Your "Identity Vault" is now calibrated with your core parameters, default roles, energy cycles, and life goals.
                    </p>
                    <p className="text-xs text-natural-muted italic">
                      Pathfinder has captured your frequency and is fully prepared to provide tailored, private reflections based on your foundational values.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto pt-2">
                    <div className="p-3.5 bg-natural-sub/30 rounded-2xl border border-natural-border/30 text-center">
                      <span className="text-[8px] font-black uppercase tracking-widest text-natural-muted block">Profile Status</span>
                      <span className="text-xs font-bold text-natural-heading block mt-0.5">Calibrated</span>
                    </div>
                    <div className="p-3.5 bg-natural-sub/30 rounded-2xl border border-natural-border/30 text-center">
                      <span className="text-[8px] font-black uppercase tracking-widest text-natural-muted block">Generated Roles</span>
                      <span className="text-xs font-bold text-natural-heading block mt-0.5">Anchored</span>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Action Bar / Navigation */}
        <div className="p-6 border-t border-natural-border bg-natural-sub/10 flex justify-between items-center z-10 shrink-0">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 0}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-natural-muted hover:text-natural-heading transition-colors disabled:opacity-0"
          >
            <ArrowLeft size={14} /> Back
          </button>

          <div className="text-[10px] font-black uppercase tracking-widest text-natural-muted select-none">
            {currentStep + 1} of {STEPS.length}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-2 bg-natural-heading text-white px-7 py-3 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-natural-heading/10 hover:bg-natural-text transition-all hover:scale-[1.03] active:scale-95"
          >
            {currentStep === STEPS.length - 1 ? "Enter Crossroads" : "Continue"} <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
