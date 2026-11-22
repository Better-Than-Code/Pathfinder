import * as cheerio from "cheerio";
import { Type } from "@google/genai";
import { generateContentWithFallback, getGeminiClient, parseGeminiError } from "../geminiClient.js";
import { buildOpeningPrompt, buildSystemPrompt } from "./promptBuilder.js";

export function shouldTriggerSearchAuto(prompt: string): boolean {
  const lower = prompt.toLowerCase();
  if (lower.length < 5) return false;
  
  const searchKeywords = [
    "search", "lookup", "look up", "news", "weather", "recent", "gdp of", "population of",
    "stock price", "price of", "latest", "current", "facts on", "tell me about", "who is", "what is the current",
    "release date", "what happened with", "fact check", "today's news", "yesterday", "this week", "who won",
    "game score", "now playing", "current info on", "real-time", "real time"
  ];
  
  return searchKeywords.some(kw => lower.includes(kw));
}

export async function refineSearchQuery(prompt: string): Promise<string> {
  const cleanPrompt = prompt.replace(/\[INTENT:[^\]]+\]/g, "").trim();

  // Algorithmic NLP keyword extraction (0 tokens spent)
  const stopWords = new Set([
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't",
    "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can",
    "could", "did", "do", "does", "doing", "down", "during", "each", "few", "for", "from", "further", "had",
    "has", "have", "having", "he", "her", "here", "him", "himself", "his", "how", "i", "if", "in", "into",
    "is", "it", "its", "itself", "just", "me", "more", "most", "my", "myself", "no", "nor", "not", "of",
    "off", "on", "once", "only", "or", "other", "our", "ours", "out", "over", "own", "same", "she", "should",
    "so", "some", "such", "than", "that", "the", "their", "theirs", "them", "themselves", "then", "there",
    "these", "they", "this", "those", "through", "to", "too", "under", "until", "up", "very", "was", "we",
    "were", "what", "when", "where", "which", "while", "who", "whom", "why", "will", "with", "would", "you",
    "your", "yours", "yourself", "yourselves", "search", "lookup", "find", "tell", "please", "can", "check",
    "latest", "current", "info", "information", "news", "facts"
  ]);

  const words = cleanPrompt
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .map(w => w.trim())
    .filter(w => w.length > 2 && !stopWords.has(w.toLowerCase()));

  if (words.length > 0) {
    return words.slice(0, 5).join(" ");
  }

  return cleanPrompt.substring(0, 80).replace(/[?:!,"']/g, "");
}

export async function searchWebWithCheerio(query: string): Promise<{ title: string; url: string; snippet: string }[]> {
  const cleanQ = query.trim();
  if (!cleanQ) return [];

  const results: { title: string; url: string; snippet: string }[] = [];
  
  try {
    const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(cleanQ)}`;
    console.log(`[Search] Querying DDG HTML: ${searchUrl}`);
    const response = await fetch(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8"
      }
    });

    if (response.ok) {
      const html = await response.text();
      const $ = cheerio.load(html);

      $(".result").each((index, elem) => {
        if (results.length >= 5) return;
        const titleElem = $(elem).find(".result__title a");
        const title = titleElem.text().trim();
        let url = titleElem.attr("href") || "";
        const snippet = $(elem).find(".result__snippet").text().trim();

        if (url && url.includes("uddg=")) {
          try {
            const rawUrl = url.split("uddg=")[1];
            if (rawUrl) {
              url = decodeURIComponent(rawUrl.split("&")[0]);
            }
          } catch (e) {}
        }

        if (title && url && snippet) {
          results.push({ title, url, snippet });
        }
      });
    }
  } catch (err) {
    console.error(`[Search] DDG HTML fetch error:`, err);
  }

  if (results.length === 0) {
    try {
      console.log(`[Search] Falling back to DDG Lite for query: ${cleanQ}`);
      const response = await fetch("https://lite.duckduckgo.com/lite/", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36"
        },
        body: `q=${encodeURIComponent(cleanQ)}`
      });

      if (response.ok) {
        const html = await response.text();
        const $ = cheerio.load(html);
        
        $("td.result-snippet").each((index, elem) => {
          if (results.length >= 5) return;
          const row = $(elem).closest("tr");
          const prevRow = row.prev("tr");
          const linkElem = prevRow.find("a.result-link");
          const title = linkElem.text().trim();
          let url = linkElem.attr("href") || "";
          const snippet = $(elem).text().trim();

          if (title && url && snippet) {
            results.push({ title, url, snippet });
          }
        });
      }
    } catch (fallbackErr) {
      console.error("[Search] DDG Lite fetch error:", fallbackErr);
    }
  }

  if (results.length === 0) {
    try {
      console.log(`[Search] Falling back to Yahoo Search for query: ${cleanQ}`);
      const searchUrl = `https://search.yahoo.com/search?p=${encodeURIComponent(cleanQ)}`;
      const response = await fetch(searchUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36"
        }
      });

      if (response.ok) {
        const html = await response.text();
        const $ = cheerio.load(html);

        $("div.algo").each((index, elem) => {
          if (results.length >= 5) return;
          const titleLink = $(elem).find("h3.title a");
          const title = titleLink.text().trim();
          const url = titleLink.attr("href") || "";
          const snippet = $(elem).find(".compText").text().trim();

          if (title && url && snippet) {
            results.push({ title, url, snippet });
          }
        });
      }
    } catch (yahooErr) {
      console.error("[Search] Yahoo search fallback error:", yahooErr);
    }
  }

  console.log(`[Search] Retrieved ${results.length} organic search results for query: "${cleanQ}"`);
  return results;
}

