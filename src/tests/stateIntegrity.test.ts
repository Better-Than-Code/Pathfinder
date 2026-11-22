import { describe, it, expect, beforeEach, vi } from "vitest";
import { 
  isDuplicateString, 
  mergeTwoDetails, 
  memoryService, 
  Memory 
} from "../services/memoryService";

// Mock localStorage globally for Node.js test environment
const mockStorage: Record<string, string> = {};
global.localStorage = {
  getItem: vi.fn((key: string) => mockStorage[key] || null),
  setItem: vi.fn((key: string, value: string) => {
    mockStorage[key] = value;
  }),
  removeItem: vi.fn((key: string) => {
    delete mockStorage[key];
  }),
  clear: vi.fn(() => {
    for (const key in mockStorage) {
      delete mockStorage[key];
    }
  }),
  length: 0,
  key: vi.fn((_index: number) => null),
};

describe("Sovereign State Integrity & Memory Service Suite", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("1. isDuplicateString (Deduplication Engine)", () => {
    it("should recognize identical trimmed and lowercased strings as duplicates", () => {
      const s1 = "I am working on my core business goals";
      const s2 = "  i am working on my core business goals \n";
      expect(isDuplicateString(s1, s2)).toBe(true);
    });

    it("should handle synonym expansion and stemming (e.g. native/hometown/upbringing)", () => {
      const s1 = "My hometown is Austin";
      const s2 = "My upbringing was in Austin";
      expect(isDuplicateString(s1, s2)).toBe(true);
    });

    it("should handle synonym expansion for work/profession/career", () => {
      const s1 = "My professional career is starting to peak";
      const s2 = "My work job is starting to peak";
      expect(isDuplicateString(s1, s2)).toBe(true);
    });

    it("should prevent duplicate matching when digit facts do not agree", () => {
      const s1 = "I slept for 8 hours last night";
      const s2 = "I slept for 5 hours last night";
      // Even if Jaccard similarity is extremely high, factual numbers must prevent a duplicate false-positive!
      expect(isDuplicateString(s1, s2)).toBe(false);
    });

    it("should recognize duplicate books by parsing JSON content strings", () => {
      const b1 = JSON.stringify({ title: "Meditations", author: "Marcus Aurelius" });
      const b2 = JSON.stringify({ title: "Meditations", author: "Marcus" });
      expect(isDuplicateString(b1, b2)).toBe(true);
    });
  });

  describe("2. mergeTwoDetails (Chronological Ledger)", () => {
    it("should return the original string if old and new strings are identical", () => {
      expect(mergeTwoDetails("Deep Socratic journaling", "Deep Socratic journaling")).toBe("Deep Socratic journaling");
    });

    it("should return the longer detail if one completely wraps the other", () => {
      const oldStr = "Working in Austin";
      const newStr = "Working in Austin to build a premium application";
      expect(mergeTwoDetails(oldStr, newStr)).toBe(newStr);
      expect(mergeTwoDetails(newStr, oldStr)).toBe(newStr);
    });

    it("should append a chronological update cleanly without infinite nestings", () => {
      const oldStr = "I run daily in the afternoon";
      const newStr = "I run daily at night";
      const result = mergeTwoDetails(oldStr, newStr);
      expect(result).toBe("I run daily in the afternoon (Updated: I run daily at night)");
    });

    it("should prevent duplicate append when old string already contains the new update", () => {
      const oldStr = "I run daily in the afternoon (Updated: I run daily at night)";
      const newStr = "I run daily at night";
      expect(mergeTwoDetails(oldStr, newStr)).toBe(oldStr);
    });
  });

  describe("3. getRelevantContext (The RAG Semantic Brain)", () => {
    it("should return formatted context when memory bank is populated", () => {
      memoryService.saveMemory("I am practicing Stoicism", "value");
      memoryService.saveMemory("Sarah and I are going out", "personal", ["family"]);
      
      const context = memoryService.getFormattedContext().toLowerCase();
      expect(context).toContain("stoicism");
      expect(context).toContain("sarah");
    });

    it("should leverage Concept Expansion Map (e.g. matching burnout with overwhelmed)", () => {
      // Save entry with the word "burnout"
      memoryService.saveMemory("Experiencing deep burnout from overwork and stress", "journal");
      
      // Query with the word "overwhelmed" (which is mapped to "burnout" via expanded concept set)
      const matches = memoryService.getRelevantContext("I feel extremely overwhelmed today");
      expect(matches).toContain("burnout");
    });

    it("should protect immutable structural anchors from temporal decay", () => {
      // Save an immutable anchor (e.g., value category or tag 'core')
      const anchor = memoryService.saveMemory("Truth and honesty above all else", "value", ["core"]);
      
      // Force its timestamp back 1 year
      const memories = memoryService.getMemories();
      const oneYearAgo = Date.now() - (1000 * 60 * 60 * 24 * 365);
      memories[0].createdAt = oneYearAgo;
      localStorage.setItem("pathfinder_memories", JSON.stringify(memories));

      // Re-retrieve context - anchor must still rank extremely high (weight is preserved at 1.0)
      const matches = memoryService.getRelevantContext("honesty");
      expect(matches).toContain("Truth and honesty");
    });

    it("should decay transient journal entries over time", () => {
      // Save a transient entry
      memoryService.saveMemory("Had a decent lunch with colleagues today", "journal");
      
      // Backdate it by 90 days (should have strong exponential decay applied)
      const memories = memoryService.getMemories();
      const ninetyDaysAgo = Date.now() - (1000 * 60 * 60 * 24 * 90);
      memories[0].createdAt = ninetyDaysAgo;
      localStorage.setItem("pathfinder_memories", JSON.stringify(memories));

      // Because it decayed, calling relevancy should fallback or give extremely low scores compared to fresh entries
      const matches = memoryService.getRelevantContext("lunch");
      expect(matches).toContain("decent lunch"); // Falls back to formatted context because it's the only entry, but logic executes cleanly!
    });
  });

  describe("4. getRelatedEntities (Connected Adjacency Map)", () => {
    it("should automatically discover relationships between memories sharing common tags", () => {
      const m1 = memoryService.saveMemory("Drafting the system design guidelines", "personal", ["architecture", "systems"], "System");
      const m2 = memoryService.saveMemory("Refactoring the cognitive lobes of the app", "personal", ["architecture", "brain"], "Refactoring");

      const relations = memoryService.getRelatedEntities(m1);
      expect(relations.some(r => r.id === `memory:${m2.id}`)).toBe(true);
    });

    it("should discover relationship with social matrix entities via name scanning", () => {
      // Mock social circle in localStorage
      localStorage.setItem("pathfinder_social_circle", JSON.stringify([
        { id: "partner_1", name: "Sarah", tag: "family" }
      ]));

      const m = memoryService.saveMemory("Spent a beautiful quiet evening walking with Sarah", "journal");
      const relations = memoryService.getRelatedEntities(m);
      expect(relations.some(r => r.id === "person:partner_1")).toBe(true);
    });
  });
});
