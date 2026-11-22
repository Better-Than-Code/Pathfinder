import { GoogleGenAI } from "@google/genai";

let ai: any = null;

export function getGeminiClient() {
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

export function parseGeminiError(error: any) {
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

  if (error.message && (error.message.includes("quota") || error.message.includes("limit") || error.message.includes("RESOURCE_EXHAUSTED"))) {
    validStatus = 429;
  }

  return { status: validStatus, message };
}

export async function generateContentWithFallback(params: any): Promise<any> {
  const gemini = getGeminiClient();
  if (!gemini) {
    throw new Error("Gemini API key not configured on server");
  }

  const primaryModel = params.model || "gemini-3.7-flash";
  
  const flashModels = [
    "gemini-3.7-flash",
    "gemini-3.1-flash-lite",
    "gemini-3.6-flash",
    "gemini-2.5-flash",
    "gemini-flash-latest"
  ];
  
  const modelsToTry = [
    primaryModel,
    ...flashModels.filter(m => m !== primaryModel)
  ];

  let lastError = null;
  for (const modelName of modelsToTry) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        console.log(`[Gemini] Attempting generation with model ${modelName} (Attempt ${attempt + 1})...`);
        return await gemini.models.generateContent({ ...params, model: modelName });
      } catch (error: any) {
        lastError = error;
        const { status, message } = parseGeminiError(error);
        console.warn(`[Gemini] Model ${modelName} attempt ${attempt + 1} failed with status ${status}: ${message}`);
        
        if (status === 404) {
          console.warn(`[Gemini] Model ${modelName} not found (404). Skipping model.`);
          break;
        }

        if (status === 503) {
          console.warn(`[Gemini] Model ${modelName} is experiencing high demand (503). Skipping to next fallback model immediately...`);
          break;
        }

        if ((status === 502 || status === 504) && attempt === 0) {
          const waitTime = 1000;
          console.warn(`[Gemini] Transient error ${status} on ${modelName}. Retrying same model in ${waitTime}ms...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }

        if (status === 400 || status === 401 || status === 403) {
          throw error;
        }

        if (status === 429) {
          console.warn(`[Gemini] Model ${modelName} rate limited (429). Trying next fallback model...`);
          await new Promise(resolve => setTimeout(resolve, 800));
          break;
        }

        if (modelName !== modelsToTry[modelsToTry.length - 1]) {
          console.warn(`[Gemini] Breaking attempt loop for ${modelName} (status ${status}). Trying next fallback model...`);
          break;
        }
      }
    }
  }
  
  const rateLimitErr: any = new Error("Pathfinder is experiencing high activity across intelligence channels. Please wait 30 seconds before sending another message.");
  rateLimitErr.status = 429;
  throw lastError || rateLimitErr;
}
