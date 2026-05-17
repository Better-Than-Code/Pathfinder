import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, 
  History, 
  Target, 
  Sparkles, 
  Library, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Compass,
  Quote
} from "lucide-react";
import { memoryService } from "../services/memoryService";

interface OnboardingProps {
  onComplete: () => void;
}

const STEPS = [
  {
    id: "welcome",
    title: "Welcome to Crossroads",
    subtitle: "I am Pathfinder, your mentor for the journey ahead. To provide the best guidance, I need to understand your landscape.",
    icon: <Compass size={32} />,
    color: "text-natural-sage",
    bg: "bg-natural-sage/10",
  },
  {
    id: "demographic",
    title: "Who are you today?",
    subtitle: "Share your professional background, age, or location. Whatever defines your current standing.",
    icon: <User size={32} />,
    color: "text-natural-clay",
    bg: "bg-natural-clay/10",
    placeholder: "e.g. A 28-year-old software engineer living in Berlin, originally from Brazil...",
    category: "personal" as const,
  },
  {
    id: "past",
    title: "The Path Behind",
    subtitle: "What key life events or experiences have shaped your character and decisions?",
    icon: <History size={32} />,
    color: "text-natural-heading",
    bg: "bg-natural-heading/10",
    placeholder: "e.g. Lived abroad for a year, started a small business that failed, ran a marathon...",
    category: "personal" as const,
  },
  {
    id: "goals",
    title: "Current North Star",
    subtitle: "What are your immediate goals? What are you working towards in the next 6-12 months?",
    icon: <Target size={32} />,
    color: "text-natural-sage",
    bg: "bg-natural-sage/10",
    placeholder: "e.g. Finding a more fulfilling role, building a consistent meditation habit, saving for a home...",
    category: "goal" as const,
  },
  {
    id: "aspirations",
    title: "Long-term Horizon",
    subtitle: "In your boldest vision, where do you want to be in 10 years? What is your dream legacy?",
    icon: <Sparkles size={32} />,
    color: "text-natural-heading",
    bg: "bg-natural-heading/10",
    placeholder: "e.g. Leading a non-profit, living off the grid, being a mentor to others...",
    category: "goal" as const,
  },
  {
    id: "influences",
    title: "Influences & Echoes",
    subtitle: "Which people, books, or movies have left the deepest mark on your philosophy?",
    icon: <Library size={32} />,
    color: "text-natural-sage",
    bg: "bg-natural-sage/10",
    placeholder: "e.g. Marcus Aurelius' Meditations, 'The Matrix', my grandfather's work ethic...",
    category: "wisdom" as const,
  },
  {
    id: "finish",
    title: "Grounding Complete",
    subtitle: "Your foundation is set. Pathfinder is now attuned to your frequency.",
    icon: <Check size={32} />,
    color: "text-natural-sage",
    bg: "bg-natural-sage/10",
  }
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  const step = STEPS[currentStep];
  const isInputStep = !!step.placeholder;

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
    // Save all answers to memory service
    (Object.entries(answers) as [string, string][]).forEach(([stepId, text]) => {
      const stepDef = STEPS.find(s => s.id === stepId);
      if (stepDef && stepDef.category && text.trim()) {
        const prefix = stepDef.title === "Who are you today?" ? "Demographic: " : 
                       stepDef.title === "The Path Behind" ? "Past: " : 
                       stepDef.title === "Current North Star" ? "Goals: " :
                       stepDef.title === "Long-term Horizon" ? "Aspirations: " :
                       "Influences: ";
        memoryService.saveMemory(prefix + text, stepDef.category);
      }
    });

    localStorage.setItem("pathfinder_onboarding_completed", "true");
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-natural-bg/95 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded-[40px] shadow-2xl shadow-natural-heading/10 border border-natural-border overflow-hidden flex flex-col relative h-[600px]">
        
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 flex gap-1">
          {STEPS.map((_, idx) => (
            <div 
              key={idx}
              className={`flex-1 transition-all duration-500 ${idx <= currentStep ? "bg-natural-sage" : "bg-natural-sub"}`}
            />
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              <div className={`w-16 h-16 ${step.bg} ${step.color} rounded-2xl flex items-center justify-center`}>
                {step.icon}
              </div>

              <div className="space-y-3">
                <h2 className="text-4xl serif text-natural-heading">{step.title}</h2>
                <p className="text-natural-muted leading-relaxed italic text-lg">
                  {step.subtitle}
                </p>
              </div>

              {isInputStep && (
                <div className="space-y-4">
                  <textarea
                    value={answers[step.id] || ""}
                    onChange={(e) => setAnswers({ ...answers, [step.id]: e.target.value })}
                    placeholder={step.placeholder}
                    className="w-full h-48 bg-natural-sub/50 p-6 rounded-3xl border-2 border-transparent focus:border-natural-sage focus:outline-none transition-all serif text-lg text-natural-heading placeholder:text-natural-muted/40 resize-none"
                    autoFocus
                  />
                  <p className="text-[10px] uppercase tracking-widest font-black text-natural-muted text-right">
                    {answers[step.id]?.length || 0} characters
                  </p>
                </div>
              )}

              {step.id === "finish" && (
                <div className="py-8 flex flex-col items-center gap-4 text-center">
                  <div className="w-20 h-20 bg-natural-sage/10 text-natural-sage rounded-full flex items-center justify-center animate-pulse">
                    <Check size={40} />
                  </div>
                  <p className="text-natural-muted">Your memories have been securely grounded. Pathfinder is ready to mentor you.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="p-8 border-t border-natural-border bg-natural-sub/10 flex justify-between items-center">
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-natural-muted hover:text-natural-heading transition-colors disabled:opacity-0"
          >
            <ArrowLeft size={16} /> Back
          </button>

          <button
            onClick={handleNext}
            className="flex items-center gap-3 bg-natural-heading text-white px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg shadow-natural-heading/10 hover:bg-natural-text transition-all hover:scale-105 active:scale-95"
          >
            {currentStep === STEPS.length - 1 ? "Begin Journey" : "Continue"} <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