export async function summarizeContent(text: string, source: string) {
  if (!text || text.length < 300) return text;

  // Extractive Text Summarization Algorithm (0 AI tokens spent)
  const sentences = text
    .replace(/\r\n/g, "\n")
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 20 && s.length < 300);

  if (sentences.length <= 4) {
    return text.substring(0, 2000);
  }

  // Score sentences based on position bias (lead paragraph weight) and word frequency
  const wordFreq: Record<string, number> = {};
  sentences.forEach(s => {
    const words = s.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/);
    words.forEach(w => {
      if (w.length > 3) wordFreq[w] = (wordFreq[w] || 0) + 1;
    });
  });

  const scoredSentences = sentences.map((sentence, idx) => {
    const words = sentence.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/);
    let score = 0;
    words.forEach(w => {
      if (wordFreq[w]) score += wordFreq[w];
    });

    if (idx < 3) score *= 1.5;

    return { sentence, score, idx };
  });

  scoredSentences.sort((a, b) => b.score - a.score);
  const topSentences = scoredSentences.slice(0, 4).sort((a, b) => a.idx - b.idx);

  const summaryText = topSentences.map(s => `• ${s.sentence}`).join("\n");
  return `Key Takeaways from ${source}:\n${summaryText}`;
}

export async function generateOpeningMessage(context?: string, persona?: string) {
  let userName = "";
  
  if (context) {
    const nameMatch = context.match(/User Name:\s*([^\n]+)/i);
    if (nameMatch) userName = nameMatch[1].trim();
  }

  const nameStr = userName ? `, ${userName}` : "";

  const openingGreetings = [
    `Welcome back${nameStr}. I am grounded and ready. What key reflection or goal shall we focus on today?`,
    `Greetings${nameStr}. The Foundation Vault is active and aligned. Where would you like to direct your focus right now?`,
    `Welcome back${nameStr}. Let's bring clarity to what matters most today. What is on your mind?`,
    `Good to connect with you${nameStr}. All systems and context matrix are synchronized. What shall we explore?`
  ];

  let seed = 0;
  const str = (userName + new Date().toISOString().slice(0, 10));
  for (let i = 0; i < str.length; i++) {
    seed = (seed << 5) - seed + str.charCodeAt(i);
    seed |= 0;
  }

  const choice = Math.abs(seed) % openingGreetings.length;
  return openingGreetings[choice];
}

