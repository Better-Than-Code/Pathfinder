export interface MentorPersonaConfig {
  id: string;
  name: string;
  title: string;
  description: string;
  quote: string;
  iconName: string;
  systemDirective: string;
  openingDirective: string;
}

export const MENTOR_PERSONAS: Record<string, MentorPersonaConfig> = {
  classic_baseline: {
    id: "classic_baseline",
    name: "Classic Baseline Engine",
    title: "Original Unadorned Pathfinder Engine",
    description: "The original baseline mentor prompt without persona overlays or specific psychological archetype directives.",
    quote: "Listen closely to color the canvas.",
    iconName: "Zap",
    systemDirective: "ENGINE MODE: Classic Baseline Engine (Original unadorned system prompt). Focus purely on general life mentoring without persona overlay.",
    openingDirective: "Generate a single, resonant opening greeting greeting the user as they return to this dialogue."
  }
};

export function getPersonaConfig(personaId?: string): MentorPersonaConfig {
  if (personaId && MENTOR_PERSONAS[personaId]) {
    return MENTOR_PERSONAS[personaId];
  }
  return MENTOR_PERSONAS.classic_baseline;
}

