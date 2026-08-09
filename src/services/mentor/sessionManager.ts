import { memoryService } from "../memoryService";

export interface ChatMessage {
  role: "user" | "mentor";
  content: string;
  timestamp: number;
}

export const sessionManager = {
  saveActiveSession(messages: ChatMessage[]) {
    localStorage.setItem("pathfinder_active_session", JSON.stringify(messages));
  },

  getActiveSession(): ChatMessage[] | null {
    const stored = localStorage.getItem("pathfinder_active_session");
    try {
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  },

  clearActiveSession() {
    localStorage.removeItem("pathfinder_active_session");
  },

  saveSessionToHistory(messages: ChatMessage[]) {
    const history = this.getSessionHistory();
    history.push(messages);
    localStorage.setItem("pathfinder_session_history", JSON.stringify(history));
  },

  getSessionHistory(): ChatMessage[][] {
    const stored = localStorage.getItem("pathfinder_session_history");
    try {
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  },

  setSessionHistory(history: ChatMessage[][]) {
    localStorage.setItem("pathfinder_session_history", JSON.stringify(history));
  },

  getMemories() {
    return memoryService.getMemories().filter(m => !m.isForgotten);
  }
};
