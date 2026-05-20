export interface Role {
  id: string;
  title: string;
  statement: string;
  icon?: string;
  priorities: string[];
}

export interface Child {
  name: string;
  age: string;
}

export interface UserDemographics {
  age: string;
  profession: string;
  location: string;
  relationship: string;
  spouseName: string;
  spouseRole: string;
  hasChildren: boolean;
  childrenCount: string;
  coreValues: string;
  dietaryPreferences: string;
  sleepHabits: string;
  energyCycles: string;
  personalityType: string;
}
