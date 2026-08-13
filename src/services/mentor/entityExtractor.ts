import { perceptionLobe } from "../../brain/lobes/perception/entityExtractor";

export const entityExtractor = {
  extractRelatedEntityIds(text: string): string[] {
    return perceptionLobe.extractRelatedEntityIds(text);
  },

  commitExtractedMemories(parsed: any) {
    return perceptionLobe.commitExtractedMemories(parsed);
  },

  async parseJournalEntry(content: string) {
    const res = await perceptionLobe.parseInput(content);
    return res ? res.rawParsed : null;
  }
};
