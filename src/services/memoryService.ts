export interface Memory {
  id: string;
  content: string;
  category: "personal" | "value" | "goal" | "constraint" | "session" | "book" | "wisdom" | "lesson" | "mood" | "site" | "daily_insight" | "journal";
  subCategory?: string;
  tags?: string[];
  createdAt: number;
  isForgotten?: boolean;
  imageUrl?: string;
  relatedEntityIds?: string[];
}

const MEMORY_KEY = "pathfinder_memories";
const VALID_CATEGORIES = ["personal", "value", "goal", "constraint", "session", "book", "wisdom", "lesson", "mood", "site", "daily_insight", "journal"];

/**
 * Checks if two strings are duplicate or semantically highly redundant.
 * Uses exact match, character trigram overlaps, and token overlap indicators.
 */
const STOPWORDS = new Set([
  "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", "yours", 
  "yourself", "yourselves", "he", "him", "his", "himself", "she", "her", "hers", 
  "herself", "it", "its", "itself", "they", "them", "their", "theirs", "themselves", 
  "what", "which", "who", "whom", "this", "that", "these", "those", "am", "is", "are", 
  "was", "were", "be", "been", "being", "have", "has", "had", "having", "do", "does", 
  "did", "doing", "a", "an", "the", "and", "but", "if", "or", "because", "as", "until", 
  "while", "of", "at", "by", "for", "with", "about", "against", "between", "into", 
  "through", "during", "before", "after", "above", "below", "to", "from", "up", "down", 
  "in", "out", "on", "off", "over", "under", "again", "further", "then", "once", "here", 
  "there", "when", "where", "why", "how", "all", "any", "both", "each", "few", "more", 
  "most", "other", "some", "such", "no", "nor", "not", "only", "own", "same", "so", 
  "than", "too", "very", "s", "t", "can", "will", "just", "don", "should", "now", "was",
  "were", "trying", "been", "mostly", "about", "like", "actually"
]);

