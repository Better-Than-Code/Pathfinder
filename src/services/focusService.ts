export interface FocusItem {
  id: string;
  content: string;
  recurrence: "daily" | "weekly";
  createdAt: number;
  isActive: boolean;
}

const FOCUS_KEY = "pathfinder_recurring_focus";

export const focusService = {
  getFocusItems(): FocusItem[] {
    const stored = localStorage.getItem(FOCUS_KEY);
    return stored ? JSON.parse(stored) : [];
  },
  
  saveFocusItem(content: string, recurrence: "daily" | "weekly"): FocusItem {
    const items = this.getFocusItems();
    const newItem: FocusItem = {
      id: Math.random().toString(36).substr(2, 9),
      content: content.trim(),
      recurrence,
      createdAt: Date.now(),
      isActive: true
    };
    localStorage.setItem(FOCUS_KEY, JSON.stringify([newItem, ...items]));
    return newItem;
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
  }
};
