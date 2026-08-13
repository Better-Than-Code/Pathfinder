import { memoryService, Memory } from "./memoryService";

export interface FocusItem {
  id: string; // The Memory Vault memory ID
  content: string;
  recurrence: "daily" | "weekly";
  createdAt: number;
  isActive: boolean;
  completedDates?: string[]; // ISO date strings (e.g. YYYY-MM-DD)
  completedCount?: number;
  lastCompletedAt?: number;
  streak?: number;
}

const HABIT_META_KEY = "pathfinder_habit_meta";

interface HabitMeta {
  completedDates?: string[];
  recurrence?: "daily" | "weekly";
  isActive?: boolean;
}

export function getTodayStr(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function calculateStreak(completedDates: string[]): number {
  if (!completedDates || completedDates.length === 0) return 0;
  const set = new Set(completedDates);
  let streak = 0;
  let curr = new Date();
  
  const todayStr = getTodayStr();
  if (!set.has(todayStr)) {
    // If not completed today, check if completed yesterday to keep active streak
    curr.setDate(curr.getDate() - 1);
  }
  
  while (true) {
    const y = curr.getFullYear();
    const m = String(curr.getMonth() + 1).padStart(2, "0");
    const d = String(curr.getDate()).padStart(2, "0");
    const ds = `${y}-${m}-${d}`;
    if (set.has(ds)) {
      streak++;
      curr.setDate(curr.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function getStoredMetaMap(): Record<string, HabitMeta> {
  try {
    const stored = localStorage.getItem(HABIT_META_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (e) {
    return {};
  }
}

function saveStoredMetaMap(map: Record<string, HabitMeta>): void {
  try {
    localStorage.setItem(HABIT_META_KEY, JSON.stringify(map));
  } catch (e) {
    console.warn("[focusService] Failed to save habit metadata:", e);
  }
}

export const focusService = {
  /**
   * Retrieves habit items derived exclusively from the Memory Vault (Identity Vault).
   */
  getFocusItems(): FocusItem[] {
    const memories = memoryService.getMemories();
    const metaMap = getStoredMetaMap();

    // Filter memory vault items tagged with "habit" or in "Habits" subcategory
    const habitMemories = memories.filter(m => 
      !m.isForgotten && 
      (m.tags?.includes("habit") || m.subCategory === "Habits" || (m.category === "personal" && /^(practicing|habit|routine|trying to build|trying to break|stopped|doing|building|breaking):/i.test(m.content)))
    );

    return habitMemories.map(mem => {
      // Clean status prefix if any
      const cleanContent = mem.content
        .replace(/^(practicing|habit|routine|trying to build|trying to break|stopped|doing|building|breaking):\s*/i, "")
        .replace(/\s*\(Frequency:.*?\)/i, "")
        .trim();

      const meta = metaMap[mem.id] || metaMap[cleanContent] || {};
      const completedDates = meta.completedDates || [];
      const streak = calculateStreak(completedDates);

      return {
        id: mem.id,
        content: cleanContent || mem.content,
        recurrence: meta.recurrence || "daily",
        createdAt: mem.createdAt || Date.now(),
        isActive: meta.isActive !== false,
        completedDates,
        completedCount: completedDates.length,
        streak
      };
    });
  },

  /**
   * Synchronizes habits between Memory Vault and Focus Tracker.
   * Returns habits directly from Memory Vault.
   */
  syncWithMemoryVault(): FocusItem[] {
    return this.getFocusItems();
  },

  /**
   * Creates a new habit in the Memory Vault (the main source of truth).
   */
  saveFocusItem(content: string, recurrence: "daily" | "weekly" = "daily"): FocusItem {
    const cleanText = content.trim();

    // Check if already exists in Memory Vault
    const existingMemories = memoryService.getMemories();
    let memory = existingMemories.find(m => 
      !m.isForgotten && 
      (m.tags?.includes("habit") || m.subCategory === "Habits") &&
      m.content.toLowerCase().includes(cleanText.toLowerCase())
    );

    if (!memory) {
      memory = memoryService.saveMemory(`practicing: ${cleanText}`, "personal", ["habit"], "Habits");
    }

    // Save metadata
    const metaMap = getStoredMetaMap();
    metaMap[memory.id] = {
      ...(metaMap[memory.id] || {}),
      recurrence,
      isActive: true
    };
    saveStoredMetaMap(metaMap);

    const completedDates = metaMap[memory.id].completedDates || [];
    return {
      id: memory.id,
      content: cleanText,
      recurrence,
      createdAt: memory.createdAt,
      isActive: true,
      completedDates,
      completedCount: completedDates.length,
      streak: calculateStreak(completedDates)
    };
  },

  toggleCompletion(id: string, dateStr: string = getTodayStr()): FocusItem[] {
    const metaMap = getStoredMetaMap();
    const currentMeta = metaMap[id] || { completedDates: [] };
    const dates = currentMeta.completedDates || [];
    const hasCompleted = dates.includes(dateStr);

    let newDates: string[];
    if (hasCompleted) {
      newDates = dates.filter(d => d !== dateStr);
    } else {
      newDates = [...dates, dateStr];
    }

    metaMap[id] = {
      ...currentMeta,
      completedDates: newDates
    };
    saveStoredMetaMap(metaMap);

    return this.getFocusItems();
  },

  deleteFocusItem(id: string): void {
    // Delete memory from Memory Vault directly
    memoryService.deleteMemory(id);

    // Clean up metadata
    const metaMap = getStoredMetaMap();
    delete metaMap[id];
    saveStoredMetaMap(metaMap);
  },

  toggleFocus(id: string): void {
    const metaMap = getStoredMetaMap();
    const currentMeta = metaMap[id] || {};
    metaMap[id] = {
      ...currentMeta,
      isActive: currentMeta.isActive === false ? true : false
    };
    saveStoredMetaMap(metaMap);
  },

  isCompletedToday(item: FocusItem): boolean {
    const today = getTodayStr();
    return !!item.completedDates?.includes(today);
  }
};


