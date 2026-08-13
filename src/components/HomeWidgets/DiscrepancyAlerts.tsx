import React from "react";
import { motion } from "motion/react";
import { AlertCircle, Brain, ArrowRight, Sparkles } from "lucide-react";
import { DiscrepancyAlert } from "../../services/mentor/discrepancyDetector";

interface DiscrepancyAlertsProps {
  alerts: DiscrepancyAlert[];
  onStartChat: (initialPrompt: string | null) => void;
}

export default function DiscrepancyAlerts({ alerts, onStartChat }: DiscrepancyAlertsProps) {
  if (alerts.length === 0) return null;

  // Show at most 2 critical alerts to avoid cognitive overload, prioritizing the longest unattended
  const criticalAlerts = alerts.slice(0, 2);

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-natural-muted">
          Active Discrepancy Audits ({alerts.length})
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {criticalAlerts.map((alert) => {
          const isHabit = alert.type === "habit";
          
          return (
            <motion.div
              key={alert.id}
              whileHover={{ scale: 1.01 }}
              className="relative p-6 rounded-[24px] bg-amber-50/30 border border-amber-500/10 hover:border-amber-500/20 shadow-xs transition-all space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-2.5">
                  <div className="p-2 bg-amber-500/10 text-amber-600 rounded-xl mt-0.5">
                    {isHabit ? <AlertCircle size={14} /> : <Brain size={14} />}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700/80">
                      {alert.title}
                    </h4>
                    <p className="text-[10px] text-natural-muted uppercase font-semibold tracking-wider">
                      {alert.daysUnattended} days unattended
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm font-serif italic text-natural-heading leading-relaxed">
                "{alert.description}"
              </p>

              <button
                onClick={() => {
                  const prompt = isHabit
                    ? `I noticed there is a discrepancy with my commitment: "${alert.itemText}". It has been ${alert.daysUnattended} days since I last completed it. Let's do a Socratic audit to identify the root causes, friction vectors, and how to get back on track.`
                    : `My core goal—"${alert.itemText}"—has been stagnant for ${alert.daysUnattended} days without progress or reflection. Let's do a Socratic deep-dive using the first-principles lens to uncover my internal obstacles and unhelpful mental loops.`;
                  onStartChat(prompt);
                }}
                className="w-full inline-flex items-center justify-between px-4 py-2.5 bg-amber-600/10 hover:bg-amber-600/15 text-amber-700 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all group/btn"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles size={11} />
                  Initiate Socratic Audit
                </span>
                <ArrowRight size={12} className="group-hover/btn:translate-x-0.5 transition-transform" />
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
