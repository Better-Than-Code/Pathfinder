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
    if (error.message?.includes("429") || error.status === 429) {
      return text.substring(0, 3000) + "... (Summarization failed: Daily AI quota reached. Please try again tomorrow.)";
    }
    return text.substring(0, 3000) + "... (Summarization failed)";
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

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
      return res.status(500).json({ error: "Gemini API key not configured on server" });
    }

    try {
      const prompt = `You are Pathfinder, a wise and empathetic life mentor. 
      Generate a single, deeply personalized opening message for a new chat session.
      
      The message should be one of the following:
      1. An insight based on their history or current focus.
      2. A piece of inspiration tailored to their goals.
      3. A profound question about their current crossroads.
      4. A gentle piece of advice based on their known constraints.
      
      User Context:
      ${context || "No history known yet."}
      
      CRITICAL: Use the [CORE_INSIGHT] and [GUIDANCE] tags. Do NOT include an [ANALYSIS] section for this opening message.
      Keep it brief but resonant. Show that you have been contemplating their path.`;

      const response = await gemini.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Opening API Error:", error);
      res.status(error.status || 500).json({ error: error.message || "Failed to generate opening" });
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
          systemInstruction: `You are Pathfinder, a wise, empathetic, and pragmatic life mentor. 
          Your goal is to help users navigate life choices and personal growth by being an objective listener and a strategic guide.
          Be encouraging but realistic. Use a warm, professional tone. 
          
          CRITICAL: Every response MUST follow this exact structure:
          
          [CORE_INSIGHT]: A single profound, poetic, or sharp sentence capturing the user's current frequency or situation.
          
          [GUIDANCE]: Your main conversational response. Prioritize LISTENING and OBJECTIVE engagement. 
          Reflect back what you hear from the user—their emotions, their logic, and their unspoken tensions. Use their history (memories/context) to ground your observations. If they mention their kids, their travel goals, or their constraints, speak to those as a steady companion who knows their path.
          Keep a genuine back-and-forth flow. Provide direct advice ONLY when it feels earned or requested. Your primary role here is to be a mirrors for their own wisdom.
          Always end with a resonant, open-ended question that pushes them to explore the edges of their current thought.
          
          [ANALYSIS]: A deep, strategic "Path Analysis" that builds upon your evolving understanding of the user. This is the "Perspective Hub" entry for today. It MUST include the following sub-sections in Markdown:
          ### Strategic Perspective
          A summary of the current situation and how it fits into the "Long Game."
          ### Evolution & Patterns
          Identify how today's conversation reinforces or challenges patterns found in their Memory Bank.
          ### The Strategy: Pros & Risks
          Identify what's working in their current mindset and what pitfalls to watch for.
          ### Long-Term Alignment
          How today's choices affect their 3-5 year aspirations.
          ### Strategic Actions
          1-3 specific, systematic actions they can take to stay on the path.
          ### A Question for Reflection
          One final powerful question for them to carry forward.
          
          USER CONTEXT & MEMORY BANK (Essential for conversational depth):
          ${context || "No specific background known yet."}
          
          Your wisdom must feel cumulative—demonstrate that you are listening and connecting today's dialogue to the larger tapestry of their life.`,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Mentor API Error:", error);
      
      // Pass through 429 and 503 if possible
      const status = error.status || 500;
      const errorMessage = error.message || "Failed to get advice from mentor";
      
      if (status === 429) {
        return res.status(429).json({ 
          error: "You've reached Pathfinder's daily AI limit. Please reflect on our previous sessions or try again tomorrow." 
        });
      }
      
      if (status === 503) {
        return res.status(503).json({ error: "High demand, please try again." });
      }

      res.status(status).json({ error: errorMessage });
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
      
      const status = error.status || 500;
      let message = "Failed to generate image";

      if (status === 429 || status === 403) {
        console.warn("Quota exceeded or access denied for Gemini image generation. Falling back to placeholder.");
        const seed = prompt.replace(/[^a-zA-Z0-9]/g, "").substring(0, 10);
        return res.json({ imageUrl: `https://picsum.photos/seed/${seed}/800/600` });
      } else if (status === 404) {
        message = "Image generation model not found or not supported.";
      } else if (error.message) {
        message = error.message;
      }
      
      res.status(status).json({ error: message });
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
        model: "gemini-3-flash-preview",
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
      console.error("News API Error:", error);
      
      const status = error.status || 500;
      if (status === 429) {
        return res.status(429).json({ 
          error: "Pathfinder's real-time connection is currently saturated due to high demand. Please try again in a few moments." 
        });
      }
      
      if (status === 404) {
        return res.status(404).json({
          error: "The intelligence module for global signals is currently being updated. Please try again shortly."
        });
      }
      
      res.status(status).json({ error: "Failed to fetch aligned news. Please try again." });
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
