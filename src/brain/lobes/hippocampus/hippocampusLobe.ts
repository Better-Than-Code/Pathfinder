import { memoryService, Memory, isDuplicateString, mergeTwoDetails } from "../../../services/memoryService";
import { socialService } from "../../../services/socialService";
import { HippocampusReport, ConsolidationResult } from "../../types";

const TRANSIENT_CATEGORIES = ["session", "mood", "daily_insight", "journal"];
const DECAY_THRESHOLD_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

export const hippocampusLobe = {
  /**
   * Scans memory archives and returns a health metrics report.
   */
  getMemoryHealthReport(): HippocampusReport {
    const memories = memoryService.getMemories();
    const active = memories.filter(m => !m.isForgotten);
    const totalMemories = active.length;

    if (totalMemories === 0) {
      return {
        totalMemories: 0,
        duplicateClustersCount: 0,
        unlinkedCount: 0,
        decayableCount: 0,
        synapticLinkDensity: 0
      };
    }

    // 1. Calculate duplicate clusters (how many memories have another near-duplicate in the same category)
    let duplicateClustersCount = 0;
    const checkedIds = new Set<string>();

    active.forEach(m => {
      if (checkedIds.has(m.id)) return;
      
      const duplicates = active.filter(other => 
        other.id !== m.id && 
        other.category === m.category && 
        !checkedIds.has(other.id) &&
        isDuplicateString(m.content, other.content)
      );

      if (duplicates.length > 0) {
        duplicateClustersCount++;
        duplicates.forEach(d => checkedIds.add(d.id));
        checkedIds.add(m.id);
      }
    });

    // 2. Count unlinked memories (memories with empty or missing relatedEntityIds)
    const unlinkedCount = active.filter(m => !m.relatedEntityIds || m.relatedEntityIds.length === 0).length;

    // 3. Count decayable items (transient and older than 14 days)
    const now = Date.now();
    const decayableCount = active.filter(m => 
      TRANSIENT_CATEGORIES.includes(m.category) && 
      (now - m.createdAt) > DECAY_THRESHOLD_MS
    ).length;

    // 4. Calculate Synaptic Link Density percentage
    const linkedCount = active.filter(m => m.relatedEntityIds && m.relatedEntityIds.length > 0).length;
    const synapticLinkDensity = Math.round((linkedCount / totalMemories) * 100);

    return {
      totalMemories,
      duplicateClustersCount,
      unlinkedCount,
      decayableCount,
      synapticLinkDensity
    };
  },

  /**
   * Runs the complete multi-step memory consolidation sequence:
   * 1. Near-Duplicate Merging: Merges highly redundant memories in the same category, joining tags & connections.
   * 2. Synaptic Link Expansion: Discovers connections with social circle names inside the memory content.
   * 3. Temporal Decay Cleanup: Forgets older transient memories (session notes, daily insights) to prevent cognitive bloat.
   */
  runConsolidation(): ConsolidationResult {
    const memories = memoryService.getMemories();
    let active = memories.filter(m => !m.isForgotten);
    let consolidatedCount = 0;
    let linksCreatedCount = 0;
    let decayedCount = 0;

    const people = socialService.getPeople();
    const now = Date.now();

    // --- STEP 1: NEAR-DUPLICATE MERGING ---
    const mergedIds = new Set<string>();
    const updatedMemories: Memory[] = [];

    for (let i = 0; i < active.length; i++) {
      const m1 = active[i];
      if (mergedIds.has(m1.id)) continue;

      let currentContent = m1.content;
      let currentTags = [...(m1.tags || [])];
      let currentLinks = [...(m1.relatedEntityIds || [])];
      let needsUpdate = false;

      for (let j = i + 1; j < active.length; j++) {
        const m2 = active[j];
        if (mergedIds.has(m2.id)) continue;

        if (m1.category === m2.category && isDuplicateString(currentContent, m2.content)) {
          // Merge content, tags, and links
          currentContent = mergeTwoDetails(currentContent, m2.content);
          currentTags = Array.from(new Set([...currentTags, ...(m2.tags || [])]));
          currentLinks = Array.from(new Set([...currentLinks, ...(m2.relatedEntityIds || [])]));
          
          mergedIds.add(m2.id);
          consolidatedCount++;
          needsUpdate = true;
        }
      }

      if (needsUpdate) {
        m1.content = currentContent;
        m1.tags = currentTags;
        m1.relatedEntityIds = currentLinks;
        updatedMemories.push(m1);
      }
    }

    // Apply merged updates and delete redundant memories
    updatedMemories.forEach(m => {
      memoryService.upsertMemory(m.id, m.content, m.category, m.imageUrl, m.tags, m.subCategory, m.relatedEntityIds);
    });
    mergedIds.forEach(id => {
      memoryService.deleteMemory(id);
    });

    // Refresh active memory pool after merges
    const freshMemories = memoryService.getMemories();
    active = freshMemories.filter(m => !m.isForgotten);

    // --- STEP 2: SYNAPTIC LINK EXPANSION (COGNITIVE GRAPHS) ---
    active.forEach(m => {
      const contentLower = m.content.toLowerCase();
      let hasNewLink = false;
      const links = m.relatedEntityIds ? [...m.relatedEntityIds] : [];

      people.forEach(p => {
        const personEntityId = `person:${p.id}`;
        if (!links.includes(personEntityId)) {
          // Check for exact word matches or direct tags
          const nameEscaped = p.name.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
          const regex = new RegExp(`\\b${nameEscaped}\\b`, "i");
          if (regex.test(contentLower) || (m.tags && m.tags.some(t => t.toLowerCase() === p.name.toLowerCase()))) {
            links.push(personEntityId);
            linksCreatedCount++;
            hasNewLink = true;
          }
        }
      });

      if (hasNewLink) {
        m.relatedEntityIds = links;
        memoryService.upsertMemory(m.id, m.content, m.category, m.imageUrl, m.tags, m.subCategory, m.relatedEntityIds);
      }
    });

    // --- STEP 3: TEMPORAL DECAY CLEANUP ---
    active.forEach(m => {
      if (TRANSIENT_CATEGORIES.includes(m.category) && (now - m.createdAt) > DECAY_THRESHOLD_MS) {
        memoryService.toggleForget(m.id);
        decayedCount++;
      }
    });

    // Generate elegant philosophical summary based on outcome
    let message = "Hippocampus stabilized. Synaptic pathways streamlined.";
    if (consolidatedCount > 0 || linksCreatedCount > 0 || decayedCount > 0) {
      message = `Consolidation complete. Resolved ${consolidatedCount} redundant redundancies, forged ${linksCreatedCount} cognitive links, and decayed ${decayedCount} temporary thoughts.`;
    } else {
      message = "Knowledge network is perfectly pruned. No cognitive consolidation was required.";
    }

    return {
      consolidatedCount,
      linksCreatedCount,
      decayedCount,
      message
    };
  }
};
