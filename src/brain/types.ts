export interface PerceptionResult {
  relatedEntityIds: string[];
  extractedGoals?: Array<{ text: string; isNew: boolean }>;
  extractedPeople?: Array<{ name: string; description: string; isNew: boolean }>;
  extractedEvents?: Array<{ title: string; dateOrTime?: string; description: string; isNew: boolean }>;
  extractedHabits?: Array<{ text: string; isNew: boolean }>;
  extractedMedia?: Array<{ title: string; authorOrCreator?: string; type?: string; insight?: string; isNew: boolean }>;
  extractedBackstory?: Array<{ detail: string; categoryType: string; isNew: boolean }>;
  rawParsed?: any;
}

export interface MemoryRetrievalOptions {
  limit?: number;
  includeTransientDecay?: boolean;
  minSimilarityScore?: number;
  categoryFilter?: string;
}

export interface MemoryQueryResult {
  formattedContext: string;
  matchedMemoryCount: number;
  topMemoryIds: string[];
  hasImmutableAnchors: boolean;
}

export interface ReflectionGreeting {
  greeting: string;
  socraticQuestion: string;
  sourceQuote?: string;
  author?: string;
}

export interface ProfileAuditReport {
  completenessPercentage: number;
  missingPillars: string[];
  unverifiedInsightCount: number;
  suggestedPrompts: string[];
}

export interface HippocampusReport {
  totalMemories: number;
  duplicateClustersCount: number;
  unlinkedCount: number;
  decayableCount: number;
  synapticLinkDensity: number; // percentage of memories with connections (0-100)
}

export interface ConsolidationResult {
  consolidatedCount: number;
  linksCreatedCount: number;
  decayedCount: number;
  message: string;
}

export interface BrainState {
  version: string;
  lastSyncTime: number;
  activeLobeStatus: {
    perception: "online";
    memory: "online";
    synthesis: "online";
    metacognition: "online";
    hippocampus: "online";
  };
}
