export interface Attachment {
  mimeType: string;
  data: string; // base64
  name?: string;
}

export interface MentorResponse {
  text: string;
  searchUsed?: boolean;
  weights?: any;
  explanation?: string;
  groundingBooks?: any[];
}

export interface ParsedMemories {
  summary?: string;
  sessionId?: string;
  goals?: Array<{ text: string; isNew: boolean }>;
  people?: Array<{ name: string; description: string; isNew: boolean }>;
  events?: Array<{ title: string; dateOrTime?: string; description: string; isNew: boolean }>;
  habits?: Array<{ text: string; isNew: boolean }>;
  media?: Array<{ title: string; authorOrCreator?: string; type?: string; insight?: string; isNew: boolean }>;
  backstory?: Array<{ detail: string; categoryType: string; isNew: boolean }>;
}
