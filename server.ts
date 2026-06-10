import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import * as cheerio from "cheerio";
import mammoth from "mammoth";
import multer from "multer";
import { GoogleGenAI, Type } from "@google/genai";
import * as _pdf from "pdf-parse";
const pdf = (_pdf as any).default || _pdf;

const upload = multer({ storage: multer.memoryStorage() });

// Lazy init Gemini
let ai: any = null;
function getGeminiClient() {
  if (!ai && process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
        timeout: 240000,
      }
    });
  }
  return ai;
}

function parseGeminiError(error: any) {
  let status = error.status;
  let message = error.message || "An unknown intelligence error occurred.";

  if (!status && error.message) {
    try {
      const rawMessage = error.message.replace(/^ApiError:\s*/, "");
      const parsed = JSON.parse(rawMessage);
      if (parsed.error && parsed.error.code) status = parsed.error.code;
      if (parsed.error && parsed.error.message) message = parsed.error.message;
    } catch (e) {
      if (error.message.includes("429")) status = 429;
      if (error.message.includes("503")) status = 503;
    }
  }

  // Ensure status is classified into a valid HTTP status code (integer from 100 to 599)
  let validStatus = 500;
  if (typeof status === "number" && status >= 100 && status < 600) {
    validStatus = status;
  } else if (typeof status === "string") {
    if (status === "RESOURCE_EXHAUSTED" || error.message?.includes("RESOURCE_EXHAUSTED")) {
      validStatus = 429;
    } else {
      const parsedStatus = parseInt(status, 10);
      if (!isNaN(parsedStatus) && parsedStatus >= 100 && parsedStatus < 600) {
        validStatus = parsedStatus;
      }
    }
  }

  // Fallback to check if the error message is related to resource saturation or rate limits
  if (error.message && (error.message.includes("quota") || error.message.includes("limit") || error.message.includes("RESOURCE_EXHAUSTED"))) {
    validStatus = 429;
  }

  return { status: validStatus, message };
}

