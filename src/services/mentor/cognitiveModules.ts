import { memoryService } from "../memoryService";
import { socialService } from "../socialService";

export const cognitiveModules = {
  async getOpeningMessage(): Promise<string> {
    const context = memoryService.getFormattedContext();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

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

  async identifyMissingContext(
    history: { role: string; content: string }[],
    getAdviceFn: (prompt: string) => Promise<string>
  ): Promise<string | null> {
    if (history.length < 2) return null;

    const conversationStr = history.slice(-6).map(h => `${h.role.toUpperCase()}: ${h.content}`).join("\n");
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
      const response = await getAdviceFn(prompt);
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

  async summarizeWebContent(url: string, content: string, getAdviceFn: (prompt: string) => Promise<string>) {
    const prompt = `I have fetched content from this URL: ${url}. 
    Please summarize the most important insights or knowledge from this page that would be useful for a life mentor to know about me or the things I'm interested in. 
    Focus on key takeaways, values expressed, or factual information that defines my interests.
    
    CONTENT:
    ${content.substring(0, 10000)}
    
    Return a concise summary (1-3 paragraphs) that captures the essence of this content.`;

    return getAdviceFn(prompt);
  },

  async startDecisionAnalysis(decision: string, options: string[], getAdviceFn: (prompt: string) => Promise<string>) {
    const prompt = `Analyze this decision: "${decision}". 
    The options being considered are: 
    ${options.map((o, i) => `${i + 1}. ${o}`).join("\n")}

    Please provide a deep, structured analysis grounded in Pillar 3 (Decision Science & Mental Models) and Pathfinder's 6 Psychological Pillars, covering:
    1. IMMEDIATE vs LONG-TERM RIPPLES (10/10/10 Rule): Short-term vs. 10-month vs. 10-year consequences for each option.
    2. COGNITIVE BIAS & FALLACY DETECTION: Identify any System 1 emotional reactivity, Sunk Cost Fallacy, Status Quo Bias, Confirmation Bias, or False Dichotomies in these options or framing.
    3. PRE-MORTEM INVERSION & RISK ANALYSIS: Imagine a scenario where option choice fails 6 months out—what hidden friction vectors or assumptions caused it?
    4. EXISTENTIAL & VALUE ALIGNMENT (Regret Minimization): Which path minimizes long-term regret and aligns with core intrinsic motivation (Autonomy, Competence, Relatedness)?
    5. A POWERFUL REFLECTION: One precise Socratic question to guide the final choice.`;

    return getAdviceFn(prompt);
  },

  async getDailyReflection(getAdviceFn: (prompt: string) => Promise<string>) {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const cachedReflectionsStr = localStorage.getItem("pathfinder_daily_insights") || "{}";
    let cachedReflections: Record<string, string> = {};
    try {
      cachedReflections = JSON.parse(cachedReflectionsStr);
    } catch (e) {
      console.error("Failed to parse cached insights", e);
    }

    const newCache: Record<string, string> = {};
    if (cachedReflections[today]) {
      newCache[today] = cachedReflections[today];
      if (Object.keys(cachedReflections).length > 1) {
        localStorage.setItem("pathfinder_daily_insights", JSON.stringify(newCache));
      }
      return cachedReflections[today];
    }

    const prompt = "Generate a single, profound reflective question or prompt for personal growth to help someone start their day with intention. Return just the prompt text.";
    const reflection = await getAdviceFn(prompt);

    if (reflection) {
      newCache[today] = reflection;
      localStorage.setItem("pathfinder_daily_insights", JSON.stringify(newCache));
    }

    return reflection;
  },

  detectSocialMentions(prompt: string) {
    try {
      const people = socialService.getPeople();
      const sentences = prompt.split(/[.!?]+/);

      people.forEach((p: any) => {
        const nameLower = p.name.toLowerCase();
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
