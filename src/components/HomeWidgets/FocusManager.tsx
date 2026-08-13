import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, Flame, Plus, Trash2, Check, ExternalLink, Shield } from "lucide-react";
import { Tooltip } from "../Tooltip";
import { FocusItem, getTodayStr } from "../../services/focusService";

interface FocusManagerProps {
  focusItems: FocusItem[];
  activeFocusId: string | null;
  toggleFocusStatus: (id: string) => void;
  handleDeleteFocus: (id: string) => void;
  handleToggleCompletion: (id: string) => void;
  handleAddHabit: (content: string, recurrence: "daily" | "weekly") => void;
  onNavigate?: (tab: "vault" | "chat" | "profile") => void;
}

export default function FocusManager({
  focusItems,
  activeFocusId,
  toggleFocusStatus,
  handleDeleteFocus,
  handleToggleCompletion,
  handleAddHabit,
  onNavigate,
}: FocusManagerProps) {
  const [newHabitText, setNewHabitText] = useState("");
  const [recurrence, setRecurrence] = useState<"daily" | "weekly">("daily");
  const [isAdding, setIsAdding] = useState(false);

  const onSubmitNewHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitText.trim()) return;
    handleAddHabit(newHabitText.trim(), recurrence);
    setNewHabitText("");
    setIsAdding(false);
  };

  const todayStr = getTodayStr();

  return (
    <section className="card-natural p-6 md:p-8 space-y-6">
      <div className="flex justify-between items-center text-natural-muted">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-natural-heading">Habits & Focus Tracker</h2>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("profile")}
                className="text-[8px] font-bold uppercase tracking-wider text-natural-clay hover:underline flex items-center gap-0.5 bg-natural-clay/10 px-2 py-0.5 rounded-full"
                title="Manage habits in main source (Identity Vault)"
              >
                <Shield size={10} /> Main Source
              </button>
            )}
          </div>
          <p className="text-[10px] text-natural-muted mt-0.5">Tick off habits to track completion frequency</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-1.5 rounded-xl bg-natural-sage/10 text-natural-sage hover:bg-natural-sage hover:text-white transition-colors"
          title="Add new habit"
        >
          <Plus size={14} />
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={onSubmitNewHabit}
            className="space-y-3 bg-natural-sub/20 p-4 rounded-2xl border border-natural-border/30 overflow-hidden"
          >
            <input
              type="text"
              value={newHabitText}
              onChange={(e) => setNewHabitText(e.target.value)}
              placeholder="e.g. Read 20 mins, Drink water, Workout..."
              className="w-full bg-white border border-natural-border/30 focus:border-natural-sage/50 px-3.5 py-2 rounded-xl text-xs focus:outline-none"
              autoFocus
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1 bg-white p-1 rounded-xl border border-natural-border/20 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setRecurrence("daily")}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${recurrence === "daily" ? "bg-natural-sage text-white" : "text-natural-muted hover:text-natural-text"}`}
                >
                  Daily
                </button>
                <button
                  type="button"
                  onClick={() => setRecurrence("weekly")}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${recurrence === "weekly" ? "bg-natural-sage text-white" : "text-natural-muted hover:text-natural-text"}`}
                >
                  Weekly
                </button>
              </div>

              <button
                type="submit"
                disabled={!newHabitText.trim()}
                className="px-4 py-1.5 bg-natural-sage text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-natural-sage/90 transition-colors disabled:opacity-50"
              >
                Save Habit
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1 scrollbar-hide">
        {focusItems.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed border-natural-border/40 rounded-3xl space-y-2">
            <p className="text-xs text-natural-muted font-medium">No habits registered in Identity Vault.</p>
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="text-[10px] uppercase font-bold tracking-wider text-natural-sage hover:underline"
            >
              + Create your first habit
            </button>
          </div>
        ) : (
          focusItems.map((item, itemIdx) => {
            const isDoneToday = item.completedDates?.includes(todayStr);
            const streak = item.streak || 0;
            const count = item.completedCount || 0;

            return (
              <motion.div
                layout
                key={`focus-item-${item.id || itemIdx}-${itemIdx}`}
                className={`p-4 rounded-2xl transition-all duration-300 relative group border ${
                  isDoneToday
                    ? "bg-emerald-50/50 border-emerald-200/60 shadow-sm"
                    : "bg-white/60 border-natural-border/20 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Tick Button */}
                  <button
                    type="button"
                    onClick={() => handleToggleCompletion(item.id)}
                    className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                      isDoneToday
                        ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30 scale-105"
                        : "border-2 border-natural-border hover:border-natural-sage text-transparent hover:text-natural-sage/40"
                    }`}
                    title={isDoneToday ? "Mark as pending for today" : "Tick off habit for today"}
                  >
                    <Check size={14} strokeWidth={3} className={isDoneToday ? "opacity-100" : "opacity-0 group-hover:opacity-100"} />
                  </button>

                  {/* Content - Clickable to open Identity Vault main source */}
                  <div 
                    className="flex-1 min-w-0 cursor-pointer group/content"
                    onClick={() => onNavigate?.("profile")}
                    title="Click to view/edit habit in main source (Identity Vault)"
                  >
                    <p className={`text-xs font-serif leading-snug transition-all flex items-center gap-1.5 ${
                      isDoneToday ? "line-through text-natural-muted/70 italic" : "text-natural-heading font-medium group-hover/content:text-natural-clay"
                    }`}>
                      <span>{item.content}</span>
                      <ExternalLink size={11} className="opacity-0 group-hover/content:opacity-100 transition-opacity text-natural-clay shrink-0" />
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider ${
                        item.recurrence === "daily" ? "bg-natural-sage/10 text-natural-sage" : "bg-natural-clay/10 text-natural-clay"
                      }`}>
                        {item.recurrence}
                      </span>

                      <span className="text-[9px] font-bold text-natural-muted/80 flex items-center gap-1">
                        <CheckCircle2 size={10} className="text-emerald-600/70" />
                        {count} {count === 1 ? "completion" : "completions"}
                      </span>

                      {streak > 0 && (
                        <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md flex items-center gap-0.5 border border-amber-200/50">
                          <Flame size={10} className="fill-amber-500 text-amber-500" />
                          {streak}d streak
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {onNavigate && (
                      <Tooltip content="Edit in Identity Vault">
                        <button
                          type="button"
                          onClick={() => onNavigate("profile")}
                          className="p-1.5 text-natural-muted hover:text-natural-clay transition-colors rounded-lg hover:bg-natural-clay/10"
                        >
                          <Shield size={13} />
                        </button>
                      </Tooltip>
                    )}
                    <Tooltip content="Delete from main source">
                      <button
                        type="button"
                        onClick={() => handleDeleteFocus(item.id)}
                        className="p-1.5 text-natural-muted hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                      >
                        <Trash2 size={13} />
                      </button>
                    </Tooltip>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </section>
  );
}