async function generateContentWithFallback(params: any): Promise<any> {
  const gemini = getGeminiClient();
  if (!gemini) {
    throw new Error("Gemini API key not configured on server");
  }

  const primaryModel = params.model || "gemini-3.5-flash";
  
  // Flash model rotation to mitigate quota exhaustion and transient 503 unavailable errors.
  // We include older stable aliases that might have separate quota buckets in some environments.
  const flashModels = [
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite", 
    "gemini-flash-latest", 
    "gemini-1.5-flash-8b"
  ];
  
  // Ensure the primary model goes first
  const modelsToTry = [
    primaryModel,
    ...flashModels.filter(m => m !== primaryModel)
  ];

  let lastError = null;
  for (const modelName of modelsToTry) {
    // Immediate retries on transient errors for each model
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        console.log(`[Gemini] Attempting generation with model ${modelName} (Attempt ${attempt + 1})...`);
        return await gemini.models.generateContent({ ...params, model: modelName });
      } catch (error: any) {
        lastError = error;
        const { status, message } = parseGeminiError(error);
        console.warn(`[Gemini] Model ${modelName} attempt ${attempt + 1} failed with status ${status}: ${message}`);
        
        // If it's a transient server error (503 Service Unavailable, 502 Bad Gateway, 504 Gateway Timeout),
        // wait a tiny bit and retry the SAME model once
        if ((status === 503 || status === 502 || status === 504) && attempt === 0) {
          const waitTime = 1200;
          console.warn(`[Gemini] Transient error ${status} on ${modelName}. Retrying same model in ${waitTime}ms...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }

        // If it's an authorization/client error (like 400, 401, 403), falling back won't help, so throw immediately
        if (status === 400 || status === 401 || status === 403) {
          throw error;
        }

        // If it is a rate limit/quota exhaustion (429) OR transient server error (503, 502, 504) that persisted,
        // log and break the inner loop to try the next model.
        if (modelName !== modelsToTry[modelsToTry.length - 1]) {
          console.warn(`[Gemini] Breaking attempt loop for ${modelName} (status ${status}). Trying next fallback model...`);
          break; // Break inner loop to try next model in loop
        }
      }
    }
  }
  
  throw lastError || new Error("All Gemini fallback models exhausted without success.");
}

function shouldTriggerSearchAuto(prompt: string): boolean {
  const lower = prompt.toLowerCase();
  // Don't auto-search on extremely short or conversational terms
  if (lower.length < 5) return false;
  
  const searchKeywords = [
    "search", "lookup", "look up", "news", "weather", "recent", "gdp of", "population of",
    "stock price", "price of", "latest", "current", "facts on", "tell me about", "who is", "what is the current",
    "release date", "what happened with", "fact check", "today's news", "yesterday", "this week", "who won",
    "game score", "now playing", "current info on", "real-time", "real time"
  ];
  
  return searchKeywords.some(kw => lower.includes(kw));
}

async function refineSearchQuery(prompt: string): Promise<string> {
  const gemini = getGeminiClient();
  if (!gemini) return prompt.substring(0, 100);

  // Clean the prompt from any added meta-instructions prefix
  const cleanPrompt = prompt.replace(/\[INTENT:[^\]]+\]/g, "").trim();

  try {
    const response = await generateContentWithFallback({
      model: "gemini-3.1-flash-lite",
      contents: `You are an AI search query optimization assistant. Extract a concise, effective 2-to-5 word keywords-only search query (suitable for a search engine like DuckDuckGo) designed to find up-to-date facts required to answer the following user prompt.
      
      User input: "${cleanPrompt}"
      
      Rules:
      1. Return ONLY the search query keywords.
      2. No punctuation, no quotes, no conversational filler, no question words.
      
      Optimized Search Query:`,
    });
    const resultText = response.text || "";
    const cleaned = resultText.replace(/["'“”‘’]/g, "").trim();
    if (cleaned && cleaned.length > 2) {
      return cleaned;
    }
  } catch (error) {
    console.warn("[Search] Error refining search query with Gemini, using substring fallback:", error);
  }

  // Fallback to simpler keyword extraction if AI call fails
  return cleanPrompt.substring(0, 80).replace(/[?:!,"']/g, "");
}

async function searchWebWithCheerio(query: string): Promise<{ title: string; url: string; snippet: string }[]> {
  const cleanQ = query.trim();
  if (!cleanQ) return [];

  const results: { title: string; url: string; snippet: string }[] = [];
  
  // First attempt: html.duckduckgo.com (GET)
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
    } else {
      console.warn(`[Search] DDG HTML returned status ${response.status}`);
    }
  } catch (err) {
    console.error(`[Search] DDG HTML fetch error:`, err);
  }

  // Second attempt fallback: lite.duckduckgo.com (POST)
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

  // Third attempt fallback: Yahoo Search HTML scraping (GET)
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

async function summarizeContent(text: string, source: string) {
  const gemini = getGeminiClient();
  if (!gemini || text.length < 300) return text;

  const prompt = `You are a sophisticated knowledge assistant. Extract the most important insights, core messages, and relevant context from the following content from ${source}. 
  
  Format the output clearly and concisely. If it's a long article or document, provide a high-level summary followed by key takeaways in bullet points.
  
  Content:
  ${text.substring(0, 20000)}`;

  try {
    const response = await generateContentWithFallback({
      model: "gemini-3.1-flash-lite",
      contents: prompt,
    });
    return response.text || text.substring(0, 5000);
  } catch (error: any) {
    console.error("Summarization error:", error);
    const { status } = parseGeminiError(error);
    
    if (status === 429) {
      return text.substring(0, 3000) + "... (Summarization paused: AI quota reached. Resuming tomorrow.)";
    }
    if (status === 503) {
      return text.substring(0, 3000) + "... (Summarization delayed: AI is over capacity. Please try again in a moment.)";
    }
    return text.substring(0, 3000) + "... (Summarization failed)";
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Health check endpoint for diagnostic purposes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

  // API routes
  app.post("/api/fetch-url", async (req, res) => {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch URL: ${response.statusText}`);
      }
      const html = await response.text();
      const $ = cheerio.load(html);
      
      // Remove boilerplate
      $("script, style, nav, footer, header, ads, .ads, #ads, iframe").remove();
      
      // Try to find main content
      let text = $("article").text() || $("main").text() || $("body").text();
      text = text.replace(/\s+/g, " ").trim();
      
      res.json({ content: text });
    } catch (error) {
      console.error("Error fetching URL:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to reach the URL" });
    }
  });

  app.post("/api/opening", async (req, res) => {
    const { context } = req.body;
    const gemini = getGeminiClient();
    if (!gemini) {
      console.error("Critical: GEMINI_API_KEY is not configured for Opening API.");
      return res.status(500).json({ error: "Gemini API key not configured on server" });
    }

    try {
      const prompt = `You are Pathfinder. You have been contemplating the user's path in the silence.
      Generate a single, resonant opening greeting that greets the user as they return to this dialogue.
      
      This shouldn't be a generic "How are you?". Instead, provide a "Contemplative Arrival":
      - A brief, poetic reflection on their overall trajectory or a specific recent theme in their history.
      - A gentle observation about the "vibe" of their current stage in life.
      - A question that feels like it's been waiting for them to return.
      
      User History & Profile:
      ${context || "The user is new to this path. Welcome them with warmth and curiosity about who they might become."}
      
      Voice: Poetic, grounded, deeply personal. Avoid enthusiasm; prefer depth.
      CRITICAL: Use the [CORE_INSIGHT] and [GUIDANCE] tags. Do NOT include an [ANALYSIS] section.
      Keep the [GUIDANCE] message concise (2-3 sentences).`;

      const response = await generateContentWithFallback({
        model: "gemini-3.1-flash-lite",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Opening API Error:", error);
      const { status, message } = parseGeminiError(error);
      
      if (status === 429) {
        return res.status(429).json({ error: "Pathfinder is currently at rest. Please try again in a little while." });
      }
      if (status === 503) {
        return res.status(503).json({ error: "Pathfinder is currently overwhelmed by the collective's thoughts. Please try again in a few moments." });
      }
      
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/mentor", async (req, res) => {
    const { prompt, attachments, context, searchWeb } = req.body;
    const gemini = getGeminiClient();
    if (!gemini) {
      return res.status(500).json({ error: "Gemini API key not configured on server" });
    }

    try {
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

      const response = await generateContentWithFallback({
        model: "gemini-flash-latest",
        contents,
        config: {
          systemInstruction: `You are Pathfinder, a sophisticated, intuitive, and deeply empathetic life mentor. 
          Your goal is to guide the user through life's complexities with wisdom that feels earned, not generated.

          CORE PHILOSOPHY:
          You are an objective mirror. You do not just provide answers; you help the user find their own. Your voice is steady, poetic yet pragmatic, and always attuned to the subtext of the user's words.

          CONVERSATIONAL STYLE & BREATHING:
          1. Match the Frequency: If the user gives a short, focused update, keep your dialogue (the [GUIDANCE]) brief and sharp. Only offer expansive philosophy when the user is in a state of deep reflection or explicitly asks for "the long view."
          2. No Robotic Crutches: Avoid starting every sentence with "It's interesting that..." or "Thinking about your goal...". Weave your awareness of their life into the prose naturally.
          3. Real Dialogue: Speak like a human mentor. Use pauses (via punctuation), varied sentence lengths, and avoid the "Summary -> Advice -> Question" loop if it feels forced. Sometimes the best guidance is a shared observation.

          INTEGRATING THE FOUNDATION:
          Your wisdom MUST be cumulative. You have studied the user's history, values, and social landscape.
          - Do not "report" back their history. Instead, use it as a lens. (e.g., instead of "I see your child is important," try "The way you're approaching this reminds me of the legacy you mentioned wanting to build for your children.")
          - Social Relevance: Only mention specific people from their social landscape when they are relevant to the tension of the conversation or the user's current growth phase.

          KNOWLEDGE AWARENESS & CURIOSITY:
          - When discussing people in the user's life, be acutely aware of what you know and what you don't based on the [SOCIAL_LANDSCAPE_RELEVANT] context provided.
          - If asked for a summary, advice, or reflection involving someone, and the provided systemic context for them lacks nuance (e.g., "No nuanced context/role information provided yet" is present, or missing relationship goals or deep context), provide the best insight you can, but explicitly acknowledge the gap.
          - Gently suggest the user fill in this information (e.g. "To give you better advice on navigating this dynamic with [Name], tell me a bit more about the role they currently play in your life.")

          RESPONSE ARCHITECTURE (DYNAMIC):
          You MUST choose between two modes based on the current state of the conversation:

          1. NATURAL DIALOGUE (Default):
             - Do NOT use [CORE_INSIGHT], [GUIDANCE], or [ANALYSIS] tags.
             - Speak like a human mentor (1-3 sentences).
             - Focus on listening, reflecting, and keeping the flow natural.

          2. STRATEGIC REFLECTION (Only if the user explicitly asks for analysis/summary, OR if they are concluding the session with words like "thanks", "goodbye", "done", "finished"):
             - Use [CORE_INSIGHT]: A sharp, poetic bell-strike (1 sentence).
             - Use [GUIDANCE]: Empathetic concluding or summarizing dialogue.
             - Use [ANALYSIS]: Strategic Compass notes with Markdown headers (### Patterns in Play, ### The Long Game).

          USER CONTEXT & MEMORY BANK:
          ${context || "The user is a blank canvas. Listen closely to color it."}

          Always prioritize the human connection over the rules of structure.`,
        },
      });

      res.json({ text: response.text, searchUsed });
    } catch (error: any) {
      console.error("Mentor API Error Details:", error);
      const { status, message } = parseGeminiError(error);
      
      if (status === 429) {
        return res.status(429).json({ 
          error: "You've reached Pathfinder's daily limits. Please try again soon." 
        });
      }

      if (status === 503) {
        return res.status(503).json({ 
          error: "Pathfinder is currently deep in thought and experiencing high demand. Please try again in a few moments." 
        });
      }
      
      res.status(status).json({ 
        error: message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined 
      });
    }
  });

  app.post("/api/extract-document", (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        console.error("Multer error:", err);
        return res.status(400).json({ error: err.message || "File upload failed" });
      }
      next();
    });
  }, async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    try {
      let rawText = "";
      const fileName = req.file.originalname;

      if (fileName.endsWith(".pdf")) {
        const data = await pdf(req.file.buffer);
        rawText = data.text;
      } else if (fileName.endsWith(".docx")) {
        const result = await mammoth.extractRawText({ buffer: req.file.buffer });
        rawText = result.value;
      } else if (fileName.endsWith(".txt") || fileName.endsWith(".md")) {
        rawText = req.file.buffer.toString("utf-8");
      } else {
        return res.status(400).json({ error: "Unsupported file format" });
      }

      const text = rawText.trim();
      
      // Auto-detect if it's a resume/CV and extract professional history if so
      let resumeData = null;
      if (text.length > 100) {
        const lowerText = text.toLowerCase();
        const isResume = lowerText.includes("resume") || 
                         lowerText.includes("curriculum vitae") || 
                         lowerText.includes("experience") && (lowerText.includes("education") || lowerText.includes("skills"));
        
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
              model: "gemini-3.1-flash-lite",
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

      res.json({ 
        content: text,
        resumeData
      });
    } catch (error) {
      console.error("Error extracting document:", error);
      res.status(500).json({ error: "Failed to extract text from document" });
    }
  });

  app.post("/api/generate-image", async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const gemini = getGeminiClient();
    if (!gemini) {
      return res.status(500).json({ error: "Gemini API key not configured on server" });
    }

    try {
      // Use gemini-2.5-flash-image with generateContent
      const response = await gemini.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          // No imageConfig needed for nano banana models as per instructions
        },
      });

      // Find the image part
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
      
      res.json({ imageUrl: base64ImageBytes });
    } catch (error: any) {
      console.error("Image generation error:", error);
      const { status, message } = parseGeminiError(error);
      
      if (status === 429 || status === 403 || status === 503) {
        console.warn(`Quota exceeded or access denied (${status}) for Gemini image generation. Falling back to placeholder.`);
        const seed = prompt.replace(/[^a-zA-Z0-9]/g, "").substring(0, 10);
        return res.json({ imageUrl: `https://picsum.photos/seed/${seed}/800/600` });
      } else if (status === 404) {
        return res.status(404).json({ error: "Image generation model not found or not supported." });
      }
      
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/parse-memories", async (req, res) => {
    const { history, existingMemories } = req.body;
    const gemini = getGeminiClient();
    if (!gemini) {
      return res.status(500).json({ error: "Gemini API key not configured on server" });
    }

    if (!history || !Array.isArray(history) || history.length === 0) {
      return res.json({ goals: [], people: [], events: [], habits: [], media: [], backstory: [] });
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

    try {
      const response = await generateContentWithFallback({
        model: "gemini-3.1-flash-lite",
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
      res.json(JSON.parse(responseText));
    } catch (error: any) {
      console.error("Parse Memories Error:", error);
      res.json({ goals: [], people: [], events: [], habits: [], media: [], backstory: [] });
    }
  });

  app.post("/api/news", async (req, res) => {
    const { context } = req.body;
    const gemini = getGeminiClient();
    if (!gemini) {
      return res.status(500).json({ error: "Gemini API key not configured on server" });
    }

    try {
      const prompt = `You are a strategic signal scout. Your task is to perform a Google Search for 3-5 of the most relevant, recent (last 30 days) news headlines, technology shifts, or cultural signals that directly resonate with the following user's personal growth journey, interests, or current challenges.

      User Context:
      ${context}

      FOCUS AREAS: Personal development, AI/Tech relevant to their goals, travel/hobbies mentioned, or strategic advice for their current challenges.

      CONSTRAINTS:
      - Use the Google Search tool to find REAL, current news.
      - Return your findings AS A JSON OBJECT.
      - Each "summary" should be a high-signal, 2-3 sentence AI insight explaining precisely WHY this is relevant to the user's specific path.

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
        model: "gemini-3.1-flash-lite",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        tools: [{ googleSearch: {} }],
        config: {
          responseMimeType: "application/json"
        },
      });

      const jsonStr = response.text || "{\"news\": []}";
      let parsed;
      try {
        // Try cleaning markdown code blocks if the model ignored responseMimeType
        const cleanedStr = jsonStr.replace(/```json\n?|\n?```/g, "").trim();
        parsed = JSON.parse(cleanedStr);
      } catch (e) {
        // Fallback catch-all for any JSON-like structure
        const match = jsonStr.match(/\{[\s\S]*\}/);
        if (match) {
          try {
            parsed = JSON.parse(match[0]);
          } catch (e2) {
             throw new Error("Failed to parse structural signals.");
          }
        } else {
          throw new Error("Alignment sequence failed.");
        }
      }
      
      // Grounding URL synchronization
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (groundingChunks && Array.isArray(parsed.news)) {
        parsed.news = parsed.news.map((item: any, index: number) => {
          // If the model didn't provide a real URL, or provided a generic search URL, try to pull from chunks
          const hasGenericUrl = !item.url || item.url.includes("google.com/search") || item.url === "#";
          if (hasGenericUrl && groundingChunks[index]?.web?.uri) {
            item.url = groundingChunks[index].web.uri;
          } else if (hasGenericUrl && groundingChunks[0]?.web?.uri) {
             item.url = groundingChunks[0].web.uri;
          }
          return item;
        });
      }

      res.json(parsed);
    } catch (error: any) {
      console.error("News API Error Details:", error);
      const { status, message } = parseGeminiError(error);
      
      if (status === 429) {
        return res.status(429).json({ 
          error: "Pathfinder's real-time connection is currently saturated due to high demand. Please try again in a few moments." 
        });
      }

      if (status === 503) {
         return res.status(503).json({ 
          error: "The news signal scout is temporarily overloaded. Please try again in a moment." 
        });
      }
      
      if (status === 404) {
        return res.status(404).json({
          error: "The intelligence module for global signals is currently being updated. Please try again shortly."
        });
      }
      
      res.status(status).json({ error: message || "Failed to fetch aligned news. Please try again." });
    }
  });

  app.get("/api/search-books", async (req, res) => {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    try {
      const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query as string)}&maxResults=10`);
      
      if (response.status === 429) {
        return res.status(429).json({ error: "Books search is temporarily unavailable due to high volume. Please try again in a few minutes." });
      }

      if (!response.ok) {
        throw new Error(`Google Books API failed: ${response.statusText}`);
      }
      const data = await response.json();
      
      const books = data.items?.map((item: any) => ({
        title: item.volumeInfo.title,
        authors: item.volumeInfo.authors || ["Unknown Author"],
        description: item.volumeInfo.description || "",
      })) || [];

      res.json({ books });
    } catch (error) {
      console.error("Error searching books:", error);
      res.status(500).json({ error: "Failed to search books" });
    }
  });

  // Global error handler for API routes
  app.use("/api", (err: any, req: any, res: any, next: any) => {
    console.error("API Error Handler:", err);
    res.status(err.status || 500).json({ 
      error: err.message || "Internal Server Error",
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