export async function generateMentorResponse(params: {
  prompt: string;
  attachments?: any[];
  context?: string;
  searchWeb?: boolean;
  persona?: string;
}) {
  const { prompt, attachments, context, searchWeb, persona } = params;
  let searchUsed = null;
  let finalPrompt = prompt || "";

  const userWantsSearch = searchWeb === true || shouldTriggerSearchAuto(finalPrompt);
  if (userWantsSearch) {
    console.log(`[Search] Triggering search query refinement. Explicit request: ${searchWeb === true}`);
    const searchQuery = await refineSearchQuery(finalPrompt);
    console.log(`[Search] Query refined: "${searchQuery}"`);
    const searchResults = await searchWebWithCheerio(searchQuery);
    
    if (searchResults && searchResults.length > 0) {
      searchUsed = {
        query: searchQuery,
        results: searchResults
      };
      
      finalPrompt = `${finalPrompt}\n\n[FACTUAL_WEB_SEARCH_CONTEXT]:\nThe user requested a web search or their prompt was factual. DuckDuckGo Search parsed with Cheerio returned:
${searchResults.map((r: any, idx: number) => `Source #${idx + 1}:
Title: ${r.title}
URL: ${r.url}
Snippet: ${r.snippet}`).join("\n\n")}

Use this fresh web information directly in your answer. Integrate these details as Pathfinder. Include citation links inline using standard markdown e.g. [Title](URL) if citing specific facts. Avoid phrases like "based on my search results," keep your voice warm and natural.`;
    }
  }

  const contents = [{
    role: "user",
    parts: [
      { text: finalPrompt },
      ...(attachments || []).map((att: any) => ({
        inlineData: {
          mimeType: att.mimeType,
          data: att.data
        }
      }))
    ]
  }];

  const systemInstruction = buildSystemPrompt(context, persona);

  const response = await generateContentWithFallback({
    model: "gemini-3.7-flash",
    contents,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: {
            type: Type.STRING,
            description: "The primary conversational advice or guidance text. Follow the systemInstruction for dialogue requirements and dynamic Response Architecture. Keep response rich, empathetic, and beautifully formatted with Markdown."
          },
          weights: {
            type: Type.OBJECT,
            properties: {
              professional: { type: Type.NUMBER, description: "Weight (0.0 to 1.0) of Strategic, Career, or Finance context." },
              personal: { type: Type.NUMBER, description: "Weight (0.0 to 1.0) of Psychological, internal reflection, anxiety, or emotional processing." },
              social: { type: Type.NUMBER, description: "Weight (0.0 to 1.0) of Partner, family, friendships, or interpersonal matrix." },
              legal: { type: Type.NUMBER, description: "Weight (0.0 to 1.0) of Rules, formal legal structures, contracts, regulatory/LLC licenses, legal barriers, or systematic restrictions." },
              physical: { type: Type.NUMBER, description: "Weight (0.0 to 1.0) of Wellness, health, environmental physics, or daily physical habits." }
            },
            required: ["professional", "personal", "social", "legal", "physical"],
            description: "The implied weights of mentor facets in answering this prompt. Total must sum to ~1.0."
          },
          explanation: {
            type: Type.STRING,
            description: "A single, highly specific sentence explaining the weighted synthesis choosing these active facets."
          },
          groundingBooks: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Select 1 to 3 real-world books/resources that directly ground the most active facets in this response."
          }
        },
        required: ["text", "weights", "explanation", "groundingBooks"]
      },
      systemInstruction,
    },
  });

  let parsedResponse = {
    text: "The path is momentarily obscured.",
    weights: { professional: 0.2, personal: 0.2, social: 0.2, legal: 0.2, physical: 0.2 },
    explanation: "Maintained a balanced alignment of all life facets.",
    groundingBooks: [] as string[]
  };

  try {
    parsedResponse = JSON.parse(response.text || "{}");
  } catch (parseErr) {
    console.error("Failed to parse dynamic mentor response JSON:", parseErr);
    parsedResponse = {
      text: response.text || "The path is obscured. Write the request again.",
      weights: { professional: 0.2, personal: 0.2, social: 0.2, legal: 0.2, physical: 0.2 },
      explanation: "Dynamic synthesis baseline active.",
      groundingBooks: []
    };
  }

  return {
    text: parsedResponse.text, 
    weights: parsedResponse.weights, 
    explanation: parsedResponse.explanation, 
    groundingBooks: parsedResponse.groundingBooks, 
    searchUsed 
  };
}

export async function generateImageFromPrompt(prompt: string) {
  const gemini = getGeminiClient();
  if (!gemini) {
    throw new Error("Gemini API key not configured on server");
  }

  const response = await gemini.models.generateContent({
    model: "imagen-3.0-generate-002",
    contents: {
      parts: [{ text: prompt }],
    },
    config: {},
  });

  let base64ImageBytes = "";
  if (response.candidates && response.candidates[0].content.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        base64ImageBytes = part.inlineData.data;
        break;
      }
    }
  }

  if (!base64ImageBytes) {
    throw new Error("No image generated by the model");
  }

  return base64ImageBytes;
}

export async function generateSocraticMirror(context: string): Promise<string> {
  const systemInstruction = `You are Pathfinder, the wise, authoritative yet warm and deeply trusted personal mentor. 
You are drafting an elegant, deeply personal, and highly Socratic "Growth Letter" or "Contemplative Mirror" to the user based on their current life context, memory vault history, emotional states, and active goals.

OBJECTIVE:
Analyze the user's path across their psychological blocks, active loops, relationships, and progress. Write a profound, highly specific, and beautifully structured reflective letter that reads like a wise companion (drawing from Seneca, Viktor Frankl, Jiddu Krishnamurti, or Marcus Aurelius) contemplating their growth.

CRITICAL DIRECTIVES:
1. DO NOT speak in generic SaaS platitudes or give formulaic bullet-pointed advice.
2. Structure it as an actual letter. Use elegant, high-contrast, Socratic prose.
3. Be direct but deeply compassionate. Hold a mirror to their active loops, potential anxieties, and cognitive traps (such as overthinking, forced white-knuckle control, or drift).
4. Integrate details of their stated goals, and refer to specific entities in their landscape if relevant.
5. End with 1 or 2 piercing Socratic questions designed to ignite deep System 2 reflection, not rapid answering.
6. Use elegant markdown formatting. Keep the total length around 250-350 words so it is digestible but profound.`;

  const contents = [{
    role: "user",
    parts: [{ text: `Generate my Socratic Mirror of Growth based on this context:\n\n${context || "The user has not logged any history yet."}` }]
  }];

  const response = await generateContentWithFallback({
    model: "gemini-3.7-flash",
    contents,
    config: {
      systemInstruction,
    }
  });

  return response.text || "Your path is clear. Continue to write, reflect, and walk forward in stillness.";
}

