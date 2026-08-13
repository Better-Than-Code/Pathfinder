export const parseProfileMemory = (content: string) => {
  const details: any = {};
  
  const getField = (key: string): string => {
    // Match only horizontal whitespace ([^\S\r\n]) instead of \s (which matches newlines)
    // to prevent empty fields from matching the next line via lookahead.
    const regex = new RegExp(`^${key}:[^\\S\\r\\n]*(.*)$`, "m");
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

  // Self-heal and clean up any historically corrupted fields (due to lookahead of empty fields matching subsequent lines)
  const profileKeys = [
    "Name", "PreferredName", "Age", "Profession", "Location", "Relationship", 
    "SpouseName", "SpouseRole", "HasChildren", "ChildrenCount", "ChildrenList", 
    "Roles", "MissionStatement", "VisionShort", "VisionLong", "CoreValues", 
    "DietaryPreferences", "SleepHabits", "EnergyCycles", "PersonalityType", "SocialLandscape"
  ];
  for (const k of Object.keys(details)) {
    if (typeof details[k] === "string") {
      const val = details[k].trim();
      for (const pKey of profileKeys) {
        if (val.startsWith(`${pKey}:`)) {
          details[k] = "";
          break;
        }
      }
    }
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

export interface BulletEntry {
  raw: string;
  title: string;
  detail: string;
  tags: string[];
}

export const parseBulletList = (content: string): BulletEntry[] => {
  if (!content) return [];
  
  // Split by newline and check if they look like bullet points
  const lines = content.split("\n").map(l => l.trim()).filter(Boolean);
  const bulletLines = lines.filter(l => l.startsWith("•") || l.startsWith("-") || l.startsWith("*") || l.match(/^\d+\./));
  
  if (bulletLines.length === 0) return [];
  
  return bulletLines.map(line => {
    // Clean bullet marker from the start
    let cleanLine = line.replace(/^[•\-\*\s]+/, "").replace(/^\d+\.\s*/, "").trim();
    
    // Check if there is an inline tags pattern like [tags: tag1, tag2] or (tags: tag1, tag2) at the end
    let tags: string[] = [];
    const tagsMatch = cleanLine.match(/\[tags?:\s*([^\]]+)\]/i) || cleanLine.match(/\(tags?:\s*([^)]+)\)/i);
    if (tagsMatch) {
      tags = tagsMatch[1].split(",").map(t => t.trim()).filter(Boolean);
      cleanLine = cleanLine.replace(tagsMatch[0], "").trim();
    }
    
    // Try splitting by standard title-detail delimiters: ": ", " — ", " - "
    let title = "";
    let detail = cleanLine;
    
    const splitIndex = cleanLine.indexOf(": ");
    const dashIndex = cleanLine.indexOf(" — ");
    const hyphenIndex = cleanLine.indexOf(" - ");
    
    let separatorIndex = -1;
    let separatorLength = 0;
    
    const indices = [
      { idx: splitIndex, len: 2 },
      { idx: dashIndex, len: 3 },
      { idx: hyphenIndex, len: 3 }
    ].filter(item => item.idx !== -1).sort((a, b) => a.idx - b.idx);
    
    if (indices.length > 0) {
      separatorIndex = indices[0].idx;
      separatorLength = indices[0].len;
    }
    
    if (separatorIndex !== -1 && separatorIndex < 40) { // Keep title reasonably short to avoid splitting full sentences
      title = cleanLine.substring(0, separatorIndex).trim();
      detail = cleanLine.substring(separatorIndex + separatorLength).trim();
    }
    
    return {
      raw: line,
      title,
      detail,
      tags
    };
  });
};

export interface SocialMemoryDetail {
  name: string;
  type: "family" | "friend" | "acquaintance" | "connection";
  role?: string;
  roleInLife?: string;
  insight?: string;
}

export const parseSocialMemory = (content: string): SocialMemoryDetail | null => {
  const lowercase = content.toLowerCase();
  const isFamily = lowercase.startsWith("family member:") || lowercase.includes("family member:");
  const isSocial = lowercase.startsWith("social connection:") || lowercase.includes("social connection:") || lowercase.includes("social member:");
  
  if (!isFamily && !isSocial) return null;
  
  // Parse Name
  let name = "";
  const nameMatch = content.match(/(?:Family member|Social connection|Social member):\s*([^,\n]+)/i);
  if (nameMatch) {
    name = nameMatch[1].trim();
  }
  
  // Parse Role / Family Role
  let role = "";
  const roleMatch = content.match(/Role:\s*([^,\n]+)/i) || content.match(/Family Role:\s*([^,\n]+)/i);
  if (roleMatch) {
    role = roleMatch[1].trim();
  }
  
  // Parse Role in Life
  let roleInLife = "";
  const roleInLifeMatch = content.match(/Role in life:\s*([^,\n]+)/i);
  if (roleInLifeMatch) {
    roleInLife = roleInLifeMatch[1].trim();
  }
  
  // Parse Insight
  let insight = "";
  const insightMatch = content.match(/Recent insight:\s*["']?([^"\n]+)["']?/i);
  if (insightMatch) {
    insight = insightMatch[1].trim();
  }
  
  return {
    name,
    type: isFamily ? "family" : "connection",
    role: role || undefined,
    roleInLife: roleInLife || undefined,
    insight: insight || undefined
  };
};

