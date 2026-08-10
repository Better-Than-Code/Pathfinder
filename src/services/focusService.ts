export interface FocusItem {
  id: string;
  content: string;
  recurrence: "daily" | "weekly";
  createdAt: number;
  isActive: boolean;
  completedDates?: string[]; // ISO date strings (e.g. YYYY-MM-DD)
  completedCount?: number;
  lastCompletedAt?: number;
  streak?: number;
}

const FOCUS_KEY = "pathfinder_recurring_focus";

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

const DEFAULT_HABITS: FocusItem[] = [
  {
    id: "habit-1",
    content: "Daily Reflection & Meditation",
    recurrence: "daily",
    createdAt: Date.now() - 86400000 * 5,
    isActive: true,
    completedDates: [getTodayStr()],
    completedCount: 4,
    streak: 1
  },
  {
    id: "habit-2",
    content: "Hydration & Physical Movement",
    recurrence: "daily",
    createdAt: Date.now() - 86400000 * 10,
    isActive: true,
    completedDates: [],
    completedCount: 7,
    streak: 0
  },
  {
    id: "habit-3",
    content: "Weekly Deep Reading & Journaling",
    recurrence: "weekly",
    createdAt: Date.now() - 86400000 * 14,
    isActive: true,
    completedDates: [],
    completedCount: 2,
    streak: 0
  }
];

export const focusService = {
  getFocusItems(): FocusItem[] {
    const stored = localStorage.getItem(FOCUS_KEY);
    if (!stored) {
      localStorage.setItem(FOCUS_KEY, JSON.stringify(DEFAULT_HABITS));
      return DEFAULT_HABITS;
    }
    try {
      const parsed: FocusItem[] = JSON.parse(stored);
      return parsed.map(item => ({
        ...item,
        completedDates: item.completedDates || [],
        completedCount: item.completedCount ?? (item.completedDates?.length || 0),
        streak: item.streak ?? calculateStreak(item.completedDates || [])
      }));
    } catch (e) {
      return DEFAULT_HABITS;
    }
  },

  saveFocusItem(content: string, recurrence: "daily" | "weekly" = "daily"): FocusItem {
    const items = this.getFocusItems();
    const newItem: FocusItem = {
      id: Math.random().toString(36).substr(2, 9),
      content: content.trim(),
      recurrence,
      createdAt: Date.now(),
      isActive: true,
      completedDates: [],
      completedCount: 0,
      streak: 0
    };
    const updated = [newItem, ...items];
    localStorage.setItem(FOCUS_KEY, JSON.stringify(updated));
    return newItem;
  },

  toggleCompletion(id: string, dateStr: string = getTodayStr()): FocusItem[] {
    const items = this.getFocusItems();
    const updated = items.map(item => {
      if (item.id !== id) return item;

      const dates = item.completedDates || [];
      const hasCompleted = dates.includes(dateStr);
      let newDates: string[];

      if (hasCompleted) {
        newDates = dates.filter(d => d !== dateStr);
      } else {
        newDates = [...dates, dateStr];
      }

      const streak = calculateStreak(newDates);
      return {
        ...item,
        completedDates: newDates,
        completedCount: newDates.length,
        lastCompletedAt: hasCompleted ? item.lastCompletedAt : Date.now(),
        streak
      };
    });

    localStorage.setItem(FOCUS_KEY, JSON.stringify(updated));
    return updated;
  },

  deleteFocusItem(id: string): void {
    const items = this.getFocusItems();
    localStorage.setItem(FOCUS_KEY, JSON.stringify(items.filter(i => i.id !== id)));
  },

  toggleFocus(id: string): void {
    const items = this.getFocusItems();
    const updated = items.map(i => 
      i.id === id ? { ...i, isActive: !i.isActive } : i
    );
    localStorage.setItem(FOCUS_KEY, JSON.stringify(updated));
  },

  isCompletedToday(item: FocusItem): boolean {
    const today = getTodayStr();
    return !!item.completedDates?.includes(today);
  }
};
