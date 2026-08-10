import { Type } from "@google/genai";
import { generateContentWithFallback, getGeminiClient } from "../geminiClient.js";
import * as _pdf from "pdf-parse";
const pdf = (_pdf as any).default || _pdf;
import mammoth from "mammoth";

export async function parseMemoriesFromDialogue(history: any[], existingMemories?: string) {
  const gemini = getGeminiClient();
  if (!gemini) {
    throw new Error("Gemini API key not configured on server");
  }

  if (!history || !Array.isArray(history) || history.length === 0) {
    return { goals: [], people: [], events: [], habits: [], media: [], backstory: [] };
  }

  const dialogue = history
    .map((h: any) => `${h.role?.toUpperCase() || "USER"}: ${h.content}`)
    .join("\n");

  const prompt = `You are Pathfinder's parsing agent. Analyze this conversation history between the user and Pathfinder (a mentor) to extract high-signal structured information for the user's permanent Memory Vault. 

CRITICAL - AVOID DUPLICATIVE OR REDUNDANT EXTRACTS:
If an item (goal, person, event, habit, media, or backstory) is ALREADY recorded in the user's Memory Vault, do NOT extract it. Below are the existing user memories. Use this list to deduplicate and only extract brand-new entries or significant updates/mutations of existing details:

EXISTING MEMORIES IN VAULT:
${existingMemories || "No existing memories."}

Only extract items that were clearly and explicitly mentioned in the conversation by the user or firmly agreed upon. Do not extrapolate, invent, or hallucinate. Keep all entries extremely concise (under 20 words each).

Extract items into these 6 categories if present:
1. goals (aspirations, ambitions, or dreams the user wants to achieve)
2. people (new people, friends, family members, or colleagues mentioned in user's life - we need their name and a brief description of who they are/their role)
3. events (notable upcoming events, milestones, or happenings mentioned - title, dateOrTime if known, and description of significance)
4. habits (habits mentioned that the user is practicing, trying to build, or trying to break. For each habit, ALWAYS prefix it with one of these exact statuses so the UI can parse it: 'practicing: <habit_name>' [for ongoing routines/practices], 'trying to build: <habit_name>' [for new habits they are starting], 'trying to break: <habit_name>' [for bad habits/vices they want to break/avoid], or 'stopped: <habit_name>' [for habits they successfully stopped, quit, or broke]. Example: 'practicing: Morning coffee', 'trying to break: Checking phone in bed')
5. media (books, articles, podcasts, movies, or other media mentioned being read/watched/recommended. Support fields: title, authorOrCreator, type (e.g., 'book' or 'movie'), insight)
6. backstory (key historical chapters, upbringing details, past environment/hometown, major past hardships, past incarceration, career shifts, and significant lived experiences that shape who they are today. Each background detail must include a 'detail' string and a 'categoryType' specifying whether it fits 'personal' [for general backstory/history], 'constraint' [for major past/present life struggles, barriers or legal/personal restrictions], or 'value' [if it is a past lesson shaping their core values])

Response Schema must be respected. Return empty arrays if a category has no items.

CONVERSATION:
${dialogue}`;

  const response = await generateContentWithFallback({
    model: "gemini-2.5-flash",
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          goals: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Ambitions or aspirations."
          },
          people: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["name", "description"]
            },
            description: "Social landscape updates."
          },
          events: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                dateOrTime: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["title", "description"]
            },
            description: "Significant upcoming events or milestones."
          },
          habits: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Regular routines or behaviors mentioned."
          },
          media: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                authorOrCreator: { type: Type.STRING },
                type: { type: Type.STRING },
                insight: { type: Type.STRING }
              },
              required: ["title"]
            },
            description: "Books, movies, or other media."
          },
          backstory: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                detail: { type: Type.STRING, description: "Deep background, past transition milestone, upbringing context, or historical lived experience." },
                categoryType: { type: Type.STRING, description: "Must be 'personal', 'constraint', or 'value'." }
              },
              required: ["detail", "categoryType"]
            },
            description: "Major pieces of user history, upbringing, past experiences, past environments, and lived obstacles."
          }
        },
        required: ["goals", "people", "events", "habits", "media", "backstory"]
      }
    }
  });

  const responseText = response.text || "{}";
  return JSON.parse(responseText);
}

