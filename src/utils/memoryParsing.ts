export const parseProfileMemory = (content: string) => {
  const details: any = {};
  
  const getField = (key: string): string => {
    const regex = new RegExp(`^${key}:\\s*(.*)$`, "m");
    const match = content.match(regex);
    if (!match) return "";
    return match[1].trim();
  };

  details.name = getField("Name") || getField("PreferredName");
  details.age = getField("Age");
  details.profession = getField("Profession");
  details.location = getField("Location");
  details.relationship = getField("Relationship");
  details.spouseName = getField("SpouseName");
  details.spouseRole = getField("SpouseRole");
  details.hasChildren = getField("HasChildren") === "true";
  details.childrenCount = getField("ChildrenCount");
  
  const childrenListStr = getField("ChildrenList");
  if (childrenListStr) {
    try {
      details.childrenList = JSON.parse(childrenListStr);
    } catch (_) {
      details.childrenList = [];
    }
  }

  const rolesStr = getField("Roles");
  if (rolesStr) {
    try {
      details.roles = JSON.parse(rolesStr);
    } catch (_) {
      details.roles = [];
    }
  }

  details.missionStatement = getField("MissionStatement");
  details.visionShort = getField("VisionShort");
  details.visionLong = getField("VisionLong");
  details.coreValues = getField("CoreValues");
  details.dietaryPreferences = getField("DietaryPreferences");
  details.sleepHabits = getField("SleepHabits");
  details.energyCycles = getField("EnergyCycles");
  details.personalityType = getField("PersonalityType");
  details.socialLandscape = getField("SocialLandscape");

  if (content.includes("[EARLY_LIFE]")) {
    const parts = content.split("[EARLY_LIFE]");
    if (parts.length > 1) {
      let early = parts[1];
      if (early.includes("[RECENT_EVENTS]")) {
        const subParts = early.split("[RECENT_EVENTS]");
        details.earlyLife = subParts[0].trim();
        const jsonStr = subParts[1].trim();
        try {
          details.recentEvents = JSON.parse(jsonStr);
        } catch (_) {
          details.recentEvents = [];
        }
      } else {
        details.earlyLife = early.trim();
        details.recentEvents = [];
      }
    }
  } else {
    details.recentEvents = [];
  }

  return details;
}



export const parseHabitText = (content: string) => {
  const lowercase = content.toLowerCase();
  let action: "practicing" | "building" | "breaking" | "stopped" | "neutral" = "neutral";
  let text = content;
  let frequency = "Daily";

  const freqMatch = content.match(/\(frequency:\s*([^)]+)\)/i) || content.match(/\(freq:\s*([^)]+)\)/i);
  if (freqMatch) {
    frequency = freqMatch[1].trim();
    text = text.replace(/\s*\([^)]+\)/, "").trim();
  }

  if (lowercase.startsWith("trying to break:") || lowercase.startsWith("breaking:")) {
    action = "breaking";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else if (lowercase.startsWith("trying to build:") || lowercase.startsWith("building:")) {
    action = "building";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else if (lowercase.startsWith("stopped:") || lowercase.startsWith("broken:") || lowercase.startsWith("quit:")) {
    action = "stopped";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else if (lowercase.startsWith("practicing:") || lowercase.startsWith("doing:") || lowercase.startsWith("habit:")) {
    action = "practicing";
    text = content.substring(content.indexOf(":") + 1).trim();
  } else {
    // keyword matching
    if (lowercase.includes("quit") || lowercase.includes("stopped") || lowercase.includes("broke") || lowercase.includes("quit ")) {
      action = "stopped";
    } else if (lowercase.includes("building") || lowercase.includes("start")) {
      action = "building";
    } else if (lowercase.includes("break") || lowercase.includes("stop")) {
      action = "breaking";
    } else {
      action = "practicing";
    }
  }

  if (text.includes(" (Frequency:")) {
    text = text.split(" (Frequency:")[0].trim();
  }

  return { action, text, frequency };
}
