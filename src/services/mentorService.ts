import { Attachment, MentorResponse } from "./mentor/types";
import { contextBuilder } from "./mentor/contextBuilder";
import { sessionManager } from "./mentor/sessionManager";
import { entityExtractor } from "./mentor/entityExtractor";
import { cognitiveModules } from "./mentor/cognitiveModules";
import { memoryService } from "./memoryService";

export type { Attachment, MentorResponse };

/**
 * Mentor Service: Orchestrates AI interactions, context synthesis, and local state.
 * Refactored & Modularized for Pathfinder Architecture (Phase 23)
 */
export const mentorService = {
  // Persona State Management
  getActivePersona(): string {
    return localStorage.getItem("pathfinder_active_persona") || "classic_baseline";
  },

  setActivePersona(personaId: string) {
    localStorage.setItem("pathfinder_active_persona", personaId);
  },

  // Opening Greeting
  getOpeningMessage() {
    return cognitiveModules.getOpeningMessage(this.getActivePersona());
  },

  // Core Advice API Gateway
  async getAdvice(
    prompt: string, 
    attachments: Attachment[] = [], 
    mood: string | null = null, 
    signal?: AbortSignal, 
    history?: any[],
    webSearch?: boolean,
    returnFullResponse = false
  ): Promise<string | MentorResponse> {
    const { context, enrichedPrompt } = contextBuilder.buildContext(prompt, mood, history);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort(new Error("The mentor is taking longer than usual to respond. Please try again."));
    }, 150000);

    try {
      const combinedSignal = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal;

      const response = await fetch("/api/mentor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: enrichedPrompt,
          attachments,
          context,
          searchWeb: !!webSearch,
          persona: this.getActivePersona()
        }),
        signal: combinedSignal
      });

      clearTimeout(timeoutId);

      const contentType = response.headers.get("content-type");
      const isJson = contentType && contentType.includes("application/json");

      if (!response.ok) {
        const status = response.status;
        let errorData: { error?: string } = {};

        if (isJson) {
          try {
            errorData = await response.json();
          } catch (e) {
            console.error("Failed to parse JSON error response:", e);
          }
        } else {
          const text = await response.text();
          console.error(`Received non-JSON error response (${status}):`, text.substring(0, 200));
          if (text && text.length < 500) {
            errorData.error = text;
          }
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

      if (!isJson) {
        throw new Error("The mentor's response was garbled (Non-JSON response). This usually happens if the server is restarting or experiencing an error.");
      }

      const data = await response.json();
      const text = data.text;

      this.detectSocialMentions(prompt);

      if (returnFullResponse) {
        return { 
          text, 
          searchUsed: data.searchUsed,
          weights: data.weights,
          explanation: data.explanation,
          groundingBooks: data.groundingBooks
        };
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

  // Session State Management
  saveActiveSession(messages: any[]) {
    sessionManager.saveActiveSession(messages);
  },

  getActiveSession() {
    return sessionManager.getActiveSession();
  },

  clearActiveSession() {
    sessionManager.clearActiveSession();
  },

  saveSessionToHistory(messages: any[]) {
    sessionManager.saveSessionToHistory(messages);
  },

  getSessionHistory() {
    return sessionManager.getSessionHistory();
  },

  setSessionHistory(history: any[][]) {
    sessionManager.setSessionHistory(history);
  },

  getMemories() {
    return sessionManager.getMemories();
  },

  // Cognitive Modules
  identifyMissingContext(history: { role: string, content: string }[]) {
    return cognitiveModules.identifyMissingContext(history, (p) => this.getAdvice(p) as Promise<string>);
  },

  resolveFoundationGap(question: string, userAnswer: string) {
    return cognitiveModules.resolveFoundationGap(question, userAnswer);
  },

  summarizeWebContent(url: string, content: string) {
    return cognitiveModules.summarizeWebContent(url, content, (p) => this.getAdvice(p) as Promise<string>);
  },

  startDecisionAnalysis(decision: string, options: string[], lens?: string) {
    return cognitiveModules.startDecisionAnalysis(decision, options, lens, (p) => this.getAdvice(p) as Promise<string>);
  },

  getDailyReflection() {
    return cognitiveModules.getDailyReflection((p) => this.getAdvice(p) as Promise<string>);
  },

  detectSocialMentions(prompt: string) {
    cognitiveModules.detectSocialMentions(prompt);
  },

  // Entity Extraction & Commit
  commitExtractedMemories(parsed: any) {
    entityExtractor.commitExtractedMemories(parsed);
  },

  parseJournalEntry(content: string) {
    return entityExtractor.parseJournalEntry(content);
  },

  async summarizeAndStoreSession(
    history: { role: string, content: string, timestamp: number }[],
    onProgress?: (status: string, percent: number) => void
  ) {
    if (history.length < 2) return null;

    onProgress?.("Distilling conversation and capturing core insights...", 15);
    const conversationStr = history.map(h => `${h.role.toUpperCase()}: ${h.content.substring(0, 400)}${h.content.length > 400 ? '...' : ''}`).join("\n");
    const prompt = `Distill this conversation into its absolute essence for the Memory Vault. 
    Focus only on high-signal information:
    - Core insights or realizations.
    - Specific decisions or commitments.
    - Immediate action steps.
    
    Keep it extremely concise (max 150 words total). Avoid filler. Use bullet points.

    CONVERSATION:
    ${conversationStr}
    `;

    onProgress?.("Formulating session synthesis with AI...", 30);
    const summary = await this.getAdvice(prompt) as string;

    const sessionId = history.length > 0 ? `session_${history[0].timestamp}` : undefined;

    try {
      onProgress?.("Extracting structured connections (goals, habits, milestones)...", 65);
      const cleanHistory = history.map(h => ({ role: h.role, content: h.content }));
      const existingMemories = memoryService.getFormattedContext();

      const response = await fetch("/api/parse-memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: cleanHistory, existingMemories })
      });

      if (response.ok) {
        onProgress?.("Consolidating timeline and checking duplication logic...", 85);
        const parsed = await response.json();

        if (parsed.goals && Array.isArray(parsed.goals)) {
          parsed.goals = parsed.goals.map((goal: string) => {
            const isDup = memoryService.checkIsDuplicate(goal, "goal");
            return { text: goal, isNew: !isDup };
          });
        }

        if (parsed.people && Array.isArray(parsed.people)) {
          parsed.people = parsed.people.map((p: { name: string, description: string }) => {
            const formatted = `${p.name}: ${p.description}`;
            const isDup = memoryService.checkIsDuplicate(formatted, "personal");
            return { ...p, isNew: !isDup };
          });
        }

        if (parsed.events && Array.isArray(parsed.events)) {
          parsed.events = parsed.events.map((eve: { title: string, dateOrTime?: string, description: string }) => {
            const dateStr = eve.dateOrTime ? ` (${eve.dateOrTime})` : "";
            const formatted = `${eve.title}${dateStr}: ${eve.description}`;
            const isDup = memoryService.checkIsDuplicate(formatted, "personal");
            return { ...eve, isNew: !isDup };
          });
        }

        if (parsed.habits && Array.isArray(parsed.habits)) {
          parsed.habits = parsed.habits.map((habit: string) => {
            const isDup = memoryService.checkIsDuplicate(habit, "personal");
            return { text: habit, isNew: !isDup };
          });
        }

        if (parsed.media && Array.isArray(parsed.media)) {
          parsed.media = parsed.media.map((med: { title: string, authorOrCreator?: string, type?: string, insight?: string }) => {
            const contentToSave = JSON.stringify({
              title: med.title,
              author: med.authorOrCreator || "Unknown",
              insight: med.insight || `Discovered from mentor session`,
              link: ""
            });
            const isDup = memoryService.checkIsDuplicate(contentToSave, "book");
            return { ...med, isNew: !isDup };
          });
        }

        if (parsed.backstory && Array.isArray(parsed.backstory)) {
          parsed.backstory = parsed.backstory.map((item: { detail: string, categoryType: string }) => {
            const targetCategory = memoryService.isValidCategory(item.categoryType) ? item.categoryType : "personal";
            const isDup = memoryService.checkIsDuplicate(item.detail, targetCategory);
            return { ...item, isNew: !isDup };
          });
        }

        parsed.summary = summary;
        parsed.sessionId = sessionId;

        onProgress?.("Analysis complete! Ready for review.", 100);
        return parsed;
      }
    } catch (e) {
      console.error("Structured memory parsing failed:", e);
    }

    onProgress?.("Finalizing process...", 100);
    return null;
  }
};
