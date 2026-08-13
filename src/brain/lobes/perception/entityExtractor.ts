import { memoryService } from "../../../services/memoryService";
import { socialService } from "../../../services/socialService";
import { focusService } from "../../../services/focusService";
import { PerceptionResult } from "../../types";

export const perceptionLobe = {
  /**
   * Extract related entity IDs (people, memories) cross-functionally
   */
  extractRelatedEntityIds(text: string): string[] {
    const ids: string[] = [];
    try {
      // 1. Related people from Social Matrix
      const peopleList = socialService.getPeople() || [];
      const textLower = text.toLowerCase();
      peopleList.forEach(p => {
        const nameEscaped = p.name.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(`\\b${nameEscaped}\\b`, 'i');
        if (regex.test(textLower)) {
          ids.push(`person:${p.id}`);
        }
      });

      // 2. Memory co-occurrence linking
      const memories = memoryService.getMemories().filter(m => !m.isForgotten);
      memories.forEach(m => {
        if (m.content && m.content.length > 15) {
          const words = m.content.toLowerCase().split(/\s+/).filter(w => w.length > 4 && !["about", "which", "there", "their", "would", "could", "should", "journal", "history"].includes(w));
          let matchCount = 0;
          for (const w of words) {
            if (textLower.includes(w)) matchCount++;
          }
          if (matchCount >= 3) {
            ids.push(`memory:${m.id}`);
          }
        }
      });
    } catch (err) {
      console.error("[PerceptionLobe] entity extraction error:", err);
    }
    return Array.from(new Set(ids));
  },

  /**
   * Commit parsed insights to the Vault and Social Matrix
   */
  commitExtractedMemories(parsed: any) {
    if (!parsed) return;

    if (parsed.summary) {
      memoryService.saveMemory(parsed.summary, "session", ["summary"], parsed.sessionId);
    }

    if (parsed.goals && Array.isArray(parsed.goals)) {
      parsed.goals.forEach((g: any) => {
        if (g.isNew) {
          const rels = this.extractRelatedEntityIds(g.text);
          memoryService.saveMemory(g.text, "goal", undefined, undefined, rels);
        }
      });
    }

    if (parsed.people && Array.isArray(parsed.people)) {
      parsed.people.forEach((p: any) => {
        if (p.isNew) {
          const formatted = `${p.name}: ${p.description}`;
          const rels = this.extractRelatedEntityIds(formatted);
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
          console.error("[PerceptionLobe] Social sync error:", socErr);
        }
      });
    }

    if (parsed.events && Array.isArray(parsed.events)) {
      parsed.events.forEach((eve: any) => {
        if (eve.isNew) {
          const dateStr = eve.dateOrTime ? ` (${eve.dateOrTime})` : "";
          const formatted = `${eve.title}${dateStr}: ${eve.description}`;
          const rels = this.extractRelatedEntityIds(formatted);
          memoryService.saveMemory(formatted, "personal", ["event"], "Upcoming Events", rels);
        }
      });
    }

    if (parsed.habits && Array.isArray(parsed.habits)) {
      let addedAny = false;
      parsed.habits.forEach((habit: any) => {
        if (habit.isNew) {
          const rels = this.extractRelatedEntityIds(habit.text);
          memoryService.saveMemory(habit.text, "personal", ["habit"], "Habits", rels);
          addedAny = true;
        }
      });
      if (addedAny) {
        focusService.syncWithMemoryVault();
      }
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
          const rels = this.extractRelatedEntityIds(contentToSave);
          memoryService.saveMemory(contentToSave, "book", med.type ? [med.type] : [], undefined, rels);
        }
      });
    }

    if (parsed.backstory && Array.isArray(parsed.backstory)) {
      parsed.backstory.forEach((item: any) => {
        if (item.isNew) {
          const targetCategory = memoryService.isValidCategory(item.categoryType) ? item.categoryType : "personal";
          const rels = this.extractRelatedEntityIds(item.detail);
          memoryService.saveMemory(item.detail, targetCategory, ["backstory", "history"], undefined, rels);
        }
      });
    }
  },

  /**
   * Parse journal or input text to detect structured entities
   */
  async parseInput(content: string): Promise<PerceptionResult | null> {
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

        const relatedEntityIds = this.extractRelatedEntityIds(content);

        return {
          relatedEntityIds,
          extractedGoals: parsed.goals,
          extractedPeople: parsed.people,
          extractedEvents: parsed.events,
          extractedHabits: parsed.habits,
          extractedMedia: parsed.media,
          extractedBackstory: parsed.backstory,
          rawParsed: parsed
        };
      }
      return null;
    } catch (e) {
      console.error("[PerceptionLobe] parse input error:", e);
      return null;
    }
  }
};
