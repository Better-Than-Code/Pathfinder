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
import { socialService } from "../services/socialService";
import { Child, Role } from "../types";
import { IdentityStep } from "./OnboardingSteps/IdentityStep";
import { RhythmsStep } from "./OnboardingSteps/RhythmsStep";
import { RelationshipsStep, InnerContact } from "./OnboardingSteps/RelationshipsStep";
import { MilestonesStep } from "./OnboardingSteps/MilestonesStep";
import { VisionStep } from "./OnboardingSteps/VisionStep";
import { WisdomStep } from "./OnboardingSteps/WisdomStep";

interface OnboardingProps {
  onComplete: () => void;
}

// Visual layout categories for step tracking
const STEPS = [
  { id: "welcome", title: "Begin the Journey" },
  { id: "identity", title: "Identity & Origin" },
  { id: "rhythms", title: "Life Rhythms" },
  { id: "relationships", title: "Social Landscape" },
  { id: "milestones", title: "Chronicle & Epochs" },
  { id: "vision", title: "North Star & Legacy" },
  { id: "wisdom", title: "Philosophical Echoes" },
  { id: "finish", title: "Attunement Complete" }
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);

  // Demographics / Identity State
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [profession, setProfession] = useState("");
  const [location, setLocation] = useState("");
  const [personalityType, setPersonalityType] = useState("");
  const [earlyLife, setEarlyLife] = useState("");

  // Lifestyle & Energy State
  const [coreValues, setCoreValues] = useState("");
  const [energyCycles, setEnergyCycles] = useState("Morning Lark");
  const [sleepHabits, setSleepHabits] = useState("");
  const [dietaryPreferences, setDietaryPreferences] = useState("");
  const [workoutRhythm, setWorkoutRhythm] = useState("");

  // Relationship & Family State
  const [relationship, setRelationship] = useState("Single");
  const [spouseName, setSpouseName] = useState("");
  const [spouseRole, setSpouseRole] = useState("");
  const [hasChildren, setHasChildren] = useState(false);
  const [childrenCount, setChildrenCount] = useState("");
  const [childrenList, setChildrenList] = useState<Child[]>([]);
  const [innerCircle, setInnerCircle] = useState<InnerContact[]>([]);

  // Chronicle & Epoch Milestone State
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneYear, setMilestoneYear] = useState("");
  const [milestoneDescription, setMilestoneDescription] = useState("");

  // Core Vision State
  const [missionStatement, setMissionStatement] = useState("");
  const [visionShort, setVisionShort] = useState("");
  const [visionLong, setVisionLong] = useState("");

  // Wisdom & Influences State
  const [influences, setInfluences] = useState("");
  const [dailyCode, setDailyCode] = useState("");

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

      // Construct recent events array if milestone provided
      const recentEvents = milestoneTitle ? [{
        id: Math.random().toString(36).substr(2, 9),
        date: milestoneYear || new Date().getFullYear().toString(),
        title: milestoneTitle,
        description: milestoneDescription
      }] : [];

      const personalContent = `Name: ${name || ""}\nAge: ${age || ""}\nProfession: ${profession || ""}\nLocation: ${location || ""}\nPersonalityType: ${personalityType || ""}\nRelationship: ${relationship || ""}\nSpouseName: ${spouseName || ""}\nSpouseRole: ${spouseRole || ""}\nHasChildren: ${hasChildren || false}\nChildrenCount: ${childrenCount || ""}\nChildrenList: ${JSON.stringify(childrenList)}\nRoles: ${JSON.stringify(defaultRoles)}\nMissionStatement: ${missionStatement || ""}\nVisionShort: ${visionShort || ""}\nVisionLong: ${visionLong || ""}\nCoreValues: ${coreValues || ""}\nDietaryPreferences: ${dietaryPreferences || ""}\nSleepHabits: ${sleepHabits || ""}\nEnergyCycles: ${energyCycles || ""}\nSocialLandscape: ${socialString}\n\n[HISTORY]\n[EARLY_LIFE]\n${earlyLife || ""}\n\n[RECENT_EVENTS]\n${JSON.stringify(recentEvents)}`;

      // Find if we already have it first to prevent duplicates
      const memories = memoryService.getMemories();
      const personalId = memories.find(m => 
        m.category === "personal" && 
        (m.subCategory === "Profile" || 
          (m.content.includes("Name:") && 
           m.content.includes("Age:") && 
           m.content.includes("Profession:") && 
           !m.tags?.includes("habit") && 
           !m.tags?.includes("social_matrix") && 
           !m.tags?.includes("family")))
      )?.id;

      if (personalId) {
        memoryService.upsertMemory(personalId, personalContent, "personal", undefined, ["profile"], "Profile");
      } else {
        memoryService.saveMemory(personalContent, "personal", ["profile"], "Profile");
      }

      // Seed individual Knowledge Vault memories across all categories:
      if (workoutRhythm || sleepHabits || dietaryPreferences) {
        memoryService.saveMemory(
          `Health & Vitality Rhythms: Energy Window - ${energyCycles || "Standard"}. Movement: ${workoutRhythm || "Not specified"}. Sleep: ${sleepHabits || "Not specified"}. Nutrition: ${dietaryPreferences || "Not specified"}.`,
          "journal",
          ["health", "rhythms"]
        );
      }

      if (milestoneTitle) {
        memoryService.saveMemory(
          `Defining Milestone (${milestoneYear || "Recent"}): ${milestoneTitle} — ${milestoneDescription}`,
          "lesson",
          ["milestones", "epoch"]
        );
      }

      if (visionShort || visionLong) {
        memoryService.saveMemory(
          `Horizons & Vision: Short-term Goal (6-12m): ${visionShort || "In progress"}. Long-term Legacy (10y): ${visionLong || "In progress"}.`,
          "goal",
          ["vision", "north-star"]
        );
      }

      if (coreValues || dailyCode) {
        memoryService.saveMemory(
          `Philosophical Core: Values — ${coreValues || "Integrity"}. Daily Rule — ${dailyCode || "Stay present."}`,
          "wisdom",
          ["values", "philosophy"]
        );
      }

      if (influences.trim()) {
        memoryService.saveMemory(
          `Influential Books & Literature: ${influences}`,
          "book",
          ["inspiration", "literature", "authors"]
        );
      }

      // Seed Social Circle using socialService
      if (relationship !== "Single" && spouseName.trim()) {
        socialService.addPerson({
          name: spouseName.trim(),
          tag: "family",
          yearsKnown: 5,
          frequency: 10,
          importance: 10,
          roleInLife: spouseRole || "Partner & Anchor",
          familyRole: "Spouse",
          context: "Partner defined during onboarding"
        });
      }

      innerCircle.forEach(person => {
        if (person.name.trim()) {
          socialService.addPerson({
            name: person.name.trim(),
            tag: person.tag,
            yearsKnown: 3,
            frequency: 7,
            importance: 8,
            roleInLife: person.roleInLife || "Inner circle confidant",
            context: "Added during onboarding"
          });
        }
      });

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
              key={`step-dot-${idx}`}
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

              {/* STAGE 1: Profile Demographics & Origin */}
              {step.id === "identity" && (
                <IdentityStep
                  name={name} setName={setName}
                  age={age} setAge={setAge}
                  profession={profession} setProfession={setProfession}
                  location={location} setLocation={setLocation}
                  personalityType={personalityType} setPersonalityType={setPersonalityType}
                  earlyLife={earlyLife} setEarlyLife={setEarlyLife}
                />
              )}

              {/* STAGE 2: Core Rhythms & Vitality */}
              {step.id === "rhythms" && (
                <RhythmsStep
                  coreValues={coreValues} setCoreValues={setCoreValues}
                  energyCycles={energyCycles} setEnergyCycles={setEnergyCycles}
                  sleepHabits={sleepHabits} setSleepHabits={setSleepHabits}
                  dietaryPreferences={dietaryPreferences} setDietaryPreferences={setDietaryPreferences}
                  workoutRhythm={workoutRhythm} setWorkoutRhythm={setWorkoutRhythm}
                />
              )}

              {/* STAGE 3: Relationships & Social Circle */}
              {step.id === "relationships" && (
                <RelationshipsStep 
                  relationship={relationship} setRelationship={setRelationship}
                  spouseName={spouseName} setSpouseName={setSpouseName}
                  spouseRole={spouseRole} setSpouseRole={setSpouseRole}
                  hasChildren={hasChildren} setHasChildren={setHasChildren}
                  childrenList={childrenList} setChildrenList={setChildrenList}
                  childrenCount={childrenCount} setChildrenCount={setChildrenCount}
                  innerCircle={innerCircle} setInnerCircle={setInnerCircle}
                />
              )}

              {/* STAGE 4: Chronicle & Defining Milestones */}
              {step.id === "milestones" && (
                <MilestonesStep
                  milestoneTitle={milestoneTitle} setMilestoneTitle={setMilestoneTitle}
                  milestoneYear={milestoneYear} setMilestoneYear={setMilestoneYear}
                  milestoneDescription={milestoneDescription} setMilestoneDescription={setMilestoneDescription}
                />
              )}

              {/* STAGE 5: Core Mission & Vision */}
              {step.id === "vision" && (
                <VisionStep
                  missionStatement={missionStatement} setMissionStatement={setMissionStatement}
                  visionShort={visionShort} setVisionShort={setVisionShort}
                  visionLong={visionLong} setVisionLong={setVisionLong}
                />
              )}

              {/* STAGE 6: Philosophical Influences & Wisdom */}
              {step.id === "wisdom" && (
                <WisdomStep
                  coreValues={coreValues} setCoreValues={setCoreValues}
                  influences={influences} setInfluences={setInfluences}
                  dailyCode={dailyCode} setDailyCode={setDailyCode}
                />
              )}

              {/* STAGE 7: Attunement Complete */}
              {step.id === "finish" && (
                <div className="space-y-8 py-4 text-center">
                  <div className="w-20 h-20 bg-natural-sage/10 text-natural-sage rounded-full flex items-center justify-center mx-auto animate-pulse">
                    <Check size={36} />
                  </div>
                  <div className="space-y-3 max-w-md mx-auto">
                    <h2 className="text-3xl serif text-natural-heading">Grounding Completed.</h2>
                    <p className="text-sm text-natural-muted leading-relaxed font-sans">
                      Your "Identity Vault" and Knowledge Categories are now fully calibrated with your background, social circle, energy cycles, milestones, and philosophical guides.
                    </p>
                    <p className="text-xs text-natural-muted italic">
                      Pathfinder has captured your frequency and is fully prepared to provide tailored, private reflections based on your foundational values.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
                    <div className="p-3 bg-natural-sub/30 rounded-2xl border border-natural-border/30 text-center">
                      <span className="text-[8px] font-black uppercase tracking-widest text-natural-muted block">Identity Vault</span>
                      <span className="text-xs font-bold text-natural-heading block mt-0.5">Calibrated</span>
                    </div>
                    <div className="p-3 bg-natural-sub/30 rounded-2xl border border-natural-border/30 text-center">
                      <span className="text-[8px] font-black uppercase tracking-widest text-natural-muted block">Social Circle</span>
                      <span className="text-xs font-bold text-natural-heading block mt-0.5">Seeded</span>
                    </div>
                    <div className="p-3 bg-natural-sub/30 rounded-2xl border border-natural-border/30 text-center">
                      <span className="text-[8px] font-black uppercase tracking-widest text-natural-muted block">Knowledge Vault</span>
                      <span className="text-xs font-bold text-natural-heading block mt-0.5">Populated</span>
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
