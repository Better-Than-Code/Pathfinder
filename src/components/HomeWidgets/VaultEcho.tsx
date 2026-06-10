import React from "react";
import { Database, Quote, MessageSquare } from "lucide-react";
import { motion } from "motion/react";
import { Memory, memoryService } from "../../services/memoryService";
import { Tooltip } from "../Tooltip";

interface VaultEchoProps {
  vaultEcho: Memory | null;
  setVaultEcho: (val: Memory | null) => void;
  onStartChat: (initialPrompt: string | null) => void;
}

export default function VaultEcho({ vaultEcho, setVaultEcho, onStartChat }: VaultEchoProps) {
  if (!vaultEcho) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-natural p-5 sm:p-8 md:p-10 bg-natural-sage/5 border-natural-sage/20 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-5 sm:p-8 opacity-5 group-hover:rotate-12 transition-transform duration-700">
        <Database size={60} className="sm:w-20 sm:h-20" />
      </div>
      <div className="flex justify-between items-start mb-4 sm:mb-6 md:mb-8">
        <div>
          <h4 className="text-[10px] uppercase tracking-widest font-black text-natural-sage mb-1.5 sm:mb-2">Vault Flashback</h4>
          <h3 className="text-xl sm:text-2xl serif text-natural-heading italic">Resonating from your past...</h3>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-natural-muted bg-white/50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg backdrop-blur-sm">
            {vaultEcho.category}
          </span>
          <span className="text-[8px] text-natural-muted font-bold opacity-40">{new Date(vaultEcho.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
      
      <div className="relative">
        <Quote size={30} className="absolute -top-5 -left-3 text-natural-sage opacity-10 sm:w-10 sm:h-10 sm:-top-6 sm:-left-4" />
        <p className="text-base sm:text-lg md:text-xl serif italic text-natural-text leading-relaxed mb-6 sm:mb-8 md:mb-10 max-w-2xl relative z-10 pl-2">
          "{vaultEcho.content.replace(/^• /, '')}"
        </p>
      </div>

      <div className="flex flex-wrap gap-3 sm:gap-4 items-center">
        <button 
          onClick={() => onStartChat(`I'm thinking about this entry from my memory vault: ${vaultEcho.content}`)}
          className="px-6 sm:px-8 py-2.5 sm:py-3 bg-natural-sage text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-natural-sage/10 flex items-center gap-2 group/btn"
        >
          <MessageSquare size={12} className="sm:w-3.5 sm:h-3.5 group-hover/btn:scale-110 transition-transform" /> Re-explore this Insight
        </button>
        <button 
          onClick={() => {
            const memories = memoryService.getMemories().filter(m => !m.isForgotten && m.category !== 'mood' && m.id !== vaultEcho.id);
            if (memories.length > 0) {
              setVaultEcho(memories[Math.floor(Math.random() * memories.length)]);
            }
          }}
          className="text-[10px] font-black uppercase tracking-widest text-natural-muted hover:text-natural-heading transition-colors"
        >
          <Tooltip content="See a different memory from your vault">
            Shuffle Flashback
          </Tooltip>
        </button>
      </div>
    </motion.div>
  );
}