export async function resolveFoundationGap(question: string, userAnswer: string) {
  const gemini = getGeminiClient();
  if (!gemini) {
    throw new Error("Gemini API key not configured on server");
  }

  const prompt = `You are a foundation-grounding agent. Your task is to analyze a context gap question asked by the Pathfinder AI mentor and the user's corresponding answer to see if we can extract a clean, structured foundation entity (Social Person, Habit, Goal, or Backstory element) to auto-save in their permanent local vault.

CONTEXT GAP INQUIRY:
"${question}"

USER RESPONSE:
"${userAnswer}"

INSTRUCTIONS:
1. Identify which foundation category is being populated: "social" (relationships/people), "habit" (practice/routines), "goal" (aspirations/ambitions), or "backstory" (milestones/upbringing). Return "none" if we cannot identify a valid, high-signal entity from the user response.
2. Extract the structured fields for that category, keeping descriptions concise (under 20 words):
   - For "social": name (required), tag ('family', 'friend', 'acquaintance', defaults to 'friend'), yearsKnown (number, default 1), frequency (number 0-10, default 5), roleInLife (a brief phrase, e.g. "my mother", "work manager"), familyRole (e.g. "Mother" or null), context (a short note).
   - For "habit": habitName (required), status ('practicing' [default], 'trying to build', 'trying to break', 'stopped'), frequency (e.g., 'daily', 'weekly', etc.).
   - For "goal": goalText (required), timeframe ('shortTerm' or 'longTerm', default 'shortTerm').
   - For "backstory": detail (required), categoryType ('personal', 'constraint', 'value', default 'personal').

Only extract if the information is explicitly provided or clearly implied by the user response. If the response is too brief or negative (e.g. "I don't want to talk about it"), return "none" for the category type.`;

  const response = await generateContentWithFallback({
    model: "gemini-2.5-flash",
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: { 
            type: Type.STRING, 
            description: "The matched category type: 'social', 'habit', 'goal', 'backstory', or 'none' if no valid entity can be extracted." 
          },
          socialEntity: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              tag: { type: Type.STRING, description: "Must be 'family', 'friend', or 'acquaintance'." },
              yearsKnown: { type: Type.INTEGER },
              frequency: { type: Type.INTEGER },
              roleInLife: { type: Type.STRING },
              familyRole: { type: Type.STRING },
              context: { type: Type.STRING }
            },
            required: ["name"]
          },
          habitEntity: {
            type: Type.OBJECT,
            properties: {
              habitName: { type: Type.STRING },
              status: { type: Type.STRING, description: "Must be 'practicing', 'trying to build', 'trying to break', or 'stopped'." },
              frequency: { type: Type.STRING }
            },
            required: ["habitName"]
          },
          goalEntity: {
            type: Type.OBJECT,
            properties: {
              goalText: { type: Type.STRING },
              timeframe: { type: Type.STRING, description: "Must be 'shortTerm' or 'longTerm'." }
            },
            required: ["goalText"]
          },
          backstoryEntity: {
            type: Type.OBJECT,
            properties: {
              detail: { type: Type.STRING },
              categoryType: { type: Type.STRING, description: "Must be 'personal', 'constraint', or 'value'." }
            },
            required: ["detail"]
          }
        },
        required: ["category"]
      }
    }
  });

  const responseText = response.text || "{}";
  return JSON.parse(responseText);
}

