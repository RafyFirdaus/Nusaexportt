"use server";

import { 
  auditProductImage, 
  generateScoutKeywords, 
  generateCultureCoach, 
  extractInvoiceTerms 
} from "@/lib/gemini";

/**
 * Server Action: Culture Coach
 * Evaluates a chat message and returns etiquette advice based on the buyer's region.
 * 
 * ⚠️ OPTIMIZATION WARNING FOR FRONTEND ⚠️
 * DO NOT call this function on every keystroke (`onChange`).
 * Implementing this via Debounce (e.g. wait 1.5s after typing stops) 
 * or triggering via a specific "Check Etiquette" button is MANDATORY
 * to avoid blowing up the API request quota.
 */
export async function getCultureCoachTip(buyerRegion: string, messageInput: string) {
  try {
    const tip = await generateCultureCoach(buyerRegion, messageInput);
    return { success: true, tip };
  } catch (error: any) {
    console.error("Culture Coach Error:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Server Action: Extract Invoice Terms
 * Extracts deal terms from text dictation or chat logs using Gemini NER.
 */
export async function getInvoiceExtraction(text: string) {
  try {
    const data = await extractInvoiceTerms(text);
    return { success: true, data };
  } catch (error: any) {
    console.error("Invoice Extraction Error:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Server Action: Product Auditor
 * Analyzes product packaging via Gemini Vision.
 * 
 * ⚠️ OPTIMIZATION WARNING FOR FRONTEND ⚠️
 * Ensure the image is RESIZED (max 768x768) and COMPRESSED (e.g., WebP format) 
 * before being converted to Base64 and sent to this action.
 * Sending raw 4K camera photos will consume unnecessary tokens and bandwidth.
 */
export async function getProductAudit(base64Image: string, mimeType: string) {
  try {
    const data = await auditProductImage(base64Image, mimeType);
    return { success: true, data };
  } catch (error: any) {
    console.error("Product Audit Error:", error);
    return { success: false, error: error.message };
  }
}
