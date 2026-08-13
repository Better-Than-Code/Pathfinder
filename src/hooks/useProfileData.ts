import { useState, useEffect } from "react";
import { memoryService, Memory } from "../services/memoryService";
import { socialService, Person } from "../services/socialService";
import { parseProfileMemory } from '../utils/memoryParsing';
import { Role, Child, UserDemographics } from "../types";

export function useProfileData() {
  const [demographics, setDemographics] = useState<UserDemographics>({ 
    name: "",
    age: "", 
    profession: "", 
    location: "",
    relationship: "",
    spouseName: "",
    spouseRole: "",
    hasChildren: false,
    childrenCount: "",
    coreValues: "",
    dietaryPreferences: "",
    sleepHabits: "",
    energyCycles: "",
    personalityType: ""
  });
  const [childrenList, setChildrenList] = useState<Child[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [missionStatement, setMissionStatement] = useState("");
  const [vision, setVision] = useState({ shortTerm: "", longTerm: "" });
  const [people, setPeople] = useState<Person[]>([]);
  
  const [history, setHistory] = useState("");
  const [earlyLife, setEarlyLife] = useState("");
  const [recentEvents, setRecentEvents] = useState<{ id: string; date: string; title: string; description: string }[]>([]);
  
  const loadProfileData = () => {
    const memories = memoryService.getMemories();
    const personal = memories.find(m => 
      m.category === "personal" && 
      (m.subCategory === "Profile" || 
        (m.content.includes("Name:") && 
         m.content.includes("Age:") && 
         m.content.includes("Profession:") && 
         !m.tags?.includes("habit") && 
         !m.tags?.includes("social_matrix") && 
         !m.tags?.includes("family")))
    )?.content || "";
    
    const parsedProfile = parseProfileMemory(personal);

    setDemographics({
      name: parsedProfile.name || "",
      age: parsedProfile.age || "",
      profession: parsedProfile.profession || "",
      location: parsedProfile.location || "",
      relationship: parsedProfile.relationship || "",
      spouseName: parsedProfile.spouseName || "",
      spouseRole: parsedProfile.spouseRole || "",
      hasChildren: parsedProfile.hasChildren || false,
      childrenCount: parsedProfile.childrenCount || "",
      coreValues: parsedProfile.coreValues || "",
      dietaryPreferences: parsedProfile.dietaryPreferences || "",
      sleepHabits: parsedProfile.sleepHabits || "",
      energyCycles: parsedProfile.energyCycles || "",
      personalityType: parsedProfile.personalityType || ""
    });

    setChildrenList(parsedProfile.childrenList || []);
    setRoles(parsedProfile.roles || []);
    setMissionStatement(parsedProfile.missionStatement || "");
    setVision({
      shortTerm: parsedProfile.visionShort || "",
      longTerm: parsedProfile.visionLong || ""
    });
    setEarlyLife(parsedProfile.earlyLife || "");
    setRecentEvents(parsedProfile.recentEvents || []);
    setHistory(`[EARLY_LIFE]\n${parsedProfile.earlyLife || ""}\n[RECENT_EVENTS]\n${JSON.stringify(parsedProfile.recentEvents || [])}`);

    setPeople(socialService.getPeople());
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  return {
    demographics, setDemographics,
    childrenList, setChildrenList,
    roles, setRoles,
    missionStatement, setMissionStatement,
    vision, setVision,
    people, setPeople,
    history, setHistory,
    earlyLife, setEarlyLife,
    recentEvents, setRecentEvents,
    loadProfileData
  };
}
