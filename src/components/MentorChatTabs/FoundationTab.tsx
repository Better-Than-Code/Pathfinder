import React from "react";
import { motion } from "motion/react";
import DecisionLab from "../DecisionLab";

export default function FoundationTab() {
  return (
    <motion.div 
      key="foundation-view"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-hide bg-natural-bg/30"
    >
      <div className="max-w-2xl mx-auto py-10 space-y-6">
        <header className="text-center space-y-2 mb-10">
          <h3 className="text-2xl serif text-natural-heading">Foundation Laboratory</h3>
          <p className="text-[10px] uppercase font-black tracking-widest text-natural-muted">Map your variables and test your intuition.</p>
        </header>
        <DecisionLab />
      </div>
    </motion.div>
  );
}
