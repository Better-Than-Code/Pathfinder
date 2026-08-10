import React from "react";
import { Play, Brain, Trash2 } from "lucide-react";
import { Message } from "../../App";

interface HistoryTabProps {
  sessionHistory: Message[][];
  handleResumeSession: (session: Message[], index: number) => void;
  setPendingAction: React.Dispatch<React.SetStateAction<{ type: 'archive' | 'delete', index: number } | null>>;
}

export default function HistoryTab({ sessionHistory, handleResumeSession, setPendingAction }: HistoryTabProps) {
  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-4 relative">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-natural-muted">Past Sessions</h3>
      </div>
      
      {sessionHistory.length === 0 ? (
        <p className="text-sm text-natural-muted italic">No past sessions yet.</p>
      ) : (
        sessionHistory.map((session, i) => (
          <div key={`session-${i}-${session[session.length - 1]?.timestamp || i}`} className="p-4 border border-natural-border rounded-2xl bg-natural-bg/50 hover:bg-natural-bg transition-colors flex justify-between gap-4 group">
            <div className="flex-1 overflow-hidden space-y-2">
              <p className="text-[10px] text-natural-muted mb-2">{session.length} messages • {new Date(session[session.length - 1]?.timestamp || Date.now()).toLocaleDateString()}</p>
              
              <div className="space-y-1">
                {session.slice(0, 3).map((msg, msgIdx) => (
                  <p key={`session-msg-${msgIdx}-${msg.timestamp || msgIdx}`} className="text-xs text-natural-text truncate">
                    <span className="font-bold opacity-50 mr-2">{msg.role === "mentor" ? "Pathfinder" : "You"}</span> 
                    {msg.content}
                  </p>
                ))}
                {session.length > 3 && (
                  <p className="text-xs text-natural-muted italic mt-1">...and {session.length - 3} more</p>
                )}
              </div>
            </div>
            
            <div className="flex flex-col gap-2 items-center justify-center opacity-10 md:opacity-0 group-hover:opacity-100 transition-opacity min-w-[40px]">
              <button 
                onClick={() => handleResumeSession(session, i)} 
                className="p-2.5 bg-white rounded-full text-natural-sage hover:bg-natural-sage hover:text-white transition-all shadow-sm border border-natural-border/50"
                title="Resume Session"
              >
                <Play size={14} fill="currentColor" />
              </button>
              <button 
                onClick={() => setPendingAction({ type: 'archive', index: i })}
                className="p-2.5 bg-white rounded-full text-natural-heading hover:bg-natural-heading hover:text-white transition-all shadow-sm border border-natural-border/50"
                title="Commit to Memory Vault"
              >
                <Brain size={14} />
              </button>
              <button 
                onClick={() => setPendingAction({ type: 'delete', index: i })}
                className="p-2.5 bg-white rounded-full text-natural-muted hover:bg-red-500 hover:text-white transition-all shadow-sm border border-natural-border/50"
                title="Delete Permanently"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
