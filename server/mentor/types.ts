import { Part } from "@google/genai";

export interface SocialMember {
  id: string;
  name: string;
  relation: string;
  archetype?: string;
  importance?: number;
  notes?: string;
}

export interface GoalData {
  id: string;
  title: string;
  type: 'short' | 'long';
  status: 'active' | 'completed' | 'abandoned';
  category?: string;
  timeframe?: string;
  description?: string;
}

export interface MemoryData {
  id: string;
  title: string;
  category: string;
  content: string;
  date: string;
  importance: number;
  emotionalCharge?: 'positive' | 'neutral' | 'negative';
  tags?: string[];
}

export interface WisdomItem {
  id: string;
  quote: string;
  source: string;
  insight: string;
  category: string;
  dateAdded: string;
}

export interface ProfileData {
  fullName?: string;
  preferredName?: string;
  dateOfBirth?: string;
  birthLocation?: string;
  currentLocation?: string;
  demographics?: {
    ethnicity?: string;
    genderIdentity?: string;
    languagesSpoken?: string[];
    handedness?: string;
  };
  biologicalAnchors?: {
    chronotype?: string;
    stressThreshold?: string;
    dominantSensoryMode?: string;
  };
  habits?: Array<{
    id: string;
    name: string;
    frequency: string;
    streak?: number;
    category?: string;
  }>;
  originStory?: string;
  narrativeIdentity?: string;
  coreValues?: string[];
  missionStatement?: string;
  shortTermVision?: string;
  longTermVision?: string;
  earlyLifeHistory?: string;
  growthMilestones?: Array<{
    id: string;
    year: string;
    event: string;
    significance?: string;
  }>;
}

export interface AttachmentFile {
  name: string;
  type: string;
  data: string; // Base64 encoded string
}

export interface MentorChatMessage {
  role: 'user' | 'model';
  content: string;
  attachments?: AttachmentFile[];
  timestamp?: number;
}

export interface ChatRequestBody {
  message: string;
  history?: MentorChatMessage[];
  attachments?: AttachmentFile[];
  mode?: 'socratic' | 'direct' | 'reflection';
  persona?: string;
  profileData?: ProfileData;
  memories?: MemoryData[];
  socialCircle?: SocialMember[];
  goals?: GoalData[];
  wisdomPath?: WisdomItem[];
  currentMood?: string;
}

export interface ExtractedWisdom {
  quote?: string;
  insight?: string;
  category?: string;
  source?: string;
}

export interface DiscoveredFact {
  type: 'memory' | 'goal' | 'relationship' | 'value' | 'habit';
  title: string;
  content: string;
  category?: string;
  importance?: number;
}

export interface AutoExtractResult {
  wisdoms: ExtractedWisdom[];
  discoveredFacts: DiscoveredFact[];
  missingContextQueries?: string[];
}
