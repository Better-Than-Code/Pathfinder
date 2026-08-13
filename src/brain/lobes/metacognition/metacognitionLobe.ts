import { memoryService } from "../../../services/memoryService";
import { socialService } from "../../../services/socialService";
import { ProfileAuditReport } from "../../types";

export const metacognitionLobe = {
  /**
   * Audits profile completeness across foundational pillars
   */
  auditProfileCompleteness(): ProfileAuditReport {
    const memories = memoryService.getMemories().filter(m => !m.isForgotten);
    const people = socialService.getPeople();

    const hasValues = memories.some(m => m.category === "value");
    const hasGoals = memories.some(m => m.category === "goal");
    const hasOriginStory = memories.some(m => m.subCategory === "Origin Story" || m.tags?.includes("history"));
    const hasPeople = people.length > 0;

    const missingPillars: string[] = [];
    if (!hasValues) missingPillars.push("Core Values");
    if (!hasGoals) missingPillars.push("Long-term Vision & Goals");
    if (!hasOriginStory) missingPillars.push("Origin Story & Background");
    if (!hasPeople) missingPillars.push("Social Matrix & Connections");

    const totalPillars = 4;
    const filledPillars = totalPillars - missingPillars.length;
    const completenessPercentage = Math.round((filledPillars / totalPillars) * 100);

    const suggestedPrompts: string[] = [];
    if (!hasValues) suggestedPrompts.push("What are 3 non-negotiable principles that guide your decisions?");
    if (!hasGoals) suggestedPrompts.push("What is one major goal you want to achieve over the next 12 months?");
    if (!hasOriginStory) suggestedPrompts.push("What defining life experience shaped who you are today?");
    if (!hasPeople) suggestedPrompts.push("Who are the key mentors, partners, or friends in your close circle?");

    return {
      completenessPercentage,
      missingPillars,
      unverifiedInsightCount: 0,
      suggestedPrompts
    };
  }
};
