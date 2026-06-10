import React, { createContext, useContext, ReactNode } from "react";
import { useProfileData } from "../../hooks/useProfileData";
import { Memory } from "../../services/memoryService";
import { Person } from "../../services/socialService";

export type ProfileContextType = ReturnType<typeof useProfileData> & {
  isEditingDemographics: boolean;
  setIsEditingDemographics: (val: boolean) => void;
  // Habits
  habits: Memory[];
  groupedHabits: {
    ongoing: Memory[];
    building: Memory[];
    breaking: Memory[];
    stopped: Memory[];
  };
  expandedGroups: Record<string, boolean>;
  setExpandedGroups: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  isAddingHabit: boolean;
  setIsAddingHabit: (val: boolean) => void;
  habitName: string;
  setHabitName: (val: string) => void;
  habitAction: "practicing" | "building" | "breaking" | "stopped";
  setHabitAction: (val: "practicing" | "building" | "breaking" | "stopped") => void;
  habitFrequency: string;
  setHabitFrequency: (val: string) => void;
  editingHabitId: string | null;
  setEditingHabitId: (val: string | null) => void;
  handleSaveHabit: () => void;
  handleEditHabit: (memo: Memory) => void;
  handleDeleteHabit: (id: string) => void;

  // Social
  isEditingRelationships: boolean;
  setIsEditingRelationships: (val: boolean) => void;
  editingPersonId: string | null;
  setEditingPersonId: (val: string | null) => void;
  selectedPerson: Person | null;
  setSelectedPerson: (val: Person | null) => void;
  isAddingPerson: boolean;
  setIsAddingPerson: (val: boolean) => void;
  newPerson: Omit<Person, "id" | "mentionCount">;
  setNewPerson: (val: Omit<Person, "id" | "mentionCount">) => void;
  socialFilter: 'all' | 'inner' | 'family';
  setSocialFilter: (val: 'all' | 'inner' | 'family') => void;

  // Roles
  isEditingRoles: boolean;
  setIsEditingRoles: (val: boolean) => void;

  // Mission
  isEditingMission: boolean;
  setIsEditingMission: (val: boolean) => void;

  // Chronicle
  isEditingChronicle: boolean;
  setIsEditingChronicle: (val: boolean) => void;
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children, value }: { children: ReactNode, value: ProfileContextType }) {
  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfileContext() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error("useProfileContext must be used within a ProfileProvider");
  }
  return context;
}
