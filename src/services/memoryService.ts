export interface Memory {
  id: string;
  content: string;
  category: "personal" | "value" | "goal" | "constraint" | "session" | "book" | "wisdom" | "lesson" | "mood" | "site" | "daily_insight";
  subCategory?: string;
  tags?: string[];
  createdAt: number;
  isForgotten?: boolean;
  imageUrl?: string;
}

const MEMORY_KEY = "pathfinder_memories";
const VALID_CATEGORIES = ["personal", "value", "goal", "constraint", "session", "book", "wisdom", "lesson", "mood", "site", "daily_insight"];

/**
 * Memory Service: Core persistence layer for user wisdom and context.
 */
export const memoryService = {
  /**
   * Retrieves all memories from persistent storage with safety parsing.
   */
  getMemories(): Memory[] {
    try {
      const stored = localStorage.getItem(MEMORY_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error("Storage corruption detected in MemoryVault:", e);
      return [];
    }
  },

  isValidCategory(category: string): category is Memory["category"] {
    return VALID_CATEGORIES.includes(category);
  },

  /**
   * Commits a new memory to the vault, with intelligent grouping logic.
   */
  saveMemory(content: string, category: Memory["category"], tags?: string[], subCategory?: string): Memory {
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
      // Merge tags if we are grouping
      const updatedTags = Array.from(new Set([...(existingList.tags || []), ...(tags || [])]));
      const updatedMemories = memories.map(m => 
        m.id === existingList.id ? { ...m, content: updatedContent, tags: updatedTags } : m
      );
      localStorage.setItem(MEMORY_KEY, JSON.stringify(updatedMemories));
      return { ...existingList, content: updatedContent, tags: updatedTags };
    } else {
      const listContent = shouldGroup ? `• ${content.trim()}` : content.trim();
      const newMemory: Memory = {
        id: Math.random().toString(36).substr(2, 9),
        content: listContent,
        category,
        subCategory,
        tags,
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

  upsertMemory(id: string, content: string, category: Memory["category"], imageUrl?: string, tags?: string[], subCategory?: string): void {
    if (!this.isValidCategory(category)) {
      throw new Error(`Invalid memory category: ${category}`);
    }
    const memories = this.getMemories();
    const index = memories.findIndex(m => m.id === id);
    
    if (index !== -1) {
      memories[index] = { ...memories[index], content, imageUrl, tags, subCategory };
      localStorage.setItem(MEMORY_KEY, JSON.stringify(memories));
    } else {
      const newMemory: Memory = {
        id,
        content,
        category,
        subCategory,
        tags,
        createdAt: Date.now(),
        isForgotten: false,
        imageUrl
      };
      localStorage.setItem(MEMORY_KEY, JSON.stringify([newMemory, ...memories]));
    }
  },

  /**
   * Formats all non-forgotten memories into a consolidated context string.
   */
  getFormattedContext(): string {
    const memories = this.getMemories().filter(m => !m.isForgotten);
    if (memories.length === 0) return "";
    
    return memories.map(m => {
      const dateStr = new Date(m.createdAt).toLocaleDateString();
      const subCatStr = m.subCategory ? ` (${m.subCategory})` : "";
      const tagsStr = m.tags && m.tags.length > 0 ? ` [Tags: ${m.tags.join(", ")}]` : "";
      return `[${m.category.toUpperCase()}${subCatStr} - ${dateStr}]: ${m.content}${tagsStr}`;
    }).join("\n");
  },

  /**
   * Semantic search (keyword based) to retrieve most relevant context for a given prompt.
   */
  getRelevantContext(query: string, limit: number = 8): string {
    const memories = this.getMemories().filter(m => !m.isForgotten);
    if (memories.length === 0) return "";

    const lowerQuery = query.toLowerCase();
    const queryWords = lowerQuery.split(/\s+/).filter(w => w.length > 3);

    // Score memories by matching words and category
    const scoredMemories = memories.map(m => {
      let score = 0;
      const contentLower = m.content.toLowerCase();
      
      // Match query words
      queryWords.forEach(word => {
        if (contentLower.includes(word)) score += 2;
      });

      // Match category
      if (lowerQuery.includes(m.category.toLowerCase())) score += 3;
      
      // Recency bonus: slightly prefer newer memories
      const ageHours = (Date.now() - m.createdAt) / (1000 * 60 * 60);
      if (ageHours < 24) score += 1;

      return { memory: m, score };
    });

    // Sort by score and filter out zero-score unless it's very recent or high value
    const topMemories = scoredMemories
      .filter(ms => ms.score > 0 || ms.memory.category === "value" || ms.memory.category === "goal")
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(ms => ms.memory);

    if (topMemories.length === 0) return this.getFormattedContext(); // Fallback to basic if nothing matches

    return topMemories.map(m => {
      const dateStr = new Date(m.createdAt).toLocaleDateString();
      const subCatStr = m.subCategory ? ` (${m.subCategory})` : "";
      return `[RELEVANT_MEMORY: ${m.category.toUpperCase()}${subCatStr} - ${dateStr}]: ${m.content}`;
    }).join("\n");
  }
};
