import React from "react";
import { Quote, Pencil, X, Sparkles, Clock, Target } from "lucide-react";

interface MissionTabProps {
  missionStatement: string;
  setMissionStatement: (val: string) => void;
  vision: { shortTerm: string; longTerm: string };
  setVision: (val: { shortTerm: string; longTerm: string }) => void;
  isEditingMission: boolean;
  setIsEditingMission: (val: boolean) => void;
  handleSave: () => void;
  missionError: string | null;
}

export default function MissionTab({
  missionStatement, setMissionStatement,
  vision, setVision,
  isEditingMission, setIsEditingMission,
  handleSave, missionError
}: MissionTabProps) {
  return (
    <div className="w-full max-w-4xl mx-auto py-6 md:py-12 px-1 md:px-4 space-y-12 md:space-y-24">
      <section className="space-y-6 md:space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pb-6 relative">
          <div className="absolute bottom-0 left-0 w-full h-[1px] bg-natural-border/20" />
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
            className="text-[10px] font-black uppercase text-natural-clay flex items-center gap-2 hover:bg-natural-clay/5 px-4 py-2 rounded-full border border-transparent shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-all bg-white/50 backdrop-blur-sm"
          >
            {isEditingMission ? <X size={12}/> : <Pencil size={12} />} 
            {isEditingMission ? "Cancel Editing" : "Refine Vision"}
          </button>
        </div>

        <div className="relative group">
          {isEditingMission ? (
            <div className="space-y-6">
              <textarea 
                className="w-full bg-white/60 hover:bg-white border-2 border-transparent p-6 sm:p-12 rounded-2xl md:rounded-[2rem] text-lg sm:text-2xl serif italic text-natural-heading text-center focus:outline-none focus:bg-white focus:border-natural-clay/20 transition-all min-h-[200px] sm:min-h-[300px] shadow-[0_8px_30px_rgba(0,0,0,0.04)]"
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
              className="cursor-pointer group relative bg-white/40 p-6 sm:p-12 md:p-16 rounded-2xl md:rounded-[3rem] shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:bg-white hover:shadow-2xl transition-all duration-700 hover:-translate-y-1"
            >
              <div className="absolute top-4 left-4 sm:top-8 sm:left-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <Sparkles size={40} className="text-natural-clay" />
              </div>
              <p className="text-xl sm:text-3xl md:text-4xl serif italic text-natural-heading leading-relaxed text-center">
                {missionStatement || "Click to define your core purpose..."}
              </p>
              <div className="mt-6 md:mt-12 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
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

      <section className="space-y-6 md:space-y-12">
          <div className="text-center space-y-2 md:space-y-4">
            <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-natural-muted">Vision Horizon</h3>
            <p className="text-xs text-natural-muted">Define the specific landmarks of your future journey.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            <div className="bg-white/40 group hover:bg-white transition-colors duration-500 p-5 sm:p-8 md:p-10 rounded-2xl md:rounded-[2.5rem] shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-4 md:space-y-6">
              <div className="flex items-center gap-3">
                  <Clock size={16} className="text-natural-clay" />
                  <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Short-Term (Next 1-3 Years)</label>
              </div>
              {isEditingMission ? (
                <textarea 
                  className="w-full bg-natural-sub/20 hover:bg-natural-sub/30 border border-transparent p-4 rounded-2xl text-[11px] min-h-[150px] resize-none focus:outline-none focus:bg-white focus:border-natural-clay/30 transition-all"
                  value={vision.shortTerm}
                  onChange={e => setVision({...vision, shortTerm: e.target.value})}
                  placeholder="Where will you be in 1-3 years?"
                />
              ) : (
                <div className="space-y-3.5 pt-2">
                  {(vision.shortTerm || "").split("\n").filter(s => s.trim().length > 0).map((step, sIdx) => (
                    <div key={`short-${sIdx}`} className="flex gap-3 items-start animate-fade-in">
                      <span className="w-1.5 h-1.5 rounded-full bg-natural-clay mt-1.5 shrink-0" />
                      <p className="text-xs font-semibold text-natural-heading leading-relaxed">{step}</p>
                    </div>
                  ))}
                  {(!vision.shortTerm || vision.shortTerm.trim().length === 0) && (
                    <p className="text-xs italic text-natural-muted/60">Focusing on immediate alignment...</p>
                  )}
                </div>
              )}
            </div>

            <div className="bg-white/40 group hover:bg-white transition-colors duration-500 p-5 sm:p-8 md:p-10 rounded-2xl md:rounded-[2.5rem] shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-4 md:space-y-6">
              <div className="flex items-center gap-3">
                  <Target size={16} className="text-natural-sage" />
                  <label className="text-[9px] uppercase tracking-widest font-black text-natural-muted">Long-Term (5+ Years)</label>
              </div>
              {isEditingMission ? (
                <textarea 
                  className="w-full bg-natural-sub/20 hover:bg-natural-sub/30 border border-transparent p-4 rounded-2xl text-[11px] min-h-[150px] resize-none focus:outline-none focus:bg-white focus:border-natural-clay/30 transition-all"
                  value={vision.longTerm}
                  onChange={e => setVision({...vision, longTerm: e.target.value})}
                  placeholder="Your ultimate destination..."
                />
              ) : (
                <div className="space-y-3.5 pt-2">
                  {(vision.longTerm || "").split("\n").filter(l => l.trim().length > 0).map((step, lIdx) => (
                    <div key={`long-${lIdx}`} className="flex gap-3 items-start animate-fade-in">
                      <span className="w-1.5 h-1.5 rounded-full bg-natural-sage mt-1.5 shrink-0" />
                      <p className="text-xs font-semibold text-natural-heading leading-relaxed">{step}</p>
                    </div>
                  ))}
                  {(!vision.longTerm || vision.longTerm.trim().length === 0) && (
                    <p className="text-xs italic text-natural-muted/60">The distant horizon is yet to be mapped...</p>
                  )}
                </div>
              )}
            </div>
          </div>
      </section>
    </div>
  );
}
