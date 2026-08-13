import { perceptionLobe } from "./lobes/perception/entityExtractor";
import { memoryLobe } from "./lobes/memory/memoryLobe";
import { synthesisLobe } from "./lobes/synthesis/synthesisLobe";
import { metacognitionLobe } from "./lobes/metacognition/metacognitionLobe";
import { hippocampusLobe } from "./lobes/hippocampus/hippocampusLobe";
import { BrainState, MemoryRetrievalOptions } from "./types";

import { memoryService } from "../services/memoryService";

export class BrainEngine {
  public perception = perceptionLobe;
  public memory = memoryLobe;
  public synthesis = synthesisLobe;
  public metacognition = metacognitionLobe;
  public hippocampus = hippocampusLobe;

  public getStatus(): BrainState {
    return {
      version: "28.0.0",
      lastSyncTime: Date.now(),
      activeLobeStatus: {
        perception: "online",
        memory: "online",
        synthesis: "online",
        metacognition: "online",
        hippocampus: "online"
      }
    };
  }

  /**
   * Unified cognitive processing cycle:
   * Perceives user input -> Retrieves relevant context from memory -> Synthesizes context & profile audit
   */
  public process(input: string, options?: MemoryRetrievalOptions) {
    const memoryResult = this.memory.retrieveContext(input, options);
    const context = this.synthesis.synthesizeContext(input);
    const audit = this.metacognition.auditProfileCompleteness();

    return {
      input,
      memoryResult,
      context,
      audit
    };
  }
}

export const Brain = new BrainEngine();

// Prevent re-entrant loops during consolidation updates
let isConsolidatingInternally = false;
memoryService.registerChangeListener(() => {
  if (isConsolidatingInternally) return;
  isConsolidatingInternally = true;
  try {
    hippocampusLobe.runConsolidation();
  } catch (err) {
    console.error("Error during background memory consolidation:", err);
  } finally {
    isConsolidatingInternally = false;
  }
});
export * from "./types";
