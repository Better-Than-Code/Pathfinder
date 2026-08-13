import { focusService, FocusItem } from "../focusService";
import { memoryService, Memory } from "../memoryService";

export interface DiscrepancyAlert {
  id: string;
  type: "habit" | "goal";
  title: string;
  description: string;
  itemText: string;
  daysUnattended: number;
}

export const discrepancyDetector = {
  /**
   * Evaluates active habits and goals against the timeline of recent activities and completions.
   * Returns high-signal discrepancy alerts representing gaps between intention and action.
   */
  detectDiscrepancies(): DiscrepancyAlert[] {
    const alerts: DiscrepancyAlert[] = [];
    const now = Date.now();
    const MS_PER_DAY = 24 * 60 * 60 * 1000;

    // 1. Analyze Active Habits
    try {
      const activeHabits = focusService.getFocusItems().filter(h => h.isActive);
      
      activeHabits.forEach(h => {
        let daysUnattended = 0;
        
        if (!h.completedDates || h.completedDates.length === 0) {
          // If never completed, calculate from creation age
          const ageDays = (now - h.createdAt) / MS_PER_DAY;
          if (ageDays >= 3) {
            daysUnattended = Math.floor(ageDays);
          }
        } else {
          // Find the latest completed date
          const parsedDates = h.completedDates.map(d => {
            const parts = d.split("-");
            if (parts.length === 3) {
              const year = parseInt(parts[0], 10);
              const month = parseInt(parts[1], 10) - 1;
              const day = parseInt(parts[2], 10);
              return new Date(year, month, day).getTime();
            }
            return new Date(d).getTime();
          });
          
          const maxDate = Math.max(...parsedDates);
          const elapsedDays = (now - maxDate) / MS_PER_DAY;
          if (elapsedDays >= 3) {
            daysUnattended = Math.floor(elapsedDays);
          }
        }

        if (daysUnattended >= 3) {
          alerts.push({
            id: `habit-${h.id}`,
            type: "habit",
            title: "Neglected Commitment",
            description: `It has been ${daysUnattended} days since you logged focus on your commitment: "${h.content}".`,
            itemText: h.content,
            daysUnattended
          });
        }
      });
    } catch (err) {
      console.error("[discrepancyDetector] Habit analysis failed:", err);
    }

    // 2. Analyze Active Core Goals
    try {
      const activeGoals = memoryService.getMemories().filter(m => m.category === "goal" && !m.isForgotten);
      
      // Filter recent memories and journals from the last 3 days to verify if progress was logged
      const recentMemories = memoryService.getMemories().filter(m => 
        m.category !== "goal" && 
        m.category !== "value" && 
        !m.isForgotten && 
        (now - m.createdAt) < 3 * MS_PER_DAY
      );

      activeGoals.forEach(g => {
        const goalAgeDays = (now - g.createdAt) / MS_PER_DAY;
        // Only evaluate goals that have been active for at least 3 days
        if (goalAgeDays < 3) return;

        // Tokenize goal content to verify overlap
        const goalTokens = g.content
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, "")
          .split(/\s+/)
          .filter(w => w.length > 3); // simple stopword/short-word filter

        if (goalTokens.length === 0) return;

        // Check if any recent memory or journal shares overlapping concepts
        let hasRecentProgress = false;

        for (const m of recentMemories) {
          const memLower = m.content.toLowerCase();
          
          // Check for direct substring matches of key words
          const matches = goalTokens.filter(t => memLower.includes(t));
          // If we have substantial match (e.g. at least 1-2 major tokens, or ratio-based)
          if (matches.length >= Math.min(2, goalTokens.length)) {
            hasRecentProgress = true;
            break;
          }
        }

        if (!hasRecentProgress) {
          alerts.push({
            id: `goal-${g.id}`,
            type: "goal",
            title: "Stagnant Aspiration",
            description: `No recent progress or reflection has been registered for your goal: "${g.content}".`,
            itemText: g.content,
            daysUnattended: Math.floor(goalAgeDays)
          });
        }
      });
    } catch (err) {
      console.error("[discrepancyDetector] Goal analysis failed:", err);
    }

    // Sort alerts so the most neglected item is shown first
    return alerts.sort((a, b) => b.daysUnattended - a.daysUnattended);
  }
};
