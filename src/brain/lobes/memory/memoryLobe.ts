import { memoryService, Memory } from "../../../services/memoryService";
import { MemoryRetrievalOptions, MemoryQueryResult } from "../../types";

export const memoryLobe = {
  /**
   * Vector Similarity RAG Retrieval with Conceptual Expansion & Exponential Temporal Decay
   */
  retrieveContext(query: string, options: MemoryRetrievalOptions = {}): MemoryQueryResult {
    const limit = options.limit || 8;
    const formattedContext = memoryService.getRelevantContext(query, limit);
    const matchedMemories = memoryService.getRelevantMemoriesList(query, limit);

    const hasImmutableAnchors = matchedMemories.some(m => 
      m.category === "value" || 
      m.category === "goal" || 
      m.subCategory === "Origin Story" || 
      m.tags?.includes("core")
    );

    return {
      formattedContext,
      matchedMemoryCount: matchedMemories.length,
      topMemoryIds: matchedMemories.map(m => m.id),
      hasImmutableAnchors
    };
  },

  /**
   * Traverse cognitive adjacency graph around a given entity or memory ID
   */
  traverseCognitiveGraph(rootEntityId: string): Memory[] {
    const memories = memoryService.getMemories().filter(m => !m.isForgotten);
    return memories.filter(m => 
      m.id === rootEntityId || 
      (m.relatedEntityIds && m.relatedEntityIds.includes(rootEntityId))
    );
  },

  /**
   * Consolidate duplicate memories and clean forgotten entries
   */
  consolidateMemories(): { consolidatedCount: number } {
    const memories = memoryService.getMemories();
    const active = memories.filter(m => !m.isForgotten);
    
    // De-duplicate exact string matches within category
    const seenMap = new Map<string, string>();
    let consolidatedCount = 0;

    active.forEach(m => {
      const key = `${m.category}:${m.content.trim().toLowerCase()}`;
      if (seenMap.has(key)) {
        memoryService.deleteMemory(m.id);
        consolidatedCount++;
      } else {
        seenMap.set(key, m.id);
      }
    });

    return { consolidatedCount };
  }
};
