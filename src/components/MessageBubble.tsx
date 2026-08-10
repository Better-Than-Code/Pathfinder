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

  const getUserContentDisplay = (content: string) => {
    if (content.startsWith("[CONTEXT UPDATE & THREAD RESUMPTION]:")) {
      const match = content.match(/Detail Provided:\s*"([\s\S]*?)"\s*\(Regarding/);
      if (match && match[1]) {
        return `[Context Provided]: ${match[1].trim()}`;
      }
      const detailLine = content.split("\n").find(l => l.includes("Detail Provided:"));
      if (detailLine) {
        const clean = detailLine.replace(/.*Detail Provided:/, "").trim().replace(/^"/, "").replace(/"$/, "");
        return `[Context Provided]: ${clean}`;
      }
      return `[Context Provided]: ${content.split("\n")[0]}`;
    }
    return content;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        type: "spring",
        stiffness: 260,
        damping: 20,
        delay: Math.min(index * 0.05, 0.5) 
      }}
      className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} ${isComplete ? "opacity-75" : ""} w-full max-w-full min-w-0`}
    >
      <div className={`flex max-w-[95%] sm:max-w-[85%] ${message.role === "user" ? "flex-row-reverse" : "flex-row"} gap-3 group min-w-0`}>
        <motion.div 
          whileHover={{ scale: 1.1 }}
          className={`w-8 h-8 rounded-full flex flex-shrink-0 items-center justify-center shadow-md ${message.role === "user" ? "bg-natural-clay text-white" : "bg-natural-heading text-white"}`}
        >
          {message.role === "user" ? <User size={14} /> : <Sparkles size={14} />}
        </motion.div>
        
        <div className={`flex flex-col gap-1.5 min-w-0 max-w-full ${message.role === "user" ? "items-end" : "items-start"}`}>
          <div className={`
            relative px-5 py-3.5 text-[14px] leading-relaxed shadow-sm overflow-hidden min-w-0 max-w-full break-words [word-break:break-word]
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
              <div className="mb-3.5 p-3 rounded-2xl bg-blue-50/20 border border-blue-200/20 text-natural-text text-[12px] leading-relaxed self-stretch w-full shadow-inner min-w-0 break-words overflow-hidden">
                <div className="flex items-center gap-2 font-black text-[9px] uppercase tracking-wider text-blue-600 mb-2.5 break-words">
                  <Globe size={13} className="text-blue-500 animate-pulse flex-shrink-0" />
                  <span className="min-w-0 break-words">Searched Web for: <strong className="font-bold text-blue-700 italic break-all">"{message.searchUsed.query}"</strong></span>
                </div>
                {message.searchUsed.results && message.searchUsed.results.length > 0 ? (
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    {message.searchUsed.results.map((res: any, i: number) => (
                      <a
                        key={`search-res-${i}-${res.url || i}`}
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

            <div className={`${message.role === "mentor" ? "markdown-body" : "whitespace-pre-wrap break-words [word-break:break-word]"} ${isComplete ? "opacity-60" : ""} min-w-0 max-w-full`}>
              {message.role === "mentor" ? (
                <Markdown remarkPlugins={[remarkGfm]}>{displayContent}</Markdown>
              ) : (
                getUserContentDisplay(message.content)
              )}
            </div>

            {message.role === "mentor" && message.weights && (
              <details className="group/facet mt-4 pt-3.5 border-t border-natural-border/20">
                <summary className="flex items-center justify-between list-none cursor-pointer focus:outline-none select-none opacity-50 hover:opacity-100 transition-opacity">
                  <div className="flex items-center gap-1.5 font-black text-[9px] uppercase tracking-[0.25em] text-natural-muted">
                    <Sparkles size={10} className="text-natural-sage group-open/facet:animate-spin" />
                    <span>Cognitive Synthesis</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5 text-[9px] font-mono">
                      {Object.entries(message.weights)
                        .filter(([_, val]) => val > 0.15)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 2)
                        .map(([key, val]) => (
                          <span key={`facet-summary-${key}`} className="text-natural-muted">
                            {key} <strong className="text-natural-sage font-black font-sans">{Math.round(val * 100)}%</strong>
                          </span>
                        ))
                      }
                    </div>
                    <span className="text-[8px] transform group-open/facet:rotate-90 transition-transform duration-200 text-natural-muted">▶</span>
                  </div>
                </summary>
                
                <div className="mt-3 space-y-3 p-4 rounded-2xl bg-natural-sub/20 text-[11px] leading-relaxed transition-all duration-300">
                  {message.explanation && (
                    <p className="text-natural-heading font-medium italic select-text">
                      &ldquo;{message.explanation}&rdquo;
                    </p>
                  )}
                  
                  <div className="space-y-2 pt-1">
                    {Object.entries(message.weights)
                      .sort((a, b) => b[1] - a[1])
                      .map(([key, val]) => {
                        const percentage = Math.round(val * 100);
                        return (
                          <div key={`facet-bar-${key}`} className="flex items-center justify-between text-[10px]">
                            <span className="capitalize text-natural-muted min-w-[75px] font-semibold">{key}</span>
                            <div className="flex-1 mx-3.5 h-[1.5px] bg-natural-border/30 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-natural-sage/70 rounded-full" 
                                style={{ width: `${percentage}%` }} 
                              />
                            </div>
                            <span className="font-mono text-right text-natural-heading min-w-[30px] font-black">{percentage}%</span>
                          </div>
                        );
                      })}
                  </div>

                  {message.groundingBooks && message.groundingBooks.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-natural-border/10 select-text">
                      <span className="font-bold uppercase tracking-[0.15em] text-[8px] text-natural-muted">Expert Grounding:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {message.groundingBooks.map((book, idx) => (
                          <span key={`book-${idx}-${book}`} className="bg-white/80 px-2 py-0.5 rounded-full border border-natural-border text-[9px] text-natural-muted italic font-sans font-medium hover:border-natural-sage hover:text-natural-text transition-colors">
                            {book}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </details>
            )}

            {hasAnalysis && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-5 pt-5 space-y-4"
              >
                <div className="bg-natural-sub/30 p-5 rounded-2xl text-natural-text text-[13px] leading-relaxed">
                  <div className="flex items-center gap-2 font-black text-[9px] uppercase tracking-[0.2em] text-natural-muted mb-3 opacity-60">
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
