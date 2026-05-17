import { memoryService } from "./memoryService";

export interface Attachment {
  mimeType: string;
  data: string; // base64
  name?: string;
}

export const mentorService = {
  async getOpeningMessage() {
    const context = memoryService.getFormattedContext();
    try {
      const response = await fetch("/api/opening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context })
      });
      if (!response.ok) throw new Error("Failed to fetch opening");
      const data = await response.json();
      return data.text;
    } catch (error) {
      console.error("Failed to get opening message:", error);
      return "[CORE_INSIGHT]: Shared silence is sometimes the best beginning.\n\n[GUIDANCE]: Welcome back. How does your path look today?";
    }
  },

  async getAdvice(prompt: string, attachments: Attachment[] = [], mood: string | null = null, signal?: AbortSignal) {
    let context = memoryService.getFormattedContext();
    if (mood) {
      context += `\n[CURRENT_MOOD]: User is feeling ${mood}.`;
    }
    
    try {
      const response = await fetch("/api/mentor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt,
          attachments,
          context
        }),
        signal
      });

      if (!response.ok) {
        const status = response.status;
        let errorData: { error?: string } = {};
        try {
          errorData = await response.json();
        } catch (e) {
          console.error("Failed to parse error response:", e);
        }
        let message = errorData.error || "The path is momentarily obscured.";

        switch (status) {
          case 400:
            message = `Request error: ${message}. Perhaps the prompt was unclear?`;
            break;
          case 401:
            message = "Authentication required. Your session may have expired.";
            break;
          case 403:
            message = "The mentor's gates are barred. Access to this wisdom is forbidden.";
            break;
          case 404:
            message = "The mentor service seems to be offline or moved.";
            break;
          case 429:
            message = errorData.error || "Pathfinder's limit for today has been reached. Let the silence guide you until tomorrow.";
            break;
          case 500:
            message = "The mentor is deep in thought and cannot speak right now (Internal Error).";
            break;
          case 503:
            message = "The mentor is currently unavailable. Please try again in a moment.";
            break;
          default:
            if (status >= 500) {
              message = "The mentor is experiencing internal difficulties and cannot communicate.";
            } else {
              message = `An unexpected cloud has shadowed the service (Error ${status}).`;
            }
        }

        const errorObjMenu: any = new Error(message);
        errorObjMenu.status = status;
        throw errorObjMenu;
      }

      const data = await response.json();
      return data.text;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw error;
      }
      console.error("Mentor Service Error:", error);
      throw error;
    }
  },

  async summarizeAndStoreSession(history: { role: string, content: string, timestamp: number }[]) {
    if (history.length < 2) return;

    const conversationStr = history.map(h => `${h.role.toUpperCase()}: ${h.content}`).join("\n");
    const prompt = `Summarize the following mentor session into a concise multi-sentence "Memory" that captures key insights about the user's values, progress, or challenges. Focus on what is worth remembering for future sessions.
    
    CONVERSATION:
    ${conversationStr}
    
    Return ONLY a concise 2-3 sentence summary.`;

    const summary = await this.getAdvice(prompt);
    if (summary) {
      memoryService.saveMemory(summary, "session");
    }
  },

  async summarizeWebContent(url: string, content: string) {
    const prompt = `I have fetched content from this URL: ${url}. 
    Please summarize the most important insights or knowledge from this page that would be useful for a life mentor to know about me or the things I'm interested in. 
    Focus on key takeaways, values expressed, or factual information that defines my interests.
    
    CONTENT:
    ${content.substring(0, 10000)}
    
    Return a concise summary (1-3 paragraphs) that captures the essence of this content.`;

    return this.getAdvice(prompt);
  },

  async startDecisionAnalysis(decision: string, options: string[]) {
    const prompt = `Analyze this decision: "${decision}". 
    The options being considered are: ${options.join(", ")}.
    Provide a balanced analysis covering:
    1. Immediate impact of each option.
    2. Long-term consequences.
    3. Alignment with common growth values (authenticity, resilience, curiosity).
    4. A reflective question for the user to help them choose.`;
    
    return this.getAdvice(prompt);
  },

  async getDailyReflection() {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const cachedReflectionsStr = localStorage.getItem("pathfinder_daily_insights") || "{}";
    let cachedReflections: Record<string, string> = {};
    try {
      cachedReflections = JSON.parse(cachedReflectionsStr);
    } catch (e) {
      console.error("Failed to parse cached insights", e);
    }

    // Clean up old reflections that are not from today to save space
    // and ensure we don't return stale data if the list somehow got corrupted.
    // We only strictly need today's if we are just showing one.
    const newCache: Record<string, string> = {};
    if (cachedReflections[today]) {
      newCache[today] = cachedReflections[today];
      // If we already have today's, we can just update the cache and return it
      if (Object.keys(cachedReflections).length > 1) {
        localStorage.setItem("pathfinder_daily_insights", JSON.stringify(newCache));
      }
      return cachedReflections[today];
    }

    const prompt = "Generate a single, profound reflective question or prompt for personal growth to help someone start their day with intention. Return just the prompt text.";
    const reflection = await this.getAdvice(prompt);

    if (reflection) {
      newCache[today] = reflection;
      localStorage.setItem("pathfinder_daily_insights", JSON.stringify(newCache));
    }

    return reflection;
  },

  saveActiveSession(messages: { role: "user" | "mentor", content: string, timestamp: number }[]) {
    localStorage.setItem("pathfinder_active_session", JSON.stringify(messages));
  },

  getActiveSession(): { role: "user" | "mentor", content: string, timestamp: number }[] | null {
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

  saveSessionToHistory(messages: { role: "user" | "mentor", content: string, timestamp: number }[]) {
    const history = this.getSessionHistory();
    history.push(messages);
    localStorage.setItem("pathfinder_session_history", JSON.stringify(history));
  },

  getSessionHistory(): { role: "user" | "mentor", content: string, timestamp: number }[][] {
    const stored = localStorage.getItem("pathfinder_session_history");
    try {
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  },

  setSessionHistory(history: { role: "user" | "mentor", content: string, timestamp: number }[][]) {
    localStorage.setItem("pathfinder_session_history", JSON.stringify(history));
  },

  getMemories() {
    return memoryService.getMemories().filter(m => !m.isForgotten);
  }
};
