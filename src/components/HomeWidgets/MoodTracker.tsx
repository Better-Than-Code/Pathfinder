import React, { useState, useEffect, cloneElement, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, History, X } from "lucide-react";
import { Tooltip } from "../Tooltip";
import { memoryService, Memory } from "../../services/memoryService";
import { MOODS, getMoodById } from "../../constants";
import { AckContext } from "../../App";

export default function MoodTracker() {
  const [currentMood, setCurrentMood] = useState<string | null>(() => {
    const memoryMood = memoryService.getCurrentMood();
    return memoryMood ? memoryMood.content : null;
  });
  const [shareMood, setShareMood] = useState(true);
  const [showMoodHistory, setShowMoodHistory] = useState(false);
  const [moodHistory, setMoodHistory] = useState<Memory[]>([]);
  const triggerAck = useContext(AckContext);

  useEffect(() => {
    setMoodHistory(memoryService.getMoodHistory());
  }, []);

  const handleMoodSelect = (moodId: string) => {
    setCurrentMood(moodId);
    memoryService.logMood(moodId, shareMood);
    setMoodHistory(memoryService.getMoodHistory());
    triggerAck('mood', 'supportive');
  };

  const toggleMoodShare = (id: string) => {
    memoryService.toggleForget(id);
    setMoodHistory(memoryService.getMoodHistory());
  };

  const deleteMood = (id: string) => {
    memoryService.deleteMemory(id);
    setMoodHistory(memoryService.getMoodHistory());
    if (id === moodHistory[0]?.id) {
      const nextMood = memoryService.getCurrentMood();
      setCurrentMood(nextMood ? nextMood.content : null);
    }
  };

  return (
    <section className="card-natural p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-natural-muted">
            {showMoodHistory ? "Mood History" : "Current Mood"}
          </h2>
        </div>
        <button 
          onClick={() => setShowMoodHistory(!showMoodHistory)}
          className="flex items-center gap-1.5 text-[8px] uppercase tracking-widest font-black text-natural-muted hover:text-natural-sage transition-colors"
        >
          {showMoodHistory ? <ArrowLeft size={10} /> : <History size={12} />}
          {showMoodHistory ? "Back" : "History"}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {!showMoodHistory ? (
          <motion.div 
            key="mood-selector"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="space-y-6"
          >
            <div className="flex justify-end">
              <button 
                onClick={() => setShareMood(!shareMood)}
                className={`text-[8px] uppercase tracking-widest font-black transition-colors ${shareMood ? "text-natural-sage" : "text-natural-muted underline decoration-dotted"}`}
              >
                {shareMood ? "Synced" : "Private"}
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {MOODS.map(mood => (
                <Tooltip key={mood.id} content={mood.label}>
                  <button
                    onClick={() => handleMoodSelect(mood.id)}
                    className={`
                      flex flex-col items-center gap-2 p-3 rounded-2xl transition-all
                      ${currentMood === mood.id ? mood.color + " ring-2 ring-current ring-offset-2" : "bg-natural-sub text-natural-muted hover:bg-natural-earth"}
                    `}
                  >
                    {mood.icon}
                    <span className="text-[8px] font-bold uppercase tracking-tighter">{mood.label}</span>
                  </button>
                </Tooltip>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="mood-history"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="space-y-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide"
          >
            {moodHistory.length === 0 ? (
              <div className="text-center py-8 text-natural-muted text-[10px] uppercase tracking-widest italic font-bold">
                No records found.
              </div>
            ) : (
              moodHistory.map((item, idx) => {
                const moodConfig = getMoodById(item.content);
                return (
                  <div key={`mood-${item.id}-${idx}`} className="flex items-center justify-between p-2.5 rounded-xl bg-natural-sub/30 group hover:bg-white transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded-lg ${moodConfig.color} bg-opacity-10 text-current`}>
                        {cloneElement(moodConfig.icon as React.ReactElement, { size: 14 } as any)}
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-wider text-natural-heading">
                          {moodConfig.label}
                          <span className="ml-2 text-[8px] font-medium opacity-60">
                            {new Date(item.createdAt).toLocaleDateString([], { month: 'numeric', day: 'numeric' })} • {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => toggleMoodShare(item.id)}
                        className={`text-[8px] uppercase tracking-widest font-black transition-colors ${!item.isForgotten ? "text-natural-sage" : "text-natural-muted"}`}
                        title={!item.isForgotten ? "Synced with Mentor" : "Private"}
                      >
                        {!item.isForgotten ? "●" : "○"}
                      </button>
                      <button 
                        onClick={() => deleteMood(item.id)}
                        className="p-1 text-natural-muted hover:text-red-400 opacity-60 group-hover:opacity-100 transition-all"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
