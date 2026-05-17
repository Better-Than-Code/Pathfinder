import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, Brain, CheckCircle, Info } from "lucide-react";
import { mentorService } from "../services/mentorService";

export default function DecisionLab() {
  const [decision, setDecision] = useState("");
  const [options, setOptions] = useState([
    { id: "1", value: "" },
    { id: "2", value: "" }
  ]);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const addOption = () => setOptions([...options, { id: Math.random().toString(36).substr(2, 9), value: "" }]);
  const removeOption = (id: string) => {
    if (options.length > 2) {
      setOptions(options.filter((o) => o.id !== id));
    }
  };

  const updateOption = (id: string, value: string) => {
    setOptions(options.map(o => o.id === id ? { ...o, value } : o));
  };

  const runAnalysis = async () => {
    const filledOptions = options.map(o => o.value.trim()).filter(v => v !== "");
    if (!decision.trim() || filledOptions.length < 2) return;
    
    setIsLoading(true);
    try {
      const res = await mentorService.startDecisionAnalysis(decision, filledOptions);
      setAnalysis(res || "Analysis failed.");
    } catch (error: any) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "Analysis failed due to a connection issue.";
      setAnalysis(`[Error] ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-6 card-natural p-8 animate-in fade-in slide-in-from-bottom-4 duration-700 border-natural-border/50">
          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-[0.2em] text-natural-muted font-bold flex items-center gap-2">
              <Info size={12} className="text-natural-sage" /> The Dilemma
            </label>
            <textarea
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              placeholder="What core decision are you trying to make?"
              className="w-full text-lg serif p-6 bg-natural-sub/30 border border-natural-border rounded-2xl focus:outline-none focus:border-natural-sage transition-all resize-none h-40 text-natural-text"
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-[10px] uppercase tracking-[0.2em] text-natural-muted font-bold">Options to Weigh</label>
              <span className="text-[10px] text-natural-muted italic">{options.length} options added</span>
            </div>
            
            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-natural-border">
              <AnimatePresence initial={false}>
                {options.map((option, idx) => (
                  <motion.div 
                    key={option.id}
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: "auto", marginTop: 12 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    className="flex gap-3 items-center group"
                  >
                    <div className="w-6 h-6 rounded-full bg-natural-sub flex items-center justify-center text-[10px] font-bold text-natural-muted shrink-0">
                      {idx + 1}
                    </div>
                    <input
                      type="text"
                      value={option.value}
                      onChange={(e) => updateOption(option.id, e.target.value)}
                      placeholder={`Describe option ${idx + 1}...`}
                      className="flex-1 p-4 bg-white border border-natural-border rounded-2xl focus:outline-none focus:border-natural-sage transition-all text-sm shadow-sm"
                    />
                    {options.length > 2 && (
                      <button
                        onClick={() => removeOption(option.id)}
                        className="p-2 text-natural-muted hover:text-natural-clay transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Remove option"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            
            <button
              onClick={addOption}
              className="w-full py-4 border-2 border-dashed border-natural-border rounded-2xl flex items-center justify-center gap-2 text-natural-muted text-[10px] font-bold uppercase tracking-widest hover:border-natural-sage hover:text-natural-sage transition-all mt-4"
            >
              <Plus size={16} /> Add another path
            </button>
          </div>

          <button
            onClick={runAnalysis}
            disabled={isLoading || !decision.trim() || options.filter(o => o.value.trim()).length < 2}
            className="w-full py-5 bg-natural-heading text-white rounded-3xl font-bold uppercase tracking-[0.2em] text-[10px] shadow-lg shadow-natural-heading/10 disabled:opacity-30 disabled:shadow-none flex items-center justify-center gap-3 hover:bg-natural-text transition-all mt-4"
          >
            {isLoading ? (
              <>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                  <Brain size={18} />
                </motion.div>
                Reflecting...
              </>
            ) : (
              "Get Analysis"
            )}
          </button>
        </div>

        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {!analysis && !isLoading ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center p-12 bg-natural-earth/20 border border-dashed border-natural-border rounded-[40px]"
              >
                <CheckCircle size={48} className="text-natural-border mb-4" />
                <p className="text-natural-muted serif italic text-lg">Results will appear here after analysis.</p>
              </motion.div>
            ) : analysis ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="card-natural p-10 shadow-soft border-natural-sage/30 overflow-hidden"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl m-0 serif">The Analysis</h3>
                  <div className="w-10 h-10 rounded-full bg-natural-sage text-white flex items-center justify-center">
                    <Sparkles size={20} />
                  </div>
                </div>
                <div className="whitespace-pre-wrap text-natural-text text-sm leading-relaxed space-y-4">
                  {analysis}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

const Sparkles = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    <path d="M5 3v4" /><path d="M19 17v4" /><path d="M3 5h4" /><path d="M17 19h4" />
  </svg>
);
