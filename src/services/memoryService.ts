export interface Memory {
  id: string;
  content: string;
  category: "personal" | "value" | "goal" | "constraint" | "session" | "book" | "wisdom" | "lesson" | "mood" | "site" | "daily_insight";
  createdAt: number;
  isForgotten?: boolean;
  imageUrl?: string;
}

const MEMORY_KEY = "pathfinder_memories";
const VALID_CATEGORIES = ["personal", "value", "goal", "constraint", "session", "book", "wisdom", "lesson", "mood", "site", "daily_insight"];

export const memoryService = {
  getMemories(): Memory[] {
    const stored = localStorage.getItem(MEMORY_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  isValidCategory(category: string): category is Memory["category"] {
    return VALID_CATEGORIES.includes(category);
  },

  saveMemory(content: string, category: Memory["category"]): Memory {
    if (!this.isValidCategory(category)) {
      throw new Error(`Invalid memory category: ${category}`);
    }
    const memories = this.getMemories();
    
    // Some categories should be grouped into a single list document for concise context
    // Others should remain separate entries (Books, Sites, Moods)
    const shouldGroup = !["book", "site", "mood"].includes(category);
    const existingList = shouldGroup ? memories.find(m => m.category === category) : null;

    if (existingList) {
      const updatedContent = `${existingList.content.trim()}\n• ${content.trim()}`;
      const updatedMemories = memories.map(m => 
        m.id === existingList.id ? { ...m, content: updatedContent } : m
      );
      localStorage.setItem(MEMORY_KEY, JSON.stringify(updatedMemories));
      return { ...existingList, content: updatedContent };
    } else {
      const listContent = shouldGroup ? `• ${content.trim()}` : content.trim();
      const newMemory: Memory = {
        id: Math.random().toString(36).substr(2, 9),
        content: listContent,
        category,
        createdAt: Date.now(),
        isForgotten: false,
      };
      localStorage.setItem(MEMORY_KEY, JSON.stringify([newMemory, ...memories]));
      return newMemory;
    }
  },

  deleteMemory(id: string): void {
    const memories = this.getMemories();
    localStorage.setItem(MEMORY_KEY, JSON.stringify(memories.filter(m => m.id !== id)));
  },

  restoreMemory(memory: Memory): void {
    const memories = this.getMemories();
    if (!memories.some(m => m.id === memory.id)) {
      localStorage.setItem(MEMORY_KEY, JSON.stringify([memory, ...memories]));
    }
  },

  updateMemory(id: string, content: string): void {
    const memories = this.getMemories();
    const updated = memories.map(m => 
      m.id === id ? { ...m, content } : m
    );
    localStorage.setItem(MEMORY_KEY, JSON.stringify(updated));
  },

  toggleForget(id: string): void {
    const memories = this.getMemories();
    const updated = memories.map(m => 
      m.id === id ? { ...m, isForgotten: !m.isForgotten } : m
    );
    localStorage.setItem(MEMORY_KEY, JSON.stringify(updated));
  },

  getCurrentMood(): Memory | null {
    return this.getMemories()
      .filter(m => m.category === "mood")
      .sort((a, b) => b.createdAt - a.createdAt)[0] || null;
  },

  getMoodHistory(): Memory[] {
    return this.getMemories()
      .filter(m => m.category === "mood")
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  logMood(mood: string, share: boolean): void {
    const memories = this.getMemories();
    const newMood: Memory = {
      id: `mood_${Date.now()}`,
      content: mood,
      category: "mood",
      createdAt: Date.now(),
      isForgotten: !share
    };
    localStorage.setItem(MEMORY_KEY, JSON.stringify([newMood, ...memories]));
  },

  upsertMemory(id: string, content: string, category: Memory["category"], imageUrl?: string): void {
    if (!this.isValidCategory(category)) {
      throw new Error(`Invalid memory category: ${category}`);
    }
    const memories = this.getMemories();
    const index = memories.findIndex(m => m.id === id);
    
    if (index !== -1) {
      memories[index] = { ...memories[index], content, imageUrl };
      localStorage.setItem(MEMORY_KEY, JSON.stringify(memories));
    } else {
      const newMemory: Memory = {
        id,
        content,
        category,
        createdAt: Date.now(),
        isForgotten: false,
        imageUrl
      };
      localStorage.setItem(MEMORY_KEY, JSON.stringify([newMemory, ...memories]));
    }
  },

  getFormattedContext(): string {
    const memories = this.getMemories().filter(m => !m.isForgotten);
    if (memories.length === 0) return "";
    
    return memories.map(m => {
      const dateStr = new Date(m.createdAt).toLocaleDateString();
      return `[${m.category.toUpperCase()} - ${dateStr}]: ${m.content}`;
    }).join("\n");
  }
};
