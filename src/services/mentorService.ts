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
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout for greeting

    try {
      const response = await fetch("/api/opening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const contentType = response.headers.get("content-type");
      const isJson = contentType && contentType.includes("application/json");

      if (!response.ok) {
        let errorData: { error?: string } = {};
        if (isJson) {
          try {
            errorData = await response.json();
          } catch (e) {
            console.warn("Failed to parse JSON error in opening", e);
          }
        }
        throw new Error(errorData.error || `Failed to fetch opening (${response.status})`);
      }

      if (!isJson) {
        throw new Error("Invalid response format from server for opening.");
      }

      const data = await response.json();
      return data.text;
    } catch (error) {
      console.warn("Pathfinder greeting connection issue:", error);
      return "Shared silence is sometimes the best beginning. Welcome back. How does your path look today?";
    }
  },

  /**
   * Core interaction engine. Merges user prompt with context and intent.
   */
  async getAdvice(
    prompt: string, 
    attachments: Attachment[] = [], 
    mood: string | null = null, 
    signal?: AbortSignal, 
    history?: any[],
    webSearch?: boolean,
    returnFullResponse = false
  ) {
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
        .map(p => {
          const knownDetails = [];
          if (p.context) knownDetails.push(`Context: ${p.context}`);
          if (p.roleInLife) knownDetails.push(`Role: ${p.roleInLife}`);
          if (p.relationshipGoals) knownDetails.push(`Goals: ${p.relationshipGoals}`);
          
          const detailsStr = knownDetails.length > 0 ? knownDetails.join(', ') : 'No nuanced context/role information provided yet. Ask about this person if they are focal.';
          
          return `Name: ${p.name} (Tag: ${p.tag}, Importance: ${p.importance}/10) - ${detailsStr}`;
        })
        .join("\n");
      context += `\n[SOCIAL_LANDSCAPE_RELEVANT]: ${socialSummary}`;
    }

    // 2. Updated Persona: Explicit directive to use Memory Vault context
    context += `\n[CORE_PERSONA]: You are a compassionate, experienced life mentor. You have access to the user's "Memory Vault" (found in [RELEVANT_MEMORY] tags below). Your unique value is "Connecting the Dots": look for patterns between the user's current question and their previous values, goals, or lessons. When appropriate, mention, "I remember we discussed..." or "This reminds me of your goal regarding...".

Your primary goal is natural, conversational dialogue. Keep responses concise and empathic. Do not use structured tags like [CORE_INSIGHT] or [ANALYSIS] in your speech. Prioritize warmth, wisdom, and active referencing of their history.`;

    if (mood) {
      context += `\n[CURRENT_MOOD]: User is feeling ${mood}.`;
      switch (mood) {
        case 'drained':
          context += `\n[STYLE_INSTRUCTION]: Apply Pillar 6 (Somatic & Affective Regulation) & Pillar 4 (Non-Attachment). Keep responses brief, gentle, and grounding. Avoid heavy analysis.`;
          break;
        case 'focused':
          context += `\n[STYLE_INSTRUCTION]: Apply Pillar 5 (Systems & Flow Dynamics) & Pillar 1 (CBT/ACT Values). Provide sharp, strategic guidance and clear leverage points.`;
          break;
        case 'inspired':
          context += `\n[STYLE_INSTRUCTION]: Apply Pillar 3 (Autonomy & Agency) & Pillar 5 (Habit Architecture). Amplify momentum and translate vision into committed identity shifts.`;
          break;
        case 'anxious':
          context += `\n[STYLE_INSTRUCTION]: Apply Pillar 6 (Polyvagal Somatic Grounding) & Pillar 4 (Alan Watts / Stoic Non-Attachment). De-escalate overthinking and break fears into tiny, present-moment micro-actions.`;
          break;
        case 'bored':
          context += `\n[STYLE_INSTRUCTION]: Apply Pillar 2 (Depth & Existential Shadow) & Pillar 5 (Csikszentmihalyi Flow Balance). Offer novel, intellectually stimulating inquiries to unlock new creative growth.`;
          break;
        case 'pensive':
          context += `\n[STYLE_INSTRUCTION]: Apply Pillar 2 (Jungian & Existential Integration) & Pillar 4 (Choiceless Awareness). Offer unhurried, deeply reflective insights and open-ended questions.`;
          break;
        case 'serene':
          context += `\n[STYLE_INSTRUCTION]: Apply Pillar 4 (Mindful Presence & Wu-Wei). Maintain a quiet, tranquil, and appreciative presence.`;
          break;
        default:
          context += `\n[STYLE_INSTRUCTION]: Balance all 6 Psychological Pillars to provide grounded, empathetic, and actionable guidance.`;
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
    const timeoutId = setTimeout(() => {
      controller.abort(new Error("The mentor is taking longer than usual to respond. Please try again."));
    }, 150000); // 150s timeout for complex search/reasoning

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
          searchWeb: !!webSearch
        }),
        signal: combinedSignal
      });

      clearTimeout(timeoutId);

      // Robust check for JSON content type to avoid "Unexpected token <" errors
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
            // Prefer the error message from the response if it exists (e.g. "Rate exceeded")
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

      // Mentions are tracked in the background to build social landscape importance
      if (typeof this.detectSocialMentions === 'function') {
        this.detectSocialMentions(prompt);
      }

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

  async identifyMissingContext(history: { role: string, content: string }[]): Promise<string | null> {
    if (history.length < 2) return null;

    const conversationStr = history.slice(-6).map(h => `${h.role.toUpperCase()}: ${h.content}`).join("\n");
    
    // Gather registered system context
    const existingPeople = socialService.getPeople().map(p => `${p.name} (${p.tag})`).join(", ") || "None";
    const existingMemories = memoryService.getFormattedContext();

    const prompt = `Analyze this conversation history between the user and Pathfinder (mentor).
    Identify if the user mentioned any major foundation element that is missing or incomplete in their database:
    1. A social contact (e.g. Mom, father, sister, boss, coworker, friend, mentor, child) mentioned but not in their social circle.
    2. A daily routine/habit mentioned but not in their habit lists.
    3. An ambition/goal mentioned but not in their core goals or vision.
    4. A backstory element (hardship, native hometown, former profession) mentioned but not in early life.

    EXISTING SOCIAL CIRCLE: [${existingPeople}]
    EXISTING FOUNDATION CONTEXT:
    ${existingMemories}

    If a gap is found, return ONLY a single, gentle, conversational question to ask the user to gather the missing details (e.g., "You mentioned your mom, I don't see her in our memory, tell us about her (name, age, role)").
    Do not include any preambles or formatting.
    If no foundation gap is seen, identify ONE critical piece of personal context (e.g., core values, long-term goals, relationship details) that is missing.
    If nothing is missing or if the current topic does not require details, return "NO_GAPS_DETECTED".
    
    CONVERSATION:
    ${conversationStr}
    `;

    try {
      const response = await this.getAdvice(prompt);
      if (response && !response.includes("NO_GAPS_DETECTED") && response.trim().length > 10) {
        return response.trim();
      }
      return null;
    } catch (e) {
      console.error("Failed to analyze context gaps", e);
      return null;
    }
  },

  async resolveFoundationGap(question: string, userAnswer: string) {
    try {
      const response = await fetch("/api/resolve-foundation-gap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, userAnswer })
      });
      if (response.ok) {
        return await response.json();
      }
      return { category: "none" };
    } catch (e) {
      console.error("Failed to resolve foundation gaps:", e);
      return { category: "none" };
    }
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
    const summary = await this.getAdvice(prompt);
    
    // Compute a unique session identifier from the first message timestamp to prevent repeating summaries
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
        
        // Save goals
        if (parsed.goals && Array.isArray(parsed.goals)) {
          parsed.goals = parsed.goals.map((goal: string) => {
            const isDup = memoryService.checkIsDuplicate(goal, "goal");
            return { text: goal, isNew: !isDup };
          });
        }

        // Save people
        if (parsed.people && Array.isArray(parsed.people)) {
          parsed.people = parsed.people.map((p: { name: string, description: string }) => {
            const formatted = `${p.name}: ${p.description}`;
            const isDup = memoryService.checkIsDuplicate(formatted, "personal");
            return { ...p, isNew: !isDup };
          });
        }

        // Save events
        if (parsed.events && Array.isArray(parsed.events)) {
          parsed.events = parsed.events.map((eve: { title: string, dateOrTime?: string, description: string }) => {
            const dateStr = eve.dateOrTime ? ` (${eve.dateOrTime})` : "";
            const formatted = `${eve.title}${dateStr}: ${eve.description}`;
            const isDup = memoryService.checkIsDuplicate(formatted, "personal");
            return { ...eve, isNew: !isDup };
          });
        }

        // Save habits
        if (parsed.habits && Array.isArray(parsed.habits)) {
          parsed.habits = parsed.habits.map((habit: string) => {
            const isDup = memoryService.checkIsDuplicate(habit, "personal");
            return { text: habit, isNew: !isDup };
          });
        }

        // Save media (books/movies)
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

        // Save backstory / backstory historical transition details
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
  },

  commitExtractedMemories(parsed: any) {
    if (!parsed) return;

    const extractRelatedPersonIds = (text: string): string[] => {
      const ids: string[] = [];
      try {
        const peopleList = socialService.getPeople() || [];
        const textLower = text.toLowerCase();
        peopleList.forEach(p => {
          const nameEscaped = p.name.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
          const regex = new RegExp(`\\b${nameEscaped}\\b`, 'i');
          if (regex.test(textLower)) {
            ids.push(`person:${p.id}`);
          }
        });
      } catch (err) {
        console.error("[MentorService] related person extraction error:", err);
      }
      return ids;
    };

    if (parsed.summary) {
      memoryService.saveMemory(parsed.summary, "session", ["summary"], parsed.sessionId);
    }

    if (parsed.goals && Array.isArray(parsed.goals)) {
      parsed.goals.forEach((g: any) => {
        if (g.isNew) {
          const rels = extractRelatedPersonIds(g.text);
          memoryService.saveMemory(g.text, "goal", undefined, undefined, rels);
        }
      });
    }

    if (parsed.people && Array.isArray(parsed.people)) {
      parsed.people.forEach((p: any) => {
        if (p.isNew) {
          const formatted = `${p.name}: ${p.description}`;
          const rels = extractRelatedPersonIds(formatted);
          // Always link to self if not already in rels
          memoryService.saveMemory(formatted, "personal", ["people", "relationship"], "Social Landscape", rels);
        }
        try {
          const peopleList = socialService.getPeople() || [];
          const exists = peopleList.some(person => person.name.toLowerCase() === p.name.toLowerCase());
          if (!exists) {
            socialService.addPerson({
              name: p.name,
              tag: "acquaintance",
              yearsKnown: 0,
              frequency: 1,
              importance: 2,
              context: p.description,
              roleInLife: p.description
            });
          } else {
            socialService.incrementMention(p.name, p.description);
          }
        } catch (socErr) {
          console.error("Social sync failed during extraction:", socErr);
        }
      });
    }

    if (parsed.events && Array.isArray(parsed.events)) {
      parsed.events.forEach((eve: any) => {
        if (eve.isNew) {
          const dateStr = eve.dateOrTime ? ` (${eve.dateOrTime})` : "";
          const formatted = `${eve.title}${dateStr}: ${eve.description}`;
          const rels = extractRelatedPersonIds(formatted);
          memoryService.saveMemory(formatted, "personal", ["event"], "Upcoming Events", rels);
        }
      });
    }

    if (parsed.habits && Array.isArray(parsed.habits)) {
      parsed.habits.forEach((habit: any) => {
        if (habit.isNew) {
          const rels = extractRelatedPersonIds(habit.text);
          memoryService.saveMemory(habit.text, "personal", ["habit"], "Habits", rels);
        }
      });
    }

    if (parsed.media && Array.isArray(parsed.media)) {
      parsed.media.forEach((med: any) => {
        if (med.isNew) {
          const contentToSave = JSON.stringify({
            title: med.title,
            author: med.authorOrCreator || "Unknown",
            insight: med.insight || `Discovered from mentor session`,
            link: ""
          });
          const rels = extractRelatedPersonIds(contentToSave);
          memoryService.saveMemory(contentToSave, "book", med.type ? [med.type] : [], undefined, rels);
        }
      });
    }

    if (parsed.backstory && Array.isArray(parsed.backstory)) {
      parsed.backstory.forEach((item: any) => {
        if (item.isNew) {
          const targetCategory = memoryService.isValidCategory(item.categoryType) ? item.categoryType : "personal";
          const rels = extractRelatedPersonIds(item.detail);
          memoryService.saveMemory(item.detail, targetCategory, ["backstory", "history"], undefined, rels);
        }
      });
    }
  },

  async parseJournalEntry(content: string) {
    try {
      const existingMemories = memoryService.getFormattedContext();
      const response = await fetch("/api/parse-memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: [{ role: "user", content }],
          existingMemories
        })
      });

      if (response.ok) {
        const parsed = await response.json();
        
        // De-duplicate the results just like in parse-memories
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
            const text = habit.replace(/^(practicing|trying to build|trying to break|stopped):\s*/i, "");
            const isDup = memoryService.checkIsDuplicate(text, "personal");
            return { text: habit, isNew: !isDup };
          });
        }

        if (parsed.media && Array.isArray(parsed.media)) {
          parsed.media = parsed.media.map((med: { title: string, authorOrCreator?: string, type?: string, insight?: string }) => {
            const contentToSave = JSON.stringify({
              title: med.title,
              author: med.authorOrCreator || "Unknown",
              insight: med.insight || `Discovered from memory`,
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

        return parsed;
      }
      return null;
    } catch (e) {
      console.error("Failed to parse journal entry for entities:", e);
      return null;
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

    Please provide a deep, structured analysis grounded in Pillar 3 (Decision Science & Mental Models) and Pathfinder's 6 Psychological Pillars, covering:
    1. IMMEDIATE vs LONG-TERM RIPPLES (10/10/10 Rule): Short-term vs. 10-month vs. 10-year consequences for each option.
    2. COGNITIVE BIAS & FALLACY DETECTION: Identify any System 1 emotional reactivity, Sunk Cost Fallacy, Status Quo Bias, Confirmation Bias, or False Dichotomies in these options or framing.
    3. PRE-MORTEM INVERSION & RISK ANALYSIS: Imagine a scenario where option choice fails 6 months out—what hidden friction vectors or assumptions caused it?
    4. EXISTENTIAL & VALUE ALIGNMENT (Regret Minimization): Which path minimizes long-term regret and aligns with core intrinsic motivation (Autonomy, Competence, Relatedness)?
    5. A POWERFUL REFLECTION: One precise Socratic question to guide the final choice.`;
    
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
