import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

// We use Gemini 2.5 Flash for all text/vision tasks (fastest, cheapest, accurate)
const getModel = (modelName = "gemini-2.5-flash") => genAI.getGenerativeModel({ model: modelName });

// In-memory cache for Scout Radar to save duplicate request tokens
const scoutCache = new Map<string, string[]>();

/**
 * 1. Product Auditor (Multimodal)
 * Uses Vision to analyze product photos. 
 * OPTIMIZED: Strict JSON output, reduced prompt size, limited max tokens.
 */
/**
 * Safely extract JSON from Gemini response that may contain prefix text.
 * Finds first '{' to last '}' (or '[' to ']') and parses that substring.
 */
function safeParseJSON(raw: string): any {
  const trimmed = raw.trim();
  // Try direct parse first
  try { return JSON.parse(trimmed); } catch {}
  // Find JSON object boundaries
  const objStart = trimmed.indexOf("{");
  const objEnd = trimmed.lastIndexOf("}");
  if (objStart !== -1 && objEnd > objStart) {
    try { return JSON.parse(trimmed.slice(objStart, objEnd + 1)); } catch {}
  }
  // Find JSON array boundaries
  const arrStart = trimmed.indexOf("[");
  const arrEnd = trimmed.lastIndexOf("]");
  if (arrStart !== -1 && arrEnd > arrStart) {
    try { return JSON.parse(trimmed.slice(arrStart, arrEnd + 1)); } catch {}
  }
  throw new Error("No valid JSON found in response: " + trimmed.slice(0, 100));
}

export async function auditProductImage(base64Image: string, mimeType: string) {
  const model = getModel("gemini-2.5-flash");
  
  const prompt = `You are an export compliance auditor. Analyze this product image for export readiness.
Check: 1.Packaging quality 2.Label compliance 3.Structural integrity.
Respond with ONLY this JSON structure, keep each string under 15 words, max 3 items per array:
{"status":"PASS","score":85,"feedback":["short point"],"improvements":["short suggestion"]}`;

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType,
    },
  };

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }, imagePart] }],
    generationConfig: {
      responseMimeType: "application/json",
      maxOutputTokens: 1024,
      temperature: 0.2,
    }
  });
  
  const response = result.response.text();
  return safeParseJSON(response);
}

/**
 * 2. Scout Radar (Keyword Generator)
 * Generates Google/LinkedIn queries.
 * OPTIMIZED: In-memory caching, strict JSON output, short prompt.
 */
export async function generateScoutKeywords(productName: string) {
  const normalizedProduct = productName.trim().toLowerCase();
  
  // Return cached result if exists (Zero Token Usage!)
  if (scoutCache.has(normalizedProduct)) {
    return scoutCache.get(normalizedProduct);
  }

  const model = getModel("gemini-2.5-flash");
  const prompt = `Generate 5 precise Google/LinkedIn search queries to find B2B importers/wholesalers globally for "${productName}" from Indonesia. Return ONLY a JSON array of strings.`;

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      maxOutputTokens: 100,
      temperature: 0.4,
    }
  });
  
  const response = result.response.text();
  try {
    const keywords = safeParseJSON(response);
    scoutCache.set(normalizedProduct, keywords);
    return keywords;
  } catch (e) {
    return [
      `${productName} importers in Europe`,
      `${productName} wholesale distributors USA`
    ];
  }
}

/**
 * 3. Culture Coach
 * Analyzes chat intent for cultural negotiation tips.
 * OPTIMIZED: Extremely compressed prompt, limited output tokens.
 */
export async function generateCultureCoach(buyerRegion: string, messageInput: string) {
  const model = getModel("gemini-2.5-flash");
  // Compressed prompt
  const prompt = `Act as Culture Coach for ID MSME to ${buyerRegion} buyer. Msg: "${messageInput}". Etiquette broken? Max 2 sentences tip. If OK, reply "Looks good! Clear and professional."`;

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      maxOutputTokens: 50, // Keep tip very short
      temperature: 0.3,
    }
  });
  
  return result.response.text().trim();
}

/**
 * 4. Administrative Closer (Voice-to-Invoice)
 * Extracts deal terms.
 * OPTIMIZED: Strict JSON output, reduced filler in prompt.
 */
export async function extractInvoiceTerms(chatLogsOrDictation: string) {
  const model = getModel("gemini-2.5-flash");
  const prompt = `Extract invoice terms from text: "${chatLogsOrDictation}"
Return ONLY JSON: {"buyerName":"str","item":"str","qty":num,"unit":"str","price":num,"incoterm":"str"}`;

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      maxOutputTokens: 150,
      temperature: 0.1, // NER needs to be precise, no creativity
    }
  });
  
  const response = result.response.text();
  return safeParseJSON(response);
}
