import { memoryService } from "../memoryService";
import { socialService } from "../socialService";

export const contextBuilder = {
  buildContext(prompt: string, mood: string | null = null, history?: any[]): { context: string; enrichedPrompt: string } {
    // 1. Intelligent Context Retrieval: Only pull what's relevant to the current conversation
    let context = memoryService.getRelevantContext(prompt);

    // 2. Sovereign Blueprint Grounding (Resolves "Semantic Amnesia"): Always inject key biological & biographical baseline
    try {
      const memories = memoryService.getMemories();
      const profileMemory = memories.find(m => 
        m.category === "personal" && 
        (m.subCategory === "Profile" || 
          (m.content.includes("Name:") && 
           m.content.includes("Age:") && 
           m.content.includes("Profession:") && 
           !m.tags?.includes("habit") && 
           !m.tags?.includes("social_matrix") && 
           !m.tags?.includes("family")))
      );

      if (profileMemory) {
        const lines = profileMemory.content.split("\n");
        const extractedDetails = lines.filter(line => {
          return line.startsWith("Name:") || 
                 line.startsWith("Profession:") || 
                 line.startsWith("Location:") ||
                 line.startsWith("MissionStatement:") ||
                 line.startsWith("CoreValues:") ||
                 line.startsWith("SleepHabits:") ||
                 line.startsWith("EnergyCycles:");
        }).join("\n");

        if (extractedDetails) {
          context = `[SOVEREIGN_BLUEPRINT_GROUNDING]:\n${extractedDetails}\n\n${context}`;
        }
      }
    } catch (err) {
      console.error("[contextBuilder] Failed to ground demographics baseline:", err);
    }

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

    // Include recent history in context
    if (history && history.length > 0) {
      const recentHistory = history.slice(-5).map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n");
      context += `\n[RECENT_CHAT_HISTORY]:\n${recentHistory}`;
    }

    // Detect basic intent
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

    const enrichedPrompt = intentHint ? `${intentHint}\n\n${prompt}` : prompt;

    return { context, enrichedPrompt };
  }
};
