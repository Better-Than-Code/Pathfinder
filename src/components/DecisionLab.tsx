import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, Brain, CheckCircle, Info, Archive, Loader2 } from "lucide-react";
import { mentorService } from "../services/mentorService";
import { memoryService } from "../services/memoryService";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function DecisionLab() {
  const [decision, setDecision] = useState("");
  const [options, setOptions] = useState([
    { id: "1", value: "" },
    { id: "2", value: "" }
  ]);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [archived, setArchived] = useState(false);
  const [showConfirmVault, setShowConfirmVault] = useState(false);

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
    setArchived(false);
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

  const saveToVault = async () => {
    if (!analysis || !decision) return;
    setShowConfirmVault(false);
    setIsArchiving(true);
    try {
      // Create a comprehensive summary memory
      const entry = `[DILEMMA]: ${decision}\n[ANALYSIS]: ${analysis}`;
      memoryService.saveMemory(entry, "wisdom", ["decision-lab", "strategy"]);
      setArchived(true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsArchiving(false);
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
            className="w-full py-6 bg-natural-clay text-white rounded-[2rem] font-black uppercase tracking-[0.25em] text-[11px] shadow-2xl shadow-natural-clay/20 disabled:opacity-30 disabled:shadow-none flex items-center justify-center gap-4 hover:bg-natural-heading hover:scale-[1.02] active:scale-[0.98] transition-all mt-8 ring-4 ring-natural-clay/5 group"
          >
            {isLoading ? (
              <>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                  <Brain size={20} />
                </motion.div>
                Synchronizing Wisdom...
              </>
            ) : (
              <>
                <Sparkles size={20} className="group-hover:animate-pulse" />
                Illuminate the Path
              </>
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
                className="h-full flex flex-col items-center justify-center text-center p-12 bg-white/50 border border-dashed border-natural-border/60 rounded-[3rem] backdrop-blur-sm"
              >
                <div className="w-20 h-20 bg-natural-sub/30 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle size={40} className="text-natural-border/60" />
                </div>
                <h4 className="serif text-xl text-natural-muted italic mb-2">The Lab is Quiet</h4>
                <p className="text-natural-muted font-sans text-xs uppercase tracking-widest">Awaiting your dilemma</p>
              </motion.div>
            ) : isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center space-y-4"
              >
                <div className="relative">
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute inset-0 bg-natural-clay/20 rounded-full blur-xl"
                  />
                  <Brain size={48} className="text-natural-clay animate-pulse relative z-10" />
                </div>
                <p className="text-natural-muted serif italic">Pathfinder is weighing the variables...</p>
              </motion.div>
            ) : (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-natural p-10 shadow-xl border-natural-sage/20 overflow-visible relative bg-white"
              >
                <div className="absolute -top-3 -right-3 w-12 h-12 rounded-2xl bg-natural-sage text-white flex items-center justify-center shadow-lg rotate-12">
                  <Sparkles size={24} />
                </div>
                
                <div className="flex items-center justify-between gap-4 mb-10 pb-6 border-b border-natural-border/30">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-natural-sage/10 rounded-2xl text-natural-sage">
                      <Brain size={24} />
                    </div>
                    <div>
                      <h3 className="text-2xl m-0 serif text-natural-heading">The Strategic Analysis</h3>
                      <p className="text-[9px] uppercase tracking-[0.2em] font-black text-natural-muted">Biases identified & paths weighed</p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => setShowConfirmVault(true)}
                    disabled={isArchiving || archived}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      archived 
                        ? "bg-natural-sage/10 text-natural-sage" 
                        : "bg-natural-sub/50 text-natural-muted hover:bg-natural-sage/20 hover:text-natural-sage"
                    }`}
                  >
                    {isArchiving ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : archived ? (
                      <CheckCircle size={14} />
                    ) : (
                      <Archive size={14} />
                    )}
                    {archived ? "Stored in Memory" : "Save to Memory Vault"}
                  </button>
                </div>
 
                 <div className="prose prose-sm max-w-none prose-p:text-natural-text prose-p:leading-relaxed prose-headings:serif prose-headings:text-natural-heading prose-strong:text-natural-heading">
                   <div className="markdown-body">
                     <Markdown remarkPlugins={[remarkGfm]}>{analysis}</Markdown>
                   </div>
                 </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showConfirmVault && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-white/80 backdrop-blur-md flex items-center justify-center p-6"
              >
                <motion.div 
                   initial={{ scale: 0.9, opacity: 0 }}
                   animate={{ scale: 1, opacity: 1 }}
                   exit={{ scale: 0.9, opacity: 0 }}
                   className="bg-white border border-natural-border shadow-2xl rounded-[2.5rem] p-10 max-w-sm w-full text-center space-y-8"
                >
                  <div className="w-20 h-20 bg-natural-sub text-natural-heading rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <Brain size={40} />
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="text-2xl font-bold text-natural-heading">Commit to Memory?</h3>
                    <p className="text-base text-natural-muted leading-relaxed">
                      Secure this analysis within your Memory Vault for future resonance and strategic growth?
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <button
                      onClick={saveToVault}
                      className="w-full py-5 bg-natural-heading text-white rounded-full text-sm font-black uppercase tracking-widest transition-all shadow-xl hover:bg-natural-text active:scale-95"
                    >
                      Confirm Storage
                    </button>
                    <button
                      onClick={() => setShowConfirmVault(false)}
                      className="w-full py-5 bg-white border border-natural-border text-natural-muted rounded-full text-sm font-black uppercase tracking-widest hover:bg-natural-bg transition-all active:scale-95"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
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
