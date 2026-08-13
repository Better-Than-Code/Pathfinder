import { memoryService } from "../memoryService";
import { socialService } from "../socialService";

export const cognitiveModules = {
  async getOpeningMessage(persona?: string): Promise<string> {
    const context = memoryService.getFormattedContext();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch("/api/opening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context, persona }),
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

    const lastMentorMsg = [...history].reverse().find(h => h.role === "mentor")?.content || "";
    // If the mentor already asked a question in their latest message, do not duplicate with a Context Requested box
    if (lastMentorMsg.includes("?")) {
      return null;
    }

    const conversationStr = history.slice(-4).map(h => `${h.role.toUpperCase()}: ${h.content}`).join("\n");
    const existingPeople = socialService.getPeople().map(p => `${p.name} (${p.tag})`).join(", ") || "None";
    const existingMemories = memoryService.getFormattedContext();

    const prompt = `You are Pathfinder's Context Gap Evaluator.
Analyze this recent conversation.
Identify if the user mentioned a SPECIFIC missing foundation record NOT yet in their database:
1. A social contact mentioned without a name/relation in Vault (Existing People: [${existingPeople}]).
2. A key career title or location mentioned without record in Vault.

CRITICAL INSTRUCTIONS:
- If no specific database entity is missing, return "NO_GAPS_DETECTED".
- If a missing entity IS identified, return ONLY a concise question (STRICTLY UNDER 15 WORDS) to fill that specific database gap (e.g., "What is your manager's name?").
- Do NOT output paragraphs, markdown links, advice, or repeat Pathfinder's message.

CONVERSATION:
${conversationStr}`;

    try {
      const response = await getAdviceFn(prompt);
      if (!response) return null;

      const trimmed = response.trim();
      if (trimmed.includes("NO_GAPS_DETECTED") || trimmed.length < 8 || trimmed.length > 130) {
        return null;
      }

      // Filter out responses that contain markdown links, URLs, or long text chunks
      if (trimmed.includes("http://") || trimmed.includes("https://") || trimmed.includes("](") || trimmed.split("\n").length > 2) {
        return null;
      }

      // Clean up any extraneous quotes or prefixes
      const cleaned = trimmed.replace(/^["']|["']$/g, "").replace(/^\[Context Requested\]:?\s*/i, "");
      return cleaned;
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

  async startDecisionAnalysis(decision: string, options: string[], lensOrGetAdviceFn: string | ((prompt: string) => Promise<string>), getAdviceFn?: (prompt: string) => Promise<string>) {
    let lens: string | undefined;
    let actualGetAdviceFn: (prompt: string) => Promise<string>;

    if (typeof lensOrGetAdviceFn === "function") {
      actualGetAdviceFn = lensOrGetAdviceFn;
    } else {
      lens = lensOrGetAdviceFn;
      actualGetAdviceFn = getAdviceFn!;
    }

    let lensDirectives = "";
    if (lens === "first_principles") {
      lensDirectives = `
    [SPECIAL_COGNITIVE_LENS: FIRST PRINCIPLES THINKING]
    You are strictly guided by First Principles Thinking. Deconstruct this dilemma to its absolute fundamental, undeniable truths. Strip away analogies, conventions, and secondary assumptions. Map out how to build a choice from the bedrock realities up. Socraticly challenge the user to separate factual elements from social constructs and personal assumptions.`;
    } else if (lens === "second_order") {
      lensDirectives = `
    [SPECIAL_COGNITIVE_LENS: SECOND-ORDER EFFECTS]
    You are strictly guided by Second-Order Effects Analysis. Focus deeply on consequences of consequences. Do not analyze only the immediate outcomes of each option. Map out the secondary, tertiary, and systemic downstream ripples of each path across 10 minutes, 10 months, and 10 years (applying the 10/10/10 Rule). Highlight the cascading impacts on energy, relationships, and professional momentum.`;
    } else if (lens === "inversion") {
      lensDirectives = `
    [SPECIAL_COGNITIVE_LENS: INVERSION / PRE-MORTEM]
    You are strictly guided by Inversion Thinking (Pre-Mortem analysis). Assume that 6 months from now, this choice has failed catastrophically. The outcome is a disaster. Socraticly deconstruct exactly how and why this failed. Map out the silent friction vectors, unchecked assumptions, and hidden risk parameters that led to this failure. Force the user to face these uncomfortable failure modes.`;
    } else if (lens === "dichotomy") {
      lensDirectives = `
    [SPECIAL_COGNITIVE_LENS: STOIC DICHOTOMY OF CONTROL]
    You are strictly guided by the Stoic Dichotomy of Control. Systematically segregate all variables of this decision into two clear spheres:
    1. Things 100% within direct control (e.g., character, actions, attention, internal response).
    2. Things outside control (e.g., external circumstances, other people's reactions, final market outcomes, luck).
    Instruct the user on how to disinvest emotional energy from the latter, focusing 100% of their strategic action and quiet resolve on the former.`;
    }

    const prompt = `Analyze this decision: "${decision}". 
    The options being considered are: 
    ${options.map((o, i) => `${i + 1}. ${o}`).join("\n")}

    Please provide a deep, structured analysis grounded in Pillar 3 (Decision Science & Mental Models) and Pathfinder's 6 Psychological Pillars, covering:${lensDirectives}
    1. IMMEDIATE vs LONG-TERM RIPPLES (10/10/10 Rule): Short-term vs. 10-month vs. 10-year consequences for each option.
    2. COGNITIVE BIAS & FALLACY DETECTION: Identify any System 1 emotional reactivity, Sunk Cost Fallacy, Status Quo Bias, Confirmation Bias, or False Dichotomies in these options or framing.
    3. PRE-MORTEM INVERSION & RISK ANALYSIS: Imagine a scenario where option choice fails 6 months out—what hidden friction vectors or assumptions caused it?
    4. EXISTENTIAL & VALUE ALIGNMENT (Regret Minimization): Which path minimizes long-term regret and aligns with core intrinsic motivation (Autonomy, Competence, Relatedness)?
    5. A POWERFUL REFLECTION: One precise Socratic question to guide the final choice.`;

    return actualGetAdviceFn(prompt);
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

    // Curated Stoic-Socratic Socratic Reflection Engine (Zero API Tokens)
    const reflectionBank = [
      "What is one principle you will not compromise on today, regardless of external pressure?",
      "Which obstacle currently in your path is actually instructing you on how to proceed?",
      "If today were a microcosm of your entire life, what quality of attention would you give it?",
      "What uncomfortable truth are you avoiding, and what would happen if you faced it with courage?",
      "Where are you expending energy on things outside your direct sphere of control?",
      "What would your most grounded, wise self advise you to focus on in the next three hours?",
      "What is the single highest-leverage decision you can make before the sun sets today?",
      "In what area of your life are you mistaking motion for true progress?",
      "Who in your life needs your presence and quiet listening more than your advice today?",
      "If you stripped away all external expectations, what authentic goal remains paramount?",
      "What boundary do you need to establish today to protect your cognitive clarity?",
      "What small act of discipline today will your future self thank you for a year from now?",
      "How can you transform a recent setback into a foundational lesson for your growth?",
      "What assumption are you holding right now that deserves to be questioned?",
      "What are you holding onto that you need to forgive or let go of to move forward lightly?",
      "Where can you practice voluntary restraint today to sharpen your self-mastery?",
      "What is the quietest voice inside you trying to tell you about your current trajectory?"
    ];

    // Seeded deterministic selection based on YYYY-MM-DD hash
    let dateHash = 0;
    for (let i = 0; i < today.length; i++) {
      dateHash = (dateHash << 5) - dateHash + today.charCodeAt(i);
      dateHash |= 0;
    }
    const index = Math.abs(dateHash) % reflectionBank.length;
    const reflection = reflectionBank[index];

    newCache[today] = reflection;
    localStorage.setItem("pathfinder_daily_insights", JSON.stringify(newCache));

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
