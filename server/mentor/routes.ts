import { Router } from "express";
import multer from "multer";
import * as cheerio from "cheerio";
import { getGeminiClient, parseGeminiError } from "../geminiClient.js";
import { 
  generateOpeningMessage, 
  generateMentorResponse, 
  generateImageFromPrompt,
  generateSocraticMirror
} from "./thoughtEngine.js";
import { 
  parseMemoriesFromDialogue, 
  resolveFoundationGap, 
  extractDocumentContent, 
  fetchNewsSignals 
} from "./knowledgeExtractor.js";

const upload = multer({ storage: multer.memoryStorage() });
const mentorRouter = Router();

// Opening reflection greeting
mentorRouter.post("/opening", async (req, res) => {
  const { context, persona } = req.body;
  const gemini = getGeminiClient();
  if (!gemini) {
    return res.status(500).json({ error: "Gemini API key not configured on server" });
  }

  try {
    const text = await generateOpeningMessage(context, persona);
    res.json({ text });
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

// Socratic Mirror of Growth Letter
mentorRouter.post("/mirror", async (req, res) => {
  const { context } = req.body;
  const gemini = getGeminiClient();
  if (!gemini) {
    return res.status(500).json({ error: "Gemini API key not configured on server" });
  }

  try {
    const response = await generateSocraticMirror(context);
    res.json({ text: response });
  } catch (error: any) {
    console.error("Socratic Mirror API Error:", error);
    const { status, message } = parseGeminiError(error);
    res.status(status).json({ error: message });
  }
});

// Primary mentor dialogue
mentorRouter.post("/mentor", async (req, res) => {
  const { prompt, attachments, context, searchWeb, persona } = req.body;
  const gemini = getGeminiClient();
  if (!gemini) {
    return res.status(500).json({ error: "Gemini API key not configured on server" });
  }

  try {
    const responseData = await generateMentorResponse({
      prompt,
      attachments,
      context,
      searchWeb,
      persona
    });

    res.json(responseData);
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

// Document & Resume extraction
mentorRouter.post("/extract-document", (req, res, next) => {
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
    const fileName = req.file.originalname;
    const result = await extractDocumentContent(req.file.buffer, fileName);
    res.json(result);
  } catch (error) {
    console.error("Error extracting document:", error);
    res.status(500).json({ error: "Failed to extract text from document" });
  }
});

// AI Image generation
mentorRouter.post("/generate-image", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  const gemini = getGeminiClient();
  if (!gemini) {
    return res.status(500).json({ error: "Gemini API key not configured on server" });
  }

  try {
    const imageUrl = await generateImageFromPrompt(prompt);
    res.json({ imageUrl });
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

// Parse conversation for structured memory vault additions
mentorRouter.post("/parse-memories", async (req, res) => {
  const { history, existingMemories } = req.body;
  const gemini = getGeminiClient();
  if (!gemini) {
    return res.status(500).json({ error: "Gemini API key not configured on server" });
  }

  try {
    const result = await parseMemoriesFromDialogue(history, existingMemories);
    res.json(result);
  } catch (error: any) {
    console.error("Parse Memories Error:", error);
    res.json({ goals: [], people: [], events: [], habits: [], media: [], backstory: [] });
  }
});

// Resolve foundation gaps from user responses
mentorRouter.post("/resolve-foundation-gap", async (req, res) => {
  const { question, userAnswer } = req.body;
  const gemini = getGeminiClient();
  if (!gemini) {
    return res.status(500).json({ error: "Gemini API key not configured on server" });
  }

  if (!question || !userAnswer) {
    return res.status(400).json({ error: "question and userAnswer are required properties." });
  }

  try {
    const result = await resolveFoundationGap(question, userAnswer);
    res.json(result);
  } catch (error: any) {
    console.error("Resolve Foundation Gap Error:", error);
    res.status(500).json({ error: error.message || "Failed to resolve foundation gaps." });
  }
});

// News & strategic signals scout
mentorRouter.post("/news", async (req, res) => {
  const { context } = req.body;
  const gemini = getGeminiClient();
  if (!gemini) {
    return res.status(500).json({ error: "Gemini API key not configured on server" });
  }

  try {
    const result = await fetchNewsSignals(context);
    res.json(result);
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
        error: "Pathfinder is currently deep in thought and experiencing high demand. Please try again in a few moments." 
      });
    }
    
    res.status(status).json({ error: message });
  }
});

// Fetch & clean URL content
mentorRouter.post("/fetch-url", async (req, res) => {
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
    
    $("script, style, nav, footer, header, ads, .ads, #ads, iframe").remove();
    
    let text = $("article").text() || $("main").text() || $("body").text();
    text = text.replace(/\s+/g, " ").trim();
    
    res.json({ content: text });
  } catch (error) {
    console.error("Error fetching URL:", error);
    res.status(500).json({ error: error instanceof Error ? error.message : "Failed to reach the URL" });
  }
});

export default mentorRouter;