export async function extractDocumentContent(fileBuffer: Buffer, fileName: string) {
  let rawText = "";

  if (fileName.endsWith(".pdf")) {
    const data = await pdf(fileBuffer);
    rawText = data.text;
  } else if (fileName.endsWith(".docx")) {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    rawText = result.value;
  } else if (fileName.endsWith(".txt") || fileName.endsWith(".md")) {
    rawText = fileBuffer.toString("utf-8");
  } else {
    throw new Error("Unsupported file format");
  }

  const text = rawText.trim();
  let resumeData = null;

  if (text.length > 100) {
    const lowerText = text.toLowerCase();
    const isResume = lowerText.includes("resume") || 
                     lowerText.includes("curriculum vitae") || 
                     (lowerText.includes("experience") && (lowerText.includes("education") || lowerText.includes("skills")));
    
    if (isResume) {
      console.log(`[Extract] Detected potential resume: ${fileName}. Extracting structured history...`);
      try {
        const prompt = `Analyze the following extracted text from a document named "${fileName}". 
It appears to be a professional resume or CV.

EXTRACT AND STRUCTURE the professional narrative and history:
1. Professional Summary (A concise 2-3 sentence overview of their career identity).
2. Key Work History (Focus on roles, companies, and major accomplishments/responsibilities).
3. Core Skills & Expertise.
4. Notable Education or Credentials.

Return the result in a clean, human-readable format that Pathfinder (a life mentor) can use to "know" this person better. Use Markdown.

Document Text:
${text.substring(0, 10000)}`;

        const response = await generateContentWithFallback({
          model: "gemini-2.5-flash",
          contents: prompt,
        });
        
        if (response.text) {
          resumeData = {
            type: "resume",
            extractedNarrative: response.text
          };
        }
      } catch (aiErr) {
        console.error("AI Resume analysis failed:", aiErr);
      }
    }
  }

  return { content: text, resumeData };
}

export async function fetchNewsSignals(context: string) {
  const gemini = getGeminiClient();
  if (!gemini) {
    throw new Error("Gemini API key not configured on server");
  }

  const prompt = `You are Pathfinder's strategic signal scout. Your task is to perform a Google Search for 3-5 of the most relevant, recent (last 30 days) news headlines, technology shifts, or cultural signals that directly resonate with the following user's personal growth journey, interests, or current challenges.

User Context:
${context}

FOCUS AREAS: Personal development, AI/Tech relevant to their goals, travel/hobbies mentioned, or strategic advice for their current challenges.

GROUNDING LENS (THE 6 PSYCHOLOGICAL PILLARS):
Analyze and summarize each signal through Pathfinder's 6 Psychological Pillars:
- Cognitive/Behavioral shifts (CBT/ACT)
- Depth/Existential purpose & meaning (Jung/Frankl)
- Authentic human autonomy & task separation (Rogers/Adler)
- Non-attachment, flow & Stoic resilience (Alan Watts/Marcus Aurelius)
- Systems feedback & habit architecture (James Clear/Csikszentmihalyi)
- Somatic wellbeing & environment regulation (Polyvagal/Somatic)

CONSTRAINTS:
- Use the Google Search tool to find REAL, current news.
- Return your findings AS A JSON OBJECT.
- Each "summary" should be a high-signal, 2-3 sentence AI insight explaining precisely WHY this signal matters to the user's growth, anchored in one of the 6 Psychological Pillars.

RESPONSE FORMAT (Strict JSON):
{
  "news": [
    {
      "title": "Headline of the artifact",
      "summary": "AI resonance explanation...",
      "url": "Direct link to source"
    }
  ]
}`;

  const response = await generateContentWithFallback({
    model: "gemini-2.5-flash",
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    tools: [{ googleSearch: {} }],
    config: {
      responseMimeType: "application/json"
    },
  });

  const jsonStr = response.text || "{\"news\": []}";
  let parsed: any;
  try {
    const cleanedStr = jsonStr.replace(/```json\n?|\n?```/g, "").trim();
    parsed = JSON.parse(cleanedStr);
  } catch (e) {
    const match = jsonStr.match(/\{[\s\S]*\}/);
    if (match) {
      parsed = JSON.parse(match[0]);
    } else {
      throw new Error("Alignment sequence failed.");
    }
  }

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (groundingChunks && Array.isArray(parsed.news)) {
    parsed.news = parsed.news.map((item: any, index: number) => {
      const hasGenericUrl = !item.url || item.url.includes("google.com/search") || item.url === "#";
      if (hasGenericUrl && groundingChunks[index]?.web?.uri) {
        item.url = groundingChunks[index].web.uri;
      } else if (hasGenericUrl && groundingChunks[0]?.web?.uri) {
        item.url = groundingChunks[0].web.uri;
      }
      return item;
    });
  }

  return parsed;
}
