/**
 * Nominatim Geocoding Service (OpenStreetMap)
 * Converts address strings to [lat, lng] coordinates.
 * FREE — no API key required.
 * Rate limit: max 1 request/second (we add delay between calls).
 */

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
}

interface GeocodedLocation {
  lat: number;
  lng: number;
  displayName: string;
}

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org/search";

// In-memory geocode cache to avoid duplicate requests
const geocodeCache = new Map<string, GeocodedLocation>();

/**
 * Geocode a single address string using Nominatim.
 * Returns [lat, lng] or null if not found.
 */
export async function geocodeAddress(address: string): Promise<GeocodedLocation | null> {
  const normalizedAddress = address.trim().toLowerCase();

  // Check cache first
  if (geocodeCache.has(normalizedAddress)) {
    return geocodeCache.get(normalizedAddress)!;
  }

  try {
    const params = new URLSearchParams({
      q: address,
      format: "json",
      limit: "1",
    });

    const response = await fetch(`${NOMINATIM_BASE}?${params}`, {
      headers: {
        // Nominatim requires a valid User-Agent for their usage policy
        "User-Agent": "NusaExport-HackathonMVP/1.0 (contact@nusaexport.id)",
      },
    });

    if (!response.ok) {
      console.error(`Nominatim HTTP error: ${response.status}`);
      return null;
    }

    const results: NominatimResult[] = await response.json();

    if (results.length === 0) {
      console.warn(`Nominatim: No results for "${address}"`);
      return null;
    }

    const location: GeocodedLocation = {
      lat: parseFloat(results[0].lat),
      lng: parseFloat(results[0].lon),
      displayName: results[0].display_name,
    };

    // Cache the result
    geocodeCache.set(normalizedAddress, location);
    return location;
  } catch (error) {
    console.error(`Nominatim geocoding failed for "${address}":`, error);
    return null;
  }
}

/**
 * Geocode multiple addresses with rate limiting (1 req/sec for Nominatim policy).
 */
export async function geocodeBatch(addresses: string[]): Promise<Map<string, GeocodedLocation>> {
  const results = new Map<string, GeocodedLocation>();

  for (const address of addresses) {
    const location = await geocodeAddress(address);
    if (location) {
      results.set(address, location);
    }
    // Respect Nominatim rate limit: 1 request per second
    await new Promise((resolve) => setTimeout(resolve, 1100));
  }

  return results;
}