function stemWord(word: string): string {
  let w = word.trim().toLowerCase();
  if (w.length <= 2) return w;

  // Synonyms and concept grouping map to capture high-level equivalence
  const synonyms: { [key: string]: string } = {
    incarceration: "prison",
    incarcerated: "prison",
    imprisoned: "prison",
    imprison: "prison",
    jail: "prison",
    jails: "prison",
    hometown: "origin",
    hometowns: "origin",
    native: "origin",
    raised: "origin",
    upbringing: "origin",
    freedoms: "free",
    freedom: "free",
    freely: "free",
    career: "job",
    employment: "job",
    profession: "job",
    work: "job",
    obstacle: "struggle",
    barrier: "struggle",
    hardship: "struggle",
    difficulty: "struggle",
    challenge: "struggle",
    struggles: "struggle",
    struggling: "struggle",
    struggled: "struggle",
    releasing: "release",
    released: "release",
    learning: "learn",
    learned: "learn",
    learns: "learn",
    studying: "study",
    studied: "study",
    studies: "study",
    reading: "read",
    reads: "read",
    watching: "watch",
    watches: "watch",
    watched: "watch",
    practice: "habit",
    practices: "habit",
    practicing: "habit",
    routine: "habit",
    routines: "habit",
    friend: "relation",
    family: "relation",
    colleague: "relation",
    coworker: "relation",
    partner: "relation",
    husband: "relation",
    wife: "relation",
    brother: "relation",
    sister: "relation",
    parent: "relation",
    mother: "relation",
    father: "relation"
  };

  if (synonyms[w]) return synonyms[w];

  // Standard suffix stripping
  if (w.endsWith("ingly")) w = w.slice(0, -5);
  else if (w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.endsWith("ly")) w = w.slice(0, -2);
  else if (w.endsWith("tion")) w = w.slice(0, -4) + "t";
  else if (w.endsWith("ment")) w = w.slice(0, -4);
  else if (w.endsWith("ness")) w = w.slice(0, -4);
  else if (w.endsWith("ful")) w = w.slice(0, -3);
  else if (w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us") && !w.endsWith("is") && !w.endsWith("as")) w = w.slice(0, -1);

  // Re-check synonyms on stemmed root
  if (synonyms[w]) return synonyms[w];

  return w;
}

function normalizeNumbers(str: string): string {
  const numberWords: { [key: string]: string } = {
    one: "1", two: "2", three: "3", four: "4", five: "5",
    six: "6", seven: "7", eight: "8", nine: "9", ten: "10"
  };
  return str.split(" ").map(w => numberWords[w] || w).join(" ");
}

/**
 * Checks if two strings are duplicate or semantically highly redundant.
 * Uses exact match, a stopword-filtered Jaccard token index, character trigram overlays, and token-level subset containment.
 */
export function isDuplicateString(str1: string, str2: string): boolean {
  // If they are JSON book/media objects, compare titles and authors
  if (str1.includes('"title"') && str2.includes('"title"')) {
    try {
      const b1 = JSON.parse(str1);
      const b2 = JSON.parse(str2);
      if (b1 && b2 && typeof b1 === 'object' && typeof b2 === 'object') {
        const title1 = (b1.title || "").trim().toLowerCase();
        const title2 = (b2.title || "").trim().toLowerCase();
        const author1 = (b1.author || "").trim().toLowerCase();
        const author2 = (b2.author || "").trim().toLowerCase();
        
        if (title1 && title2 && title1 === title2) {
          // If authors are also very similar or one is unknown/missing
          if (!author1 || !author2 || author1 === author2 || author1.includes(author2) || author2.includes(author1)) {
            return true;
          }
        }
      }
    } catch (e) {
      // Not valid JSON or parse failure, fallback to text comparison
    }
  }

  const s1 = normalizeNumbers(str1.trim().toLowerCase());
  const s2 = normalizeNumbers(str2.trim().toLowerCase());
  
  if (s1 === s2) return true;
  
  // Strip non-alphanumeric except spaces
  const clean1 = s1.replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
  const clean2 = s2.replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
  
  if (clean1 === clean2) return true;
  
  // Containment of one exact string in the other
  if (clean1.length > 8 && clean2.length > 8) {
    if (clean1.includes(clean2) || clean2.includes(clean1)) {
      return true;
    }
  }

  // Tokenization & Stopwords removal
  const tokens1 = clean1.split(" ").filter(w => w.length > 0);
  const tokens2 = clean2.split(" ").filter(w => w.length > 0);

  // Extract number digit tokens to ensure factual alignment
  const digits1 = tokens1.filter(t => /^\d+$/.test(t));
  const digits2 = tokens2.filter(t => /^\d+$/.test(t));
  if (digits1.length > 0 && digits2.length > 0) {
    const sorted1 = [...digits1].sort().join(",");
    const sorted2 = [...digits2].sort().join(",");
    if (sorted1 !== sorted2) {
      return false; // numbers disagree, distinct factual content!
    }
  }

  const filtered1 = tokens1.filter(w => !STOPWORDS.has(w));
  const filtered2 = tokens2.filter(w => !STOPWORDS.has(w));

  const active1 = filtered1.length > 0 ? filtered1 : tokens1;
  const active2 = filtered2.length > 0 ? filtered2 : tokens2;

  // Apply stemming & synonym normalization
  const stemmed1 = active1.map(stemWord);
  const stemmed2 = active2.map(stemWord);

  const set1 = new Set(stemmed1);
  const set2 = new Set(stemmed2);

  let intersectCount = 0;
  set1.forEach(w => {
    if (set2.has(w)) intersectCount++;
  });

  // Calculate Jaccard similarity index: intersection / union
  const unionSize = set1.size + set2.size - intersectCount;
  if (unionSize > 0) {
    const jaccard = intersectCount / unionSize;
    if (jaccard >= 0.52) {
      return true;
    }
  }

  // Calculate token-level subset containment
  const minSize = Math.min(set1.size, set2.size);
  if (minSize > 0) {
    const containment = intersectCount / minSize;
    // If >70% of key informative terms overlap
    if (containment >= 0.70) {
      return true;
    }
  }

  // Trigram fall-through similarity check
  const getTrigrams = (s: string) => {
    const chars = s.replace(/\s+/g, "");
    const tg = new Set<string>();
    for (let i = 0; i < chars.length - 2; i++) {
      tg.add(chars.substring(i, i + 3));
    }
    return tg;
  };

  const tg1 = getTrigrams(clean1);
  const tg2 = getTrigrams(clean2);

  if (tg1.size > 0 && tg2.size > 0) {
    let intersection = 0;
    tg1.forEach(t => {
      if (tg2.has(t)) intersection++;
    });

    const overlap = intersection / Math.min(tg1.size, tg2.size);
    if (overlap > 0.75) return true;
  }

  return false;
}

/**
 * Merges two highly matching details, preserving the base information while adding chronological transitions cleanly.
 */
export function mergeTwoDetails(oldStr: string, newStr: string): string {
  const o = oldStr.trim();
  const n = newStr.trim();
  
  if (o === n) return n;
  
  const oLower = o.toLowerCase();
  const nLower = n.toLowerCase();

  // If one exactly contains the other, prefer the longer one as it is richer
  if (oLower.includes(nLower)) return o;
  if (nLower.includes(oLower)) return n;

  // Clean the reference suffix if existing to keep updates unnested
  let baseOld = o;
  if (baseOld.includes(" (Updated:")) {
    baseOld = baseOld.split(" (Updated:")[0].trim();
  } else if (baseOld.includes(" (Update:")) {
    baseOld = baseOld.split(" (Update:")[0].trim();
  }

  // If after clean-up the base is identical to the new string, return new
  if (baseOld.toLowerCase() === nLower) return n;

  return `${baseOld} (Updated: ${n})`;
}

const changeListeners: (() => void)[] = [];

function notifyChangeListeners() {
  changeListeners.forEach(cb => {
    try {
      cb();
    } catch (err) {
      console.error("Error in memory change listener:", err);
    }
  });
}

/**
 * Memory Service: Core persistence layer for user wisdom and context.
 */
export const memoryService = {
  registerChangeListener(cb: () => void) {
    changeListeners.push(cb);
  },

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
   * Evaluates if a memory entry already exists/matches within the stored archives.
   */
  checkIsDuplicate(content: string, category: Memory["category"], subCategory?: string): boolean {
    if (!this.isValidCategory(category)) return false;
    const memories = this.getMemories();
    const shouldGroup = !["book", "site", "mood", "session", "personal"].includes(category);

    if (!shouldGroup) {
      const duplicate = memories.find(m => 
        m.category === category && 
        m.isForgotten !== true && 
        (subCategory ? m.subCategory === subCategory : !m.subCategory) &&
        isDuplicateString(m.content, content)
      );
      return !!duplicate;
    } else {
      const existingList = memories.find(m => 
        m.category === category && 
        (subCategory ? m.subCategory === subCategory : !m.subCategory)
      );
      if (existingList) {
        const existingBullets = existingList.content
          .split("\n")
          .map(line => line.replace(/^•\s*/, "").trim())
          .filter(Boolean);

        const duplicateIdx = existingBullets.findIndex(b => isDuplicateString(b, content));
        return duplicateIdx !== -1;
      }
    }
    return false;
  },

  /**
   * Commits a new memory to the vault, with intelligent grouping logic and deduplication checks.
   */
  saveMemory(content: string, category: Memory["category"], tags?: string[], subCategory?: string, relatedEntityIds?: string[]): Memory {
    if (!this.isValidCategory(category)) {
      throw new Error(`Invalid memory category: ${category}`);
    }
    const memories = this.getMemories();
    
    // Evaluate if this specific category groups documents, or keeps separate entries (Books, Sites, Moods, Sessions, Personal)
    const shouldGroup = !["book", "site", "mood", "session", "personal"].includes(category);

    if (!shouldGroup) {
      // If we are saving a session and the specific session ID is provided via subCategory
      if (category === "session" && subCategory) {
        const existingSession = memories.find(m => m.category === "session" && m.subCategory === subCategory);
        if (existingSession) {
          console.log(`[MemoryService] Updating existing session summary for sessionId: ${subCategory}`);
          const updatedMemories = memories.map(m => 
            m.id === existingSession.id ? { ...m, content: content.trim(), tags: Array.from(new Set([...(existingSession.tags || []), ...(tags || [])])), relatedEntityIds: Array.from(new Set([...(existingSession.relatedEntityIds || []), ...(relatedEntityIds || [])])) } : m
          );
          localStorage.setItem(MEMORY_KEY, JSON.stringify(updatedMemories));
          notifyChangeListeners();
          return { ...existingSession, content: content.trim(), tags: Array.from(new Set([...(existingSession.tags || []), ...(tags || [])])), relatedEntityIds: Array.from(new Set([...(existingSession.relatedEntityIds || []), ...(relatedEntityIds || [])])) };
        }
      }

      // Check for identical separate memory of the exact same category and subCategory combination
      const duplicate = memories.find(m => 
        m.category === category && 
        (subCategory ? m.subCategory === subCategory : !m.subCategory) &&
        isDuplicateString(m.content, content)
      );
      if (duplicate) {
        // Merge them and write back!
        const mergedContent = mergeTwoDetails(duplicate.content, content);
        console.log(`[MemoryService] Merged similar independent memories:\nOld: "${duplicate.content}"\nNew: "${content}"\nResult: "${mergedContent}"`);
        
        const updatedTags = Array.from(new Set([...(duplicate.tags || []), ...(tags || [])]));
        const updatedRelations = Array.from(new Set([...(duplicate.relatedEntityIds || []), ...(relatedEntityIds || [])]));
        const updatedMemories = memories.map(m => 
          m.id === duplicate.id ? { ...m, content: mergedContent, tags: updatedTags, relatedEntityIds: updatedRelations } : m
        );
        localStorage.setItem(MEMORY_KEY, JSON.stringify(updatedMemories));
        notifyChangeListeners();
        return { ...duplicate, content: mergedContent, tags: updatedTags, relatedEntityIds: updatedRelations };
      }
    } else {
      const existingList = memories.find(m => 
        m.category === category && 
        (subCategory ? m.subCategory === subCategory : !m.subCategory)
      );
      if (existingList) {
        // Split existing aggregate list by bullet-point entries
        const existingBullets = existingList.content
          .split("\n")
          .map(line => line.replace(/^•\s*/, "").trim())
          .filter(Boolean);

        const duplicateIdx = existingBullets.findIndex(b => isDuplicateString(b, content));
        if (duplicateIdx !== -1) {
          const matchedOld = existingBullets[duplicateIdx];
          const mergedBullet = mergeTwoDetails(matchedOld, content);
          console.log(`[MemoryService] Merged similar bullet points: \nOld: "${matchedOld}"\nNew: "${content}"\nResult: "${mergedBullet}"`);
          
          existingBullets[duplicateIdx] = mergedBullet;
          
          // Re-assemble list with the merged bullet point
          const updatedContent = existingBullets.map(b => `• ${b}`).join("\n");
          // Merge tags if we are grouping
          const updatedTags = Array.from(new Set([...(existingList.tags || []), ...(tags || [])]));
          const updatedRelations = Array.from(new Set([...(existingList.relatedEntityIds || []), ...(relatedEntityIds || [])]));
          const updatedMemories = memories.map(m => 
            m.id === existingList.id ? { ...m, content: updatedContent, tags: updatedTags, relatedEntityIds: updatedRelations } : m
          );
          localStorage.setItem(MEMORY_KEY, JSON.stringify(updatedMemories));
          notifyChangeListeners();
          return { ...existingList, content: updatedContent, tags: updatedTags, relatedEntityIds: updatedRelations };
        }

        const updatedContent = `${existingList.content.trim()}\n• ${content.trim()}`;
        // Merge tags if we are grouping
        const updatedTags = Array.from(new Set([...(existingList.tags || []), ...(tags || [])]));
        const updatedRelations = Array.from(new Set([...(existingList.relatedEntityIds || []), ...(relatedEntityIds || [])]));
        const updatedMemories = memories.map(m => 
          m.id === existingList.id ? { ...m, content: updatedContent, tags: updatedTags, relatedEntityIds: updatedRelations } : m
        );
        localStorage.setItem(MEMORY_KEY, JSON.stringify(updatedMemories));
        notifyChangeListeners();
        return { ...existingList, content: updatedContent, tags: updatedTags, relatedEntityIds: updatedRelations };
      }
    }

    // New unique memory
    const listContent = shouldGroup ? `• ${content.trim()}` : content.trim();
    const newMemory: Memory = {
      id: Math.random().toString(36).substr(2, 9),
      content: listContent,
      category,
      subCategory,
      tags,
      createdAt: Date.now(),
      isForgotten: false,
      relatedEntityIds: relatedEntityIds || []
    };
    localStorage.setItem(MEMORY_KEY, JSON.stringify([newMemory, ...memories]));
    notifyChangeListeners();
    return newMemory;
  },

  deleteMemory(id: string): void {
    const memories = this.getMemories();
    localStorage.setItem(MEMORY_KEY, JSON.stringify(memories.filter(m => m.id !== id)));
    notifyChangeListeners();
  },

  restoreMemory(memory: Memory): void {
    const memories = this.getMemories();
    if (!memories.some(m => m.id === memory.id)) {
      localStorage.setItem(MEMORY_KEY, JSON.stringify([memory, ...memories]));
      notifyChangeListeners();
    }
  },

  updateMemory(id: string, content: string): void {
    const memories = this.getMemories();
    const updated = memories.map(m => 
      m.id === id ? { ...m, content } : m
    );
    localStorage.setItem(MEMORY_KEY, JSON.stringify(updated));
    notifyChangeListeners();
  },

  toggleForget(id: string): void {
    const memories = this.getMemories();
    const updated = memories.map(m => 
      m.id === id ? { ...m, isForgotten: !m.isForgotten } : m
    );
    localStorage.setItem(MEMORY_KEY, JSON.stringify(updated));
    notifyChangeListeners();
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
    notifyChangeListeners();
  },

  upsertMemory(id: string, content: string, category: Memory["category"], imageUrl?: string, tags?: string[], subCategory?: string, relatedEntityIds?: string[]): void {
    if (!this.isValidCategory(category)) {
      throw new Error(`Invalid memory category: ${category}`);
    }
    const memories = this.getMemories();
    const index = memories.findIndex(m => m.id === id);
    
    if (index !== -1) {
      memories[index] = { 
        ...memories[index], 
        content, 
        imageUrl, 
        tags, 
        subCategory, 
        relatedEntityIds: Array.from(new Set([...(memories[index].relatedEntityIds || []), ...(relatedEntityIds || [])])) 
      };
      localStorage.setItem(MEMORY_KEY, JSON.stringify(memories));
      notifyChangeListeners();
    } else {
      const newMemory: Memory = {
        id,
        content,
        category,
        subCategory,
        tags,
        createdAt: Date.now(),
        isForgotten: false,
        imageUrl,
        relatedEntityIds: relatedEntityIds || []
      };
      localStorage.setItem(MEMORY_KEY, JSON.stringify([newMemory, ...memories]));
      notifyChangeListeners();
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
   * Semantic Vector Search (RAG) + Temporal Decay Weighting + Immutable Anchor Protection.
   */
  getRelevantContext(query: string, limit: number = 8): string {
    const memories = this.getMemories().filter(m => !m.isForgotten);
    if (memories.length === 0) return "";

    const lowerQuery = query.toLowerCase();
    const queryTokens = lowerQuery
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter(w => w.length > 2 && !STOPWORDS.has(w))
      .map(stemWord);

    // Concept expansion
    const expandedTokens = new Set<string>(queryTokens);
    const CONCEPT_MAP: Record<string, string[]> = {
      overwhelmed: ["burnout", "workload", "stress", "anxiety", "pressure", "exhausted", "job", "work", "busy", "drained"],
      burnout: ["overwhelmed", "workload", "stress", "exhausted", "fatigue", "job", "career"],
      work: ["job", "career", "office", "profession", "boss", "colleague", "workload", "project", "client"],
      sad: ["grief", "heavy", "down", "depressed", "sorrow", "crying", "heartbreak", "loss"],
      goal: ["aspiration", "ambition", "target", "milestone", "future", "vision", "dream", "plan"],
      relationship: ["partner", "wife", "husband", "friend", "family", "conflict", "love", "marriage", "date"],
      health: ["body", "workout", "exercise", "sleep", "diet", "energy", "fitness", "medical"],
      fear: ["anxiety", "worry", "scared", "phobia", "uncertainty", "dread", "insecurity"],
      money: ["finance", "budget", "income", "salary", "debt", "savings", "wealth", "business"]
    };

    queryTokens.forEach(t => {
      if (CONCEPT_MAP[t]) {
        CONCEPT_MAP[t].forEach(c => expandedTokens.add(stemWord(c)));
      }
    });

    const now = Date.now();

    // Score memories using Cosine TF-IDF + Concept Expansion + Temporal Recency
    const scoredMemories = memories.map(m => {
      const contentLower = m.content.toLowerCase();
      const memTokens = contentLower
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .filter(w => w.length > 2 && !STOPWORDS.has(w))
        .map(stemWord);

      const memTokenSet = new Set(memTokens);

      // 1. Direct and Expanded Token Intersections (Vector overlap)
      let directMatches = 0;
      let expandedMatches = 0;

      queryTokens.forEach(qt => {
        if (memTokenSet.has(qt)) directMatches++;
      });

      expandedTokens.forEach(et => {
        if (memTokenSet.has(et)) expandedMatches++;
      });

      // Cosine similarity approximation
      const unionSize = Math.max(1, new Set([...queryTokens, ...memTokens]).size);
      const vectorSimilarity = (directMatches * 2 + expandedMatches * 1) / Math.sqrt(unionSize);

      // 2. Category Relevance Bonus
      let categoryBonus = 0;
      if (lowerQuery.includes(m.category.toLowerCase())) categoryBonus += 3;
      if (m.subCategory && lowerQuery.includes(m.subCategory.toLowerCase())) categoryBonus += 4;

      // 3. Temporal Decay & Immutable Core Anchor Protection
      const isImmutableAnchor = 
        m.category === "value" || 
        m.category === "goal" || 
        m.subCategory === "Origin Story" || 
        m.subCategory === "Mission" || 
        m.tags?.includes("core");

      let temporalWeight = 1.0;
      if (!isImmutableAnchor) {
        const ageDays = (now - m.createdAt) / (1000 * 60 * 60 * 24);
        // Exponential time decay for transient entries (half-life ~30 days, min floor 0.25)
        temporalWeight = Math.max(0.25, Math.exp(-0.023 * ageDays));
      } else {
        // Core anchors receive a permanent structural anchor bonus
        categoryBonus += 2;
      }

      const rawScore = vectorSimilarity * 10 + categoryBonus;
      const finalScore = rawScore * temporalWeight;

      return { memory: m, score: finalScore, isImmutableAnchor, temporalWeight };
    });

    // Sort by final score
    const topMemories = scoredMemories
      .filter(ms => ms.score > 0.5 || ms.isImmutableAnchor)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(ms => ms.memory);

    if (topMemories.length === 0) return this.getFormattedContext(); // Fallback if nothing matches
    
    return topMemories.map(m => {
      const dateStr = new Date(m.createdAt).toLocaleDateString();
      const subCatStr = m.subCategory ? ` (${m.subCategory})` : "";
      return `[RELEVANT_MEMORY: ${m.category.toUpperCase()}${subCatStr} - ${dateStr}]: ${m.content}`;
    }).join("\n");
  },

  /**
   * Returns matching Memory objects for UI resurfacing using Semantic Vector Search.
   */
  getRelevantMemoriesList(query: string, limit: number = 3): Memory[] {
    const memories = this.getMemories().filter(m => !m.isForgotten);
    if (memories.length === 0) return [];

    const lowerQuery = query.toLowerCase();
    const queryTokens = lowerQuery
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter(w => w.length > 2 && !STOPWORDS.has(w))
      .map(stemWord);

    const now = Date.now();

    const scored = memories.map(m => {
      const contentLower = m.content.toLowerCase();
      const memTokens = contentLower
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .filter(w => w.length > 2 && !STOPWORDS.has(w))
        .map(stemWord);

      const memTokenSet = new Set(memTokens);
      let matches = 0;
      queryTokens.forEach(qt => {
        if (memTokenSet.has(qt)) matches++;
      });

      const isImmutableAnchor = m.category === "value" || m.category === "goal" || m.tags?.includes("core");
      const ageDays = (now - m.createdAt) / (1000 * 60 * 60 * 24);
      const temporalWeight = isImmutableAnchor ? 1.0 : Math.max(0.25, Math.exp(-0.023 * ageDays));

      const score = (matches * 3 + (lowerQuery.includes(m.category.toLowerCase()) ? 2 : 0)) * temporalWeight;
      return { memory: m, score };
    });

    return scored
      .filter(ms => ms.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(ms => ms.memory);
  },

  /**
   * Explicitly establishes a two-way link between a memory and a related entity ID
   */
  addExplicitLink(memoryId: string, entityId: string): void {
    const memories = this.getMemories();
    const index = memories.findIndex(m => m.id === memoryId);
    if (index !== -1) {
      const links = memories[index].relatedEntityIds || [];
      if (!links.includes(entityId)) {
        memories[index].relatedEntityIds = [...links, entityId];
        localStorage.setItem(MEMORY_KEY, JSON.stringify(memories));
      }
    }
  },

  /**
   * Dynamically tracks, correlates and heals the cognitive adjacency map.
   * Matches keywords, exact tag indices, direct social structures, and subcategories
   * to build a dense associative graph of connected memories.
   */
  getRelatedEntities(memo: Memory): { id: string; type: "person" | "memory"; label: string; categoryLabel?: string; category?: string }[] {
    const connections: { id: string; type: "person" | "memory"; label: string; categoryLabel?: string; category?: string }[] = [];
    const memoContentLower = memo.content.toLowerCase();
    
    // 1. Correlate with People in Social Matrix (Directly check localStorage to avoid circular imports dependency)
    try {
      const storedPeople = localStorage.getItem("pathfinder_social_circle");
      if (storedPeople) {
        const peopleList = JSON.parse(storedPeople);
        if (Array.isArray(peopleList)) {
          peopleList.forEach((person: any) => {
            // Check word boundaries for the name to avoid substrings triggering false positives
            const nameEscaped = person.name.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
            const regex = new RegExp(`\\b${nameEscaped}\\b`, 'i');
            if (regex.test(memoContentLower) || (memo.tags && memo.tags.some(t => t.toLowerCase() === person.name.toLowerCase()))) {
              connections.push({
                id: `person:${person.id}`,
                type: "person",
                label: person.name,
                categoryLabel: `Social: ${person.tag === "family" ? (person.familyRole || "Family") : person.tag}`,
                category: "personal"
              });
            }
          });
        }
      }
    } catch (_) {}

    // 2. Correlate with Explicitly designated IDs
    if (memo.relatedEntityIds && memo.relatedEntityIds.length > 0) {
      memo.relatedEntityIds.forEach(eid => {
        if (eid.startsWith("person:")) {
          const pid = eid.replace("person:", "");
          try {
            const storedPeople = localStorage.getItem("pathfinder_social_circle");
            if (storedPeople) {
              const peopleList = JSON.parse(storedPeople);
              const found = peopleList.find((p: any) => p.id === pid);
              if (found) {
                connections.push({
                  id: eid,
                  type: "person",
                  label: found.name,
                  categoryLabel: `Social Matrix (${found.tag})`,
                  category: "personal"
                });
              }
            }
          } catch (_) {}
        }
      });
    }

    // 3. Correlate with Other Milestones/Memories sharing high semantic overlap or subCategory / tags
    const allMemories = this.getMemories().filter(m => m.id !== memo.id && !m.isForgotten);
    allMemories.forEach(other => {
      let isRelated = false;
      let sharedTag: string | null = null;
      
      // Match explicit explicit links
      if (memo.relatedEntityIds && memo.relatedEntityIds.includes(`memory:${other.id}`)) {
        isRelated = true;
      }
      if (other.relatedEntityIds && other.relatedEntityIds.includes(`memory:${memo.id}`)) {
        isRelated = true;
      }

      // Match on common specific tags (skipping generic labels)
      if (!isRelated && memo.tags && other.tags) {
        const intersection = memo.tags.filter(t => 
          other.tags!.includes(t) && 
          !["identity", "personal", "history", "backstory", "summary", "journal"].includes(t.toLowerCase())
        );
        if (intersection.length > 0) {
          isRelated = true;
          sharedTag = intersection[0];
        }
      }
      
      // Match on subCategory
      if (!isRelated && memo.subCategory && other.subCategory && memo.subCategory === other.subCategory && memo.subCategory !== "General" && memo.subCategory !== "Social Landscape") {
        isRelated = true;
      }

      // Check for mutual content keywords if substantial
      if (!isRelated && memo.content.length > 25 && other.content.length > 25) {
        const mWords = new Set(memoContentLower.split(/\s+/).filter(w => w.length > 4 && !STOPWORDS.has(w)));
        const otherWords = other.content.toLowerCase().split(/\s+/).filter(w => w.length > 4 && !STOPWORDS.has(w));
        let intersectionCount = 0;
        const otherSet = new Set(otherWords);
        mWords.forEach(w => {
          if (otherSet.has(w)) intersectionCount++;
        });
        // High word overlap triggers contextual relation
        if (intersectionCount >= 3) {
          isRelated = true;
        }
      }

      if (isRelated) {
        let categoryLabel = other.category.charAt(0).toUpperCase() + other.category.slice(1);
        if (other.subCategory) {
          categoryLabel += ` (${other.subCategory})`;
        } else if (sharedTag) {
          categoryLabel += ` (via #${sharedTag})`;
        }
        
        let label = other.content;
        if (other.category === "book") {
          try {
            const parsed = JSON.parse(other.content);
            label = `Book: ${parsed.title}`;
          } catch (_) {}
        }
        // Clean leading bullet and trim
        label = label.replace(/^•\s*/, "").trim();
        if (label.length > 55) {
          label = label.substring(0, 52) + "...";
        }

        connections.push({
          id: `memory:${other.id}`,
          type: "memory",
          label: label,
          categoryLabel: categoryLabel,
          category: other.category
        });
      }
    });

    // Deduplicate connections by ID
    const seen = new Set();
    return connections.filter(c => {
      if (seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    });
  }
};
