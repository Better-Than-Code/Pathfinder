import React from "react";
import { motion } from "motion/react";
import { Loader2, Trash2, Brain } from "lucide-react";
import { Message } from "../../App";

interface ConfirmationModalProps {
  pendingAction: { type: 'archive' | 'delete', index: number } | null;
  setPendingAction: (val: null) => void;
  isArchiving: boolean;
  archiveProgress: { message: string, percent: number } | null;
  handleDeleteSession: (index: number) => void;
  handleArchive: () => Promise<void>;
  handleArchivePastSession: (session: Message[], index: number) => Promise<void>;
  sessionHistory: Message[][];
}

export default function ConfirmationModal({
  pendingAction,
  setPendingAction,
  isArchiving,
  archiveProgress,
  handleDeleteSession,
  handleArchive,
  handleArchivePastSession,
  sessionHistory
}: ConfirmationModalProps) {
  if (!pendingAction) return null;

  return (
    <motion.div 
      key="confirm-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-white/80 backdrop-blur-md flex items-center justify-center p-6"
    >
      <motion.div 
         key="confirm-modal-box"
         initial={{ scale: 0.9, opacity: 0 }}
         animate={{ scale: 1, opacity: 1 }}
         exit={{ scale: 0.9, opacity: 0 }}
         className="bg-white border border-natural-border shadow-2xl rounded-[2.5rem] p-10 max-w-md w-full text-center space-y-8"
      >
        <div className={`w-20 h-20 ${pendingAction.type === 'delete' ? 'bg-red-50 text-red-500' : 'bg-natural-sub text-natural-heading'} rounded-full flex items-center justify-center mx-auto shadow-inner`}>
          {pendingAction.type === 'delete' ? <Trash2 size={36} /> : <Brain size={36} />}
        </div>
        
        <div className="space-y-3">
          <h3 className={`text-2xl font-bold ${pendingAction.type === 'delete' ? 'text-red-600' : 'text-natural-heading'}`}>
             {pendingAction.type === 'delete' ? "Delete Session?" : "Commit to Memory Vault?"}
          </h3>
          <p className="text-base text-natural-muted leading-relaxed">
            {pendingAction.type === 'delete' 
              ? "This action is permanent. The session history will be removed from your records and cannot be recovered."
              : "This will distill your dialogue into high-signal insights and secure them within your Memory Vault for future resonance."}
          </p>
        </div>

        {isArchiving && archiveProgress && (
          <div className="bg-natural-sub/30 rounded-2xl p-4 border border-natural-border/40 text-left space-y-2">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-natural-muted">
              <span className="truncate max-w-[240px]">{archiveProgress.message}</span>
              <span>{archiveProgress.percent}%</span>
            </div>
            <div className="w-full bg-natural-sub/50 rounded-full h-1.5 overflow-hidden">
              <motion.div 
                className="bg-natural-heading h-full"
                initial={{ width: 0 }}
                animate={{ width: `${archiveProgress.percent}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
            <p className="text-[9px] text-natural-muted leading-tight">
              Cerebral context digestion in progress...
            </p>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            onClick={async () => {
              if (isArchiving) return;
              
              if (pendingAction.type === 'delete') {
                 handleDeleteSession(pendingAction.index);
              } else {
                 if (pendingAction.index === -1) {
                   await handleArchive();
                 } else {
                   await handleArchivePastSession(sessionHistory[pendingAction.index], pendingAction.index);
                 }
              }
              setPendingAction(null);
            }}
            className={`w-full py-5 text-white rounded-full text-sm font-black uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-2 ${pendingAction.type === 'delete' ? 'bg-red-500 hover:bg-red-600 active:scale-95' : 'bg-natural-heading hover:bg-natural-text active:scale-95'}`}
          >
            {isArchiving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Processing...
              </>
            ) : (
              pendingAction.type === 'delete' ? "Delete Permanently" : "Save to Memory Vault"
            )}
          </button>
          
          <button
            onClick={() => setPendingAction(null)}
            className="w-full py-5 bg-white border border-natural-border text-natural-muted rounded-full text-sm font-black uppercase tracking-widest hover:bg-natural-bg transition-all active:scale-95"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}