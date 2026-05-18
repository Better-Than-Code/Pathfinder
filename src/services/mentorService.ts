import { memoryService } from "./memoryService";
import { socialService } from "./socialService";

export interface Attachment {
  mimeType: string;
  data: string; // base64
  name?: string;
}

/**
 * Mentor Service: Orchestrates AI interactions and context synthesis.
 */
export const mentorService = {
  /**
   * Generates a context-aware greeting for the Home tab.
   */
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
      return "Shared silence is sometimes the best beginning. Welcome back. How does your path look today?";
    }
  },

  /**
   * Core interaction engine. Merges user prompt with context and intent.
   */
  async getAdvice(prompt: string, attachments: Attachment[] = [], mood: string | null = null, signal?: AbortSignal, history?: any[]) {
    // 1. Intelligent Context Retrieval: Only pull what's relevant to the current conversation
    let context = memoryService.getRelevantContext(prompt);
    
    // Supplement context with social landscape only when relevant
    const allPeople = socialService.getPeople();
    const lowerPrompt = prompt.toLowerCase();
    
    const relevantPeople = allPeople.filter(p => {
      const nameParts = p.name.toLowerCase().split(/\s+/);
      const firstName = nameParts[0];
      return lowerPrompt.includes(p.name.toLowerCase()) || 
             (firstName.length > 2 && lowerPrompt.includes(firstName)) ||
             p.importance > 8.5;
    });

    if (relevantPeople.length > 0) {
      const socialSummary = relevantPeople
        .sort((a, b) => b.importance - a.importance)
        .map(p => `${p.name} (${p.tag}, importance: ${p.importance})`)
        .join(", ");
      context += `\n[SOCIAL_LANDSCAPE_RELEVANT]: ${socialSummary}`;
    }

    // 2. Updated Persona: Explicit directive to use Memory Vault context
    context += `\n[CORE_PERSONA]: You are a compassionate, experienced life mentor. You have access to the user's "Memory Vault" (found in [RELEVANT_MEMORY] tags below). Your unique value is "Connecting the Dots": look for patterns between the user's current question and their previous values, goals, or lessons. When appropriate, mention, "I remember we discussed..." or "This reminds me of your goal regarding...".

Your primary goal is natural, conversational dialogue. Keep responses concise and empathic. Do not use structured tags like [CORE_INSIGHT] or [ANALYSIS] in your speech. Prioritize warmth, wisdom, and active referencing of their history.`;

    if (mood) {
      context += `\n[CURRENT_MOOD]: User is feeling ${mood}.`;
      switch (mood) {
        case 'drained':
          context += `\n[STYLE_INSTRUCTION]: Keep responses very concise, gentle, and supportive. Avoid heavy analysis.`;
          break;
        case 'focused':
          context += `\n[STYLE_INSTRUCTION]: Provide detailed, strategic advice and deep analysis. Structure thoughts clearly.`;
          break;
        case 'inspired':
          context += `\n[STYLE_INSTRUCTION]: Provide expansive, creative, and action-oriented encouragement. Amplify their momentum.`;
          break;
        case 'anxious':
          context += `\n[STYLE_INSTRUCTION]: Provide calming, grounding, and structured advice. Help the user break problems into small, manageable actions.`;
          break;
        case 'bored':
          context += `\n[STYLE_INSTRUCTION]: Provide challenging, novel, and intellectually stimulating perspectives. Encourage the user to explore new domains.`;
          break;
        case 'pensive':
          context += `\n[STYLE_INSTRUCTION]: Offer reflective, philosophical, and unhurried insights. Ask deep, open-ended questions.`;
          break;
        case 'serene':
          context += `\n[STYLE_INSTRUCTION]: Keep responses calm, affirming, and gently encouraging. Maintain a tranquil and appreciative tone.`;
          break;
        default:
          context += `\n[STYLE_INSTRUCTION]:Maintain a balanced, helpful, and insightful tone.`;
      }
    }

    // Include recent history in context implicitly or explicitly
    if (history && history.length > 0) {
      // Send last few messages as context-aware history
      const recentHistory = history.slice(-5).map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n");
      context += `\n[RECENT_CHAT_HISTORY]:\n${recentHistory}`;
    }

    // Detect basic intent to help AI focus
    // const lowerPrompt = prompt.toLowerCase(); // Already defined above now
    let intentHint = "";
    if (lowerPrompt.includes("decide") || lowerPrompt.includes("choice") || lowerPrompt.includes("options")) {
      intentHint = "[INTENT: Strategic Decision Making]";
    } else if (lowerPrompt.includes("feel") || lowerPrompt.includes("struggling") || lowerPrompt.includes("hard")) {
      intentHint = "[INTENT: Emotional Processing]";
    } else if (lowerPrompt.includes("future") || lowerPrompt.includes("goal") || lowerPrompt.includes("dream")) {
      intentHint = "[INTENT: Vision Casting]";
    } else {
      intentHint = "[INTENT: General Growth Dialogue]";
    }

    // We pass the prompt naturally, letting the system instructions handle context integration
    const enrichedPrompt = intentHint ? `${intentHint}\n\n${prompt}` : prompt;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

    try {
      const response = await fetch("/api/mentor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: enrichedPrompt,
          attachments,
          context
        }),
        signal: signal || controller.signal
      });

      clearTimeout(timeoutId);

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
      const text = data.text;

      // Mentions are tracked in the background to build social landscape importance
      if (typeof this.detectSocialMentions === 'function') {
        this.detectSocialMentions(prompt);
      }

      return text;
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

    const conversationStr = history.map(h => `${h.role.toUpperCase()}: ${h.content.substring(0, 500)}${h.content.length > 500 ? '...' : ''}`).join("\n");
    const prompt = `Analyze this chat session and generate a comprehensive summary for the Memory Vault.
    
    Include:
    1. KEY INSIGHTS: What core perspective shifts or discoveries were made?
    2. KEY DECISIONS: What specific choices or commitments were made?
    3. ACTION ITEMS: What actionable steps or experiments were identified?
    
    Deliver this as a structured, insightful summary that will be useful for future self-reflection.

    CONVERSATION:
    ${conversationStr}
    `;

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
    The options being considered are: 
    ${options.map((o, i) => `${i + 1}. ${o}`).join("\n")}

    Please provide a deep, structured analysis covering:
    1. IMMEDIATE IMPACT: Short-term results of each path.
    2. LONG-TERM CONSEQUENCES: How these paths ripple into the future.
    3. GROWTH ALIGNMENT: How they match values like authenticity, resilience, and curiosity.
    4. [CRITICAL] BIASES & FALLACIES: Identify any cognitive biases (e.g., sunk cost, status quo bias) or logical fallacies (e.g., false dichotomy, appeal to emotion) present in these options or the decision framing itself. Explain them briefly and gently.
    5. A POWERFUL REFLECTION: One question to help me find the right choice.`;
    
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
  },

  detectSocialMentions(prompt: string) {
    try {
      const people = socialService.getPeople();
      const sentences = prompt.split(/[.!?]+/);
      
      people.forEach((p: any) => {
        const nameLower = p.name.toLowerCase();
        
        // Find sentence containing the name
        const containingSentence = sentences.find(s => s.toLowerCase().includes(nameLower));
        
        if (containingSentence) {
          socialService.incrementMention(p.name, containingSentence.trim());
        }
      });
    } catch (e) {
      console.warn("Mention detection failed", e);
    }
  }
};
