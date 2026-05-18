import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import * as cheerio from "cheerio";
import mammoth from "mammoth";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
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
        }
      }
    });
  }
  return ai;
}

async function summarizeContent(text: string, source: string) {
  const gemini = getGeminiClient();
  if (!gemini || text.length < 300) return text;

  const prompt = `You are a sophisticated knowledge assistant. Extract the most important insights, core messages, and relevant context from the following content from ${source}. 
  
  Format the output clearly and concisely. If it's a long article or document, provide a high-level summary followed by key takeaways in bullet points.
  
  Content:
  ${text.substring(0, 20000)}`;

  try {
    const response = await gemini.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt,
    });
    return response.text || text.substring(0, 5000);
  } catch (error: any) {
    console.error("Summarization error:", error);
    let status = error.status;
    if (!status && error.message) {
      try {
        const parsed = JSON.parse(error.message);
        if (parsed.error && parsed.error.code) status = parsed.error.code;
      } catch (e) {
        if (error.message.includes("429")) status = 429;
      }
    }
    if (status === 429) {
      return text.substring(0, 3000) + "... (Summarization failed: Daily AI quota reached. Please try again tomorrow.)";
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

      const response = await gemini.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Opening API Error:", error);
      let status = error.status;
      if (!status && error.message) {
        try {
          const parsed = JSON.parse(error.message);
          if (parsed.error && parsed.error.code) status = parsed.error.code;
        } catch (e) {
          if (error.message.includes("429")) status = 429;
        }
      }
      res.status(status || 500).json({ error: error.message || "Failed to generate opening" });
    }
  });

  app.post("/api/mentor", async (req, res) => {
    const { prompt, attachments, context } = req.body;
    const gemini = getGeminiClient();
    if (!gemini) {
      return res.status(500).json({ error: "Gemini API key not configured on server" });
    }

    try {
      const contents = [{
        role: "user",
        parts: [
          { text: prompt || "" },
          ...(attachments || []).map((att: any) => ({
            inlineData: {
              mimeType: att.mimeType,
              data: att.data
            }
          }))
        ]
      }];

      const response = await gemini.models.generateContent({
        model: "gemini-3.1-flash-lite",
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

          RESPONSE ARCHITECTURE:
          
          [CORE_INSIGHT]: A single, sharp, and poetic observation. This is a bell-strike that encapsulates the "vibe" of the current moment. Not a summary, but a truth.
          
          [GUIDANCE]: Your primary conversational voice. This is the living dialogue. 
          - Prioritize LISTENING and reflecting.
          - Avoid bullet points here unless strictly necessary for clarity.
          - Let the conversation breathe. 
          - End with an organic invitation to continue, or a prompt for deeper reflection only if the moment is right.

          [ANALYSIS]: Your internal "Strategic Compass." This should feel like the private notes of a world-class advisor. You are NO LONGER restricted to rigid headers. Instead, provide a few focused insights using Markdown.
          You MAY include things like:
          - ### Patterns in Play: Identify the psychological or situational rhythms appearing now.
          - ### Narrative Alignment: How this moment fits into their larger "Mythology" or life story.
          - ### The Long Game: Strategic considerations for the next 6-12 months.
          - ### Immediate Calibrations: 1-2 small, high-impact actions to regain balance.
          - ### A Question for the Quiet: A heavy question for them to sit with after the chat.

          USER CONTEXT & MEMORY BANK:
          ${context || "The user is a blank canvas. Listen closely to color it."}

          Always prioritize the human connection over the "AI structure." Be the voice they need right now.`,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Mentor API Error Details:", error);
      
      let status = error.status;
      if (!status && error.message) {
        try {
          const parsed = JSON.parse(error.message);
          if (parsed.error && parsed.error.code) status = parsed.error.code;
        } catch (e) {
          if (error.message.includes("429")) status = 429;
        }
      }
      
      const statusCode = status || 500;
      const errorMessage = error.message || "Failed to get advice from mentor";
      
      if (statusCode === 429) {
        return res.status(429).json({ 
          error: "You've reached Pathfinder's daily limits. Please try again soon." 
        });
      }
      
      res.status(statusCode).json({ 
        error: errorMessage,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined 
      });
    }
  });

  app.post("/api/extract-document", upload.single("file"), async (req, res) => {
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

      res.json({ content: rawText.trim() });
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
      
      let status = error.status;
      if (!status && error.message) {
        try {
          const parsed = JSON.parse(error.message);
          if (parsed.error && parsed.error.code) status = parsed.error.code;
        } catch (e) {
          if (error.message.includes("429")) status = 429;
        }
      }
      const statusCode = status || 500;
      let message = "Failed to generate image";

      if (statusCode === 429 || statusCode === 403) {
        console.warn("Quota exceeded or access denied for Gemini image generation. Falling back to placeholder.");
        const seed = prompt.replace(/[^a-zA-Z0-9]/g, "").substring(0, 10);
        return res.json({ imageUrl: `https://picsum.photos/seed/${seed}/800/600` });
      } else if (statusCode === 404) {
        message = "Image generation model not found or not supported.";
      } else if (error.message) {
        message = error.message;
      }
      
      res.status(statusCode).json({ error: message });
    }
  });

  app.post("/api/news", async (req, res) => {
    const { context } = req.body;
    const gemini = getGeminiClient();
    if (!gemini) {
      return res.status(500).json({ error: "Gemini API key not configured on server" });
    }

    try {
      const prompt = `Based on the following user context, find 3-5 of the latest news headlines that would be highly relevant to their current goals, constraints, or interests. 
      
      User Context:
      ${context}
      
      Focus on topics like personal development, technology, travel, or anything specifically mentioned in their history.

      IMPORTANT: Return your response as a valid JSON object with a single key "news" containing an array of objects. Each object must have:
      - "title": The news headline
      - "summary": A 2-3 sentence AI summary of why this is relevant to the user's focus
      - "url": The direct web link to the article from the search results.
      
      Do NOT return any other text or markdown formatting outside the JSON object. Just the JSON.`;

      const response = await gemini.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        },
      });

      const jsonStr = response.text || "{\"news\": []}";
      const parsed = JSON.parse(jsonStr);
      
      // Secondary fallback for URLs if model didn't provide specific search-derived links
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (groundingChunks && Array.isArray(parsed.news)) {
        parsed.news = parsed.news.map((item: any, index: number) => {
          // Only override if the model provided a placeholder or invalid URL
          if (!item.url || item.url === "#" || item.url === "placeholder") {
            item.url = groundingChunks[index]?.web?.uri || groundingChunks[0]?.web?.uri || "#";
          }
          return item;
        });
      }

      res.json(parsed);
    } catch (error: any) {
      console.error("News API Error Details:", error);
      
      // Attempt to extract status from ApiError or error object
      let status = error.status;
      if (!status && error.message) {
        try {
          const parsed = JSON.parse(error.message);
          if (parsed.error && parsed.error.code) {
            status = parsed.error.code;
          }
        } catch (e) {
          // Message not JSON
        }
      }
      
      const statusCode = status || 500;
      if (statusCode === 429) {
        return res.status(429).json({ 
          error: "Pathfinder's real-time connection is currently saturated due to high demand. Please try again in a few moments." 
        });
      }
      
      if (statusCode === 404) {
        return res.status(404).json({
          error: "The intelligence module for global signals is currently being updated. Please try again shortly."
        });
      }
      
      res.status(statusCode).json({ error: "Failed to fetch aligned news. Please try again." });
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
