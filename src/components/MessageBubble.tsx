import React from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "motion/react";
import { User, Sparkles, Brain, FileText, RefreshCcw, CheckCircle2, Globe } from "lucide-react";
import { Message } from "../App";
import { Attachment } from "../services/mentorService";

interface MessageBubbleProps {
  message: Message;
  index: number;
  parsed: any;
  hasAnalysis: boolean;
  onConsultStrategy: () => void;
  onSendRetry: (content: string) => void;
  formatTime: (ts: number) => string;
  isComplete?: boolean;
  onMarkComplete: () => void;
}

const MessageBubble = React.memo(({
  message,
  index,
  parsed,
  hasAnalysis,
  onConsultStrategy,
  onSendRetry,
  formatTime,
  isComplete,
  onMarkComplete,
}: MessageBubbleProps) => {
  const displayContent = parsed ? parsed.guidance : message.content;

  return (
    <motion.div
      key={index}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        type: "spring",
        stiffness: 260,
        damping: 20,
        delay: Math.min(index * 0.05, 0.5) 
      }}
      className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} ${isComplete ? "opacity-75" : ""}`}
    >
      <div className={`flex max-w-[95%] sm:max-w-[85%] ${message.role === "user" ? "flex-row-reverse" : "flex-row"} gap-3 group`}>
        <motion.div 
          whileHover={{ scale: 1.1 }}
          className={`w-8 h-8 rounded-full flex flex-shrink-0 items-center justify-center shadow-md ${message.role === "user" ? "bg-natural-clay text-white" : "bg-natural-heading text-white"}`}
        >
          {message.role === "user" ? <User size={14} /> : <Sparkles size={14} />}
        </motion.div>
        
        <div className={`flex flex-col gap-1.5 ${message.role === "user" ? "items-end" : "items-start"}`}>
          <div className={`
            relative px-5 py-3.5 text-[14px] leading-relaxed shadow-sm overflow-hidden 
            ${isComplete ? "border-natural-sage/30 bg-natural-sub/10" : ""} 
            ${message.role === "user" 
              ? "bg-natural-clay text-white rounded-2xl rounded-tr-[4px]" 
              : "bg-white backdrop-blur-sm text-natural-text rounded-3xl rounded-tl-[4px] border border-natural-border shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)]"}
          `}>
             {message.role === "mentor" && message.resonanceCount && message.resonanceCount > 0 ? (
               <div className="absolute top-2 right-4 flex items-center gap-1.5 px-2 py-0.5 bg-natural-sage/10 rounded-full border border-natural-sage/20 opacity-60 hover:opacity-100 transition-opacity cursor-help" title={`${message.resonanceCount} memories resurfaced`}>
                 <Brain size={10} className="text-natural-sage" />
                 <span className="text-[8px] font-black text-natural-sage tracking-tighter">{message.resonanceCount}</span>
               </div>
             ) : null}
            {isComplete && (
              <motion.div 
                initial={{ width: 0 }} 
                animate={{ width: "100%" }} 
                className="absolute top-1/2 left-0 h-[1px] bg-natural-sage/20 pointer-events-none" 
              />
            )}
            
            {message.searchUsed && (
              <div className="mb-3.5 p-3 rounded-2xl bg-blue-50/20 border border-blue-200/20 text-natural-text text-[12px] leading-relaxed self-stretch w-full shadow-inner">
                <div className="flex items-center gap-2 font-black text-[9px] uppercase tracking-wider text-blue-600 mb-2.5">
                  <Globe size={13} className="text-blue-500 animate-pulse flex-shrink-0" />
                  <span>Searched Web for: <strong className="font-bold text-blue-700 italic">"{message.searchUsed.query}"</strong></span>
                </div>
                {message.searchUsed.results && message.searchUsed.results.length > 0 ? (
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    {message.searchUsed.results.map((res: any, i: number) => (
                      <a
                        key={i}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-1.5 rounded-lg hover:bg-black/5 border border-transparent hover:border-natural-border/20 transition-all text-[11px] leading-normal"
                      >
                        <div className="font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5 truncate">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                          {res.title}
                        </div>
                        <div className="text-natural-muted font-normal mt-0.5 line-clamp-2 pl-3">
                          {res.snippet}
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="text-natural-muted pl-4">No direct references found, relying on established insights.</div>
                )}
              </div>
            )}

            <div className={`${message.role === "mentor" ? "markdown-body" : "whitespace-pre-wrap"} ${isComplete ? "opacity-60" : ""}`}>
              {message.role === "mentor" ? (
                <Markdown remarkPlugins={[remarkGfm]}>{displayContent}</Markdown>
              ) : (
                message.content
              )}
            </div>

            {hasAnalysis && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-5 pt-5 border-t border-natural-border/60 space-y-4"
              >
                <div className="bg-natural-sub/40 p-5 rounded-2xl text-natural-text text-[13px] leading-relaxed border border-natural-border/40 shadow-inner">
                  <div className="flex items-center gap-2 font-black text-[9px] uppercase tracking-[0.2em] text-natural-muted mb-3">
                    <Brain size={10} className="text-natural-sage" />
                    Deep Analysis
                  </div>
                  <div className="markdown-body prose-sm">
                    <Markdown remarkPlugins={[remarkGfm]}>{parsed.analysis}</Markdown>
                  </div>
                </div>
                
                <div className="flex items-center justify-between gap-4">
                  <div className="flex gap-4">
                    <button
                      onClick={onConsultStrategy}
                      className="group/btn flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-natural-sage hover:text-natural-heading transition-all"
                    >
                      <Brain size={12} className="group-hover/btn:scale-110 transition-transform" /> 
                      <span className="hidden sm:inline">Consult Strategy</span>
                      <span className="sm:hidden">Strategy</span>
                    </button>
                    <button
                      onClick={onMarkComplete}
                      className={`group/btn flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all ${isComplete ? "text-natural-sage" : "text-natural-muted hover:text-natural-sage"}`}
                    >
                      <CheckCircle2 size={12} className={`transition-transform ${isComplete ? "scale-110" : "group-hover/btn:scale-110"}`} /> 
                      {isComplete ? "Completed" : "Mark Actionable"}
                    </button>
                  </div>
                  
                  {isComplete && (
                    <motion.div 
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-[9px] font-bold text-natural-sage uppercase tracking-tighter italic"
                    >
                      Resolved
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {message.isError && message.originalPayload && (
              <div className="flex gap-4 mt-3 pt-3 border-t border-white/20">
                <button onClick={() => onSendRetry(message.originalPayload!)} className="flex items-center gap-1 text-[11px] font-bold hover:underline">
                  <RefreshCcw size={12} /> Retry
                </button>
                <button onClick={() => navigator.clipboard.writeText(message.content)} className="flex items-center gap-1 text-[11px] opacity-80 font-bold hover:underline">
                  <FileText size={12} /> Copy Error
                </button>
              </div>
            )}
          </div>

          <span className="text-[9px] text-natural-muted font-bold tracking-[0.15em] px-2 opacity-40 transition-opacity group-hover:opacity-100 uppercase">
            {formatTime(message.timestamp)}
          </span>
        </div>
      </div>
    </motion.div>
  );
});

export default MessageBubble;
