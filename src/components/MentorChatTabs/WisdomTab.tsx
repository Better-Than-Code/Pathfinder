import React from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "motion/react";
import { Sparkles, Brain, Play } from "lucide-react";

import { Message } from "../../App";
import { parseMentorResponse } from "../../utils/mentorParsing";

interface WisdomTabProps {
  strategicReports: Message[];
  formatTime: (ts: number) => string;
  setActiveSubTab: (tab: "dialogue" | "wisdom" | "foundation" | "history") => void;
}

export default function WisdomTab({
  strategicReports,
  formatTime,
  setActiveSubTab
}: WisdomTabProps) {
  return (
    <motion.div 
      key="wisdom-view"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-hide bg-natural-bg/30"
    >
      <div className="max-w-2xl mx-auto space-y-12 pb-20">
         <header className="text-center space-y-3 py-16">
          <div className="w-20 h-20 bg-natural-heading text-white rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl relative">
             <Sparkles size={36} />
             <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-natural-sage rounded-full flex items-center justify-center border-4 border-natural-bg">
                <Brain size={16} className="text-white" />
             </div>
          </div>
          <h3 className="text-5xl serif text-natural-heading italic tracking-tight">Perspective Hub</h3>
          <p className="text-[10px] text-natural-muted uppercase font-black tracking-[0.5em] mb-2 text-center">Road Across Crossroads</p>
          <div className="flex items-center justify-center gap-4 text-[9px] uppercase font-black tracking-[0.4em] text-natural-muted">
             <div className="w-12 h-[1px] bg-natural-border" />
             Pathfinder 3.1 Online
             <div className="w-12 h-[1px] bg-natural-border" />
          </div>
        </header>

        <div className="px-4 space-y-16">
          {strategicReports.map((m, i) => {
            const parsed = parseMentorResponse(m.content);

            return (
              <motion.div 
                key={`strategic-report-${m.timestamp}-${i}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="relative"
              >
                <div className="flex items-center gap-6 mb-10">
                   <span className="text-[10px] font-black tracking-widest text-natural-muted min-w-[120px]">
                     {new Date(m.timestamp).toLocaleDateString(undefined, { month: 'short', day: '2-digit', year: 'numeric' })}
                   </span>
                   <div className="flex-1 h-[1px] bg-natural-border" />
                   <span className="text-[9px] font-bold text-natural-border uppercase tracking-widest">{formatTime(m.timestamp)}</span>
                </div>

                <div className="space-y-10">
                  {parsed.insight && (
                    <div className="p-10 md:p-14 bg-white border border-natural-border rounded-[3rem] shadow-sm relative group overflow-hidden">
                      <Play size={48} className="absolute -top-6 -right-6 text-natural-heading opacity-5 rotate-12" />
                      <span className="text-[9px] uppercase font-black tracking-[0.3em] text-natural-sage block mb-8">Core Frequency</span>
                      <p className="text-3xl serif italic text-natural-heading leading-[1.45] text-balance">
                        "{parsed.insight}"
                      </p>
                    </div>
                  )}

                  {parsed.analysis && (
                    <div className="card-natural p-12 md:p-16 border-natural-border shadow-2xl bg-natural-bg/50 backdrop-blur-sm relative rounded-[3rem]">
                       <div className="absolute top-0 right-12 w-px h-12 bg-natural-heading" />
                       <span className="text-[10px] uppercase font-black tracking-[0.3em] text-natural-muted block mb-12">Strategic Alignment Report</span>
                       
                       <div className="markdown-body prose-lg prose-slate max-w-none 
                         prose-headings:serif prose-headings:italic prose-headings:text-natural-heading prose-headings:font-normal
                         prose-h3:text-2xl prose-h3:mt-12 prose-h3:mb-6 prose-h3:border-b prose-h3:border-natural-border prose-h3:pb-2
                         prose-p:text-natural-text prose-p:leading-relaxed prose-p:text-lg
                         prose-li:text-natural-text prose-li:text-lg">
                         <Markdown remarkPlugins={[remarkGfm]}>{parsed.analysis}</Markdown>
                       </div>
                       
                       <div className="mt-16 pt-10 border-t border-natural-border flex justify-between items-center">
                          <div className="flex items-center gap-3">
                             <div className="w-2 h-2 rounded-full bg-natural-heading shadow-[0_0_8px_rgba(var(--natural-heading),0.5)]" />
                             <span className="text-[10px] uppercase font-black tracking-[0.2em] text-natural-heading">Active Strategy</span>
                          </div>
                          <span className="text-[9px] uppercase font-bold tracking-widest text-natural-muted italic">Evolving Path Data</span>
                       </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
          
          {strategicReports.length === 0 && (
            <div className="text-center py-20 animate-pulse">
              <p className="text-xl serif italic text-natural-muted mb-4">The path is currently silent.</p>
              <button 
                onClick={() => setActiveSubTab("dialogue")}
                className="text-[10px] uppercase font-black tracking-widest text-natural-sage hover:underline"
              >
                Initiate Dialogue to Uncover Wisdom
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
