
import { memoryService } from "./memoryService";
export type PersonTag = "family" | "friend" | "acquaintance";

export interface Person {
  id: string;
  name: string;
  tag: PersonTag;
  yearsKnown: number;
  frequency: number; // 0-10 (how often they interact/talk)
  importance: number; // 0-10 (calculated or manual)
  context?: string; // Short note on relationship
  roleInLife?: string; // Nuanced role/significance
  familyRole?: string; // Specific family role
  relationshipGoals?: string; // New goal field
  mentionCount: number; // How many times mentioned in chat (manual update for now or logic-based)
  lastMentionContext?: string; // Last context of mention
}

const SOCIAL_KEY = "pathfinder_social_circle";

export const socialService = {
  getPeople(): Person[] {
    const data = localStorage.getItem(SOCIAL_KEY);
    return data ? JSON.parse(data) : [];
  },

  savePeople(people: Person[]): void {
    localStorage.setItem(SOCIAL_KEY, JSON.stringify(people));
  },

  _updateMemory(person: Person) {
    let content = "";
    const tags = [person.tag, person.name.toLowerCase(), "social_matrix"];
    
    if (person.tag === "family") {
      content = `Family member: ${person.name}, Role: ${person.familyRole || "Unknown"}, Role in life: ${person.roleInLife || "None"}`;
    } else {
      content = `Social connection: ${person.name}, Role: ${person.tag.charAt(0).toUpperCase() + person.tag.slice(1)}, Role in life: ${person.roleInLife || "None"}`;
    }
    
    if (person.lastMentionContext) {
      content += `, Recent insight: "${person.lastMentionContext}"`;
    }
    
    memoryService.saveMemory(content, "personal", tags);
  },

  addPerson(person: Omit<Person, "id" | "mentionCount">): Person {
    const people = this.getPeople();
    const newPerson: Person = {
      ...person,
      id: Math.random().toString(36).substring(2, 9),
      mentionCount: 0
    };
    this.savePeople([...people, newPerson]);
    this._updateMemory(newPerson);
    return newPerson;
  },

  updatePerson(id: string, updates: Partial<Person>): void {
    const people = this.getPeople();
    const updatedPeople = people.map(p => p.id === id ? { ...p, ...updates } : p);
    this.savePeople(updatedPeople);
    const updatedPerson = updatedPeople.find(p => p.id === id);
    if (updatedPerson) {
        this._updateMemory(updatedPerson);
    }
  },

  deletePerson(id: string): void {
    const people = this.getPeople();
    this.savePeople(people.filter(p => p.id !== id));
  },

  // This would be called by the mentor service when a name is detected
  incrementMention(name: string, context?: string): void {
    const people = this.getPeople();
    const index = people.findIndex(p => p.name.toLowerCase() === name.toLowerCase());
    if (index !== -1) {
      people[index].mentionCount += 1;
      if (context) {
        people[index].lastMentionContext = context;
      }
      // Auto-recalculate importance based on mentions and duration
      // Importance = (Duration * 0.1) + (Mentions * 0.5) + (Frequency * 0.4)
      const p = people[index];
      const newImp = Math.min(10, (p.yearsKnown * 0.1) + (p.mentionCount * 0.5) + (p.frequency * 0.4));
      people[index].importance = Number(newImp.toFixed(1));
      this.savePeople(people);
      this._updateMemory(p);
    }
  }
};
