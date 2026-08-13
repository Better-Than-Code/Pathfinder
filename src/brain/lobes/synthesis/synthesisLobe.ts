import { cognitiveModules } from "../../../services/mentor/cognitiveModules";
import { contextBuilder } from "../../../services/mentor/contextBuilder";
import { ReflectionGreeting } from "../../types";

export const synthesisLobe = {
  /**
   * Generates date-seeded Socratic reflection greeting
   */
  async getDailyReflection(userName?: string): Promise<ReflectionGreeting> {
    const socraticQuestion = await cognitiveModules.getDailyReflection(async () => "");
    const formattedGreeting = userName ? `Welcome back, ${userName}.` : "Welcome back, traveler.";
    return {
      greeting: formattedGreeting,
      socraticQuestion,
      sourceQuote: "The unexamined life is not worth living.",
      author: "Socrates"
    };
  },

  /**
   * Synthesizes profile & memory context for prompt submission
   */
  synthesizeContext(userMessage: string, mood?: string, history?: any[]) {
    return contextBuilder.buildContext(userMessage, mood, history);
  }
};
