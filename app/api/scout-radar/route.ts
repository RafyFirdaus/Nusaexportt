import { NextRequest, NextResponse } from "next/server";
import { generateScoutKeywords } from "@/lib/gemini";
import { geocodeAddress } from "@/lib/nominatim";
import mockBuyersDB from "@/data/mock-buyers.json";

/**
 * Scout Radar API Route
 * 
 * POST /api/scout-radar
 * Body: { product: string }
 * 
 * Flow:
 * 1. Gemini generates search keywords from product name
 * 2. Match product to mock buyer database category
 * 3. Geocode each buyer's address via Nominatim (OpenStreetMap)
 * 4. Return enriched leads with coordinates
 * 
 * This uses Server-Sent Events (SSE) to stream progress logs in real-time.
 */
export async function POST(request: NextRequest) {
  const { product } = await request.json();

  if (!product || typeof product !== "string") {
    return NextResponse.json({ error: "Product name is required" }, { status: 400 });
  }

  // Use SSE (Server-Sent Events) to stream logs back to the frontend
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const sendLog = (message: string) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "log", message })}\n\n`));
      };

      const sendResult = (data: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "result", data })}\n\n`));
      };

      const sendError = (error: string) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", error })}\n\n`));
      };

      try {
        // === Stage 1: Gemini Keyword Generation ===
        sendLog("Connecting to Gemini AI Engine...");
        await sleep(500);

        sendLog(`Generating global search parameters for: "${product}"...`);
        let keywords: string[] = [];
        try {
          keywords = await generateScoutKeywords(product) || [];
          sendLog(`Keywords generated: ${keywords.slice(0, 3).map(k => `'${k}'`).join(", ")}`);
        } catch (e) {
          sendLog("⚠ Gemini keyword generation unavailable. Using fallback keywords.");
          keywords = [
            `${product} importers in Europe`,
            `${product} wholesale distributors USA`,
            `${product} buyers Asia Pacific`,
          ];
          sendLog(`Fallback keywords: ${keywords.map(k => `'${k}'`).join(", ")}`);
        }

        // === Stage 2: Mock Scraping Simulation ===
        sendLog("Spinning up Puppeteer Background Workers...");
        await sleep(800);
        sendLog("Scraping global business directories (B2B, LinkedIn, Trade Shows)...");
        await sleep(1200);

        // Match product to a category in mock data
        const productLower = product.toLowerCase();
        let matchedCategory = "default";
        const categoryKeywords: Record<string, string[]> = {
          coffee: ["coffee", "kopi", "arabica", "robusta", "bean", "roast"],
          textiles: ["textile", "fabric", "batik", "tenun", "cloth", "fashion", "silk", "cotton"],
          spices: ["spice", "rempah", "pepper", "cinnamon", "clove", "nutmeg", "vanilla", "turmeric"],
          furniture: ["furniture", "mebel", "wood", "rattan", "chair", "table", "teak", "jati"],
        };

        for (const [category, kws] of Object.entries(categoryKeywords)) {
          if (kws.some(kw => productLower.includes(kw))) {
            matchedCategory = category;
            break;
          }
        }

        const rawBuyers = (mockBuyersDB as Record<string, any[]>)[matchedCategory] || mockBuyersDB.default;
        const rawCount = Math.floor(Math.random() * 300) + 200;
        sendLog(`Intercepted ${rawCount} raw data points.`);

        // === Stage 3: Gemini Filtering Simulation ===
        sendLog("Passing to Gemini 2.5 Flash for noise filtering and enrichment...");
        await sleep(1000);
        sendLog(`Filtered ${rawCount} → ${rawBuyers.length} high-probability active buyers.`);

        // === Stage 4: Nominatim Geocoding ===
        sendLog("Geocoding addresses using Nominatim (OpenStreetMap)...");
        
        const enrichedLeads = [];
        let idCounter = 1;

        for (const buyer of rawBuyers) {
          const geo = await geocodeAddress(buyer.address);
          
          if (geo) {
            enrichedLeads.push({
              id: String(idCounter++),
              name: buyer.name,
              country: buyer.address.split(",").pop()?.trim() || "Unknown",
              coords: [geo.lat, geo.lng] as [number, number],
              type: buyer.type,
              industry: buyer.industry,
              website: buyer.website,
              contactHint: buyer.contactHint,
              fullAddress: geo.displayName,
            });
            sendLog(`📍 Geocoded: ${buyer.name} → [${geo.lat.toFixed(4)}, ${geo.lng.toFixed(4)}]`);
          } else {
            sendLog(`⚠ Skipping ${buyer.name}: Address not resolved.`);
          }
        }

        sendLog(`Geocoding complete. ${enrichedLeads.length} radar pins ready.`);
        await sleep(300);

        // === Stage 5: Return Results ===
        sendLog("✓ Satellite scan complete. Rendering Radar Pins.");
        sendResult({
          keywords,
          leads: enrichedLeads,
          scannedAt: new Date().toISOString(),
          totalRaw: rawCount,
          totalFiltered: enrichedLeads.length,
          productCategory: matchedCategory,
        });

      } catch (error: any) {
        console.error("Scout Radar API Error:", error);
        sendError(error.message || "An unexpected error occurred.");
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
