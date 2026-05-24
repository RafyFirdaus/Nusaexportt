"use client";

import { useState, useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

interface Lead {
  id: string;
  name: string;
  country: string;
  coords: [number, number];
  type: string;
}

const mockLeads: Lead[] = [
  { id: "1", name: "Hamburg Coffee Importers", country: "Germany", coords: [9.9937, 53.5511], type: "Wholesale" },
  { id: "2", name: "Tokyo Roasters Co.", country: "Japan", coords: [139.6503, 35.6762], type: "Retailer" },
  { id: "3", name: "Melbourne Bean Supply", country: "Australia", coords: [144.9631, -37.8136], type: "Distributor" },
  { id: "4", name: "Amsterdam Organic Trades", country: "Netherlands", coords: [4.9041, 52.3676], type: "Wholesale" },
];

export default function ScoutRadarPage() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [product, setProduct] = useState("Organic Arabica Coffee");
  const [status, setStatus] = useState<"idle" | "scanning" | "complete">("idle");
  const [logs, setLogs] = useState<string[]>([]);
  const [foundLeads, setFoundLeads] = useState<Lead[]>([]);

  // Initialize Map
  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    mapRef.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [
          {
            id: "osm",
            type: "raster",
            source: "osm",
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: [106.8229, -6.1944], // Default to Indonesia
      zoom: 2,
      attributionControl: false,
    });

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  const handleScan = () => {
    setStatus("scanning");
    setLogs([]);
    setFoundLeads([]);
    
    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Reset map view
    mapRef.current?.flyTo({ center: [106.8229, -6.1944], zoom: 2 });

    const simulationSteps = [
      "Connecting to Gemini 1.5 Pro...",
      `Generating global search parameters for: "${product}"...`,
      "Keywords generated: 'importing wholesalers', 'organic coffee buyers Europe', 'specialty roasters Japan'",
      "Spinning up Puppeteer Background Workers...",
      "Scraping global business directories (B2B, LinkedIn, Trade Shows)...",
      "Intercepted 420 raw data points.",
      "Passing to Gemini 1.5 Flash for noise filtering and enrichment...",
      "Filtered 420 -> 4 high-probability active buyers.",
      "Converting physical addresses to Geospatial Coordinates (Geocoding)...",
      "Geocoding complete. Rendering Radar Pins."
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < simulationSteps.length) {
        setLogs(prev => [...prev, simulationSteps[i]]);
        i++;
      } else {
        clearInterval(interval);
        setStatus("complete");
        setFoundLeads(mockLeads);
        
        // Add markers and fly map to fit them
        if (mapRef.current) {
          const bounds = new maplibregl.LngLatBounds();
          
          mockLeads.forEach((lead) => {
            // Create custom minimal marker
            const el = document.createElement("div");
            el.className = "w-4 h-4 bg-[#0A0A0A] border-2 border-white rounded-full shadow-lg";
            
            const popup = new maplibregl.Popup({ offset: 12, closeButton: false, className: "minimal-popup" })
              .setHTML(`<div class="bg-white border border-[#0A0A0A] p-3 shadow-none rounded-none text-xs"><p class="font-bold mb-1">${lead.name}</p><p class="text-[#71717A]">${lead.type} • ${lead.country}</p></div>`);

            const marker = new maplibregl.Marker(el)
              .setLngLat(lead.coords)
              .setPopup(popup)
              .addTo(mapRef.current!);
              
            markersRef.current.push(marker);
            bounds.extend(lead.coords);
          });

          mapRef.current.fitBounds(bounds, { padding: 80, maxZoom: 4 });
        }
      }
    }, 800);
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] w-full overflow-hidden border-t border-[#E5E5E5]">
      {/* Left Panel - Control & Logs */}
      <div className="w-full lg:w-[400px] xl:w-[480px] h-full bg-[#FFFFFF] border-r border-[#E5E5E5] flex flex-col z-10 shadow-[1px_0_10px_rgba(0,0,0,0.02)]">
        <div className="p-8 border-b border-[#E5E5E5]">
          <h1 className="text-[28px] font-bold text-[#0A0A0A] leading-tight mb-2">Scout Radar</h1>
          <p className="text-[14px] text-[#71717A] leading-relaxed">
            AI-powered satellite scan. We hunt for global buyers matching your exact product niche.
          </p>
        </div>

        <div className="p-8 border-b border-[#E5E5E5] bg-[#FAFAFA]">
          <label className="text-[12px] uppercase tracking-wider text-[#71717A] block mb-2 font-medium">Target Product Category</label>
          <div className="flex flex-col space-y-4">
            <input
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              disabled={status === "scanning"}
              className="w-full h-[48px] px-4 border border-[#D4D4D8] text-[14px] text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none bg-[#FFFFFF] rounded-none transition-colors"
              placeholder="What are you exporting?"
            />
            <button
              onClick={handleScan}
              disabled={status === "scanning" || !product}
              className="w-full h-[48px] bg-[#0A0A0A] text-[#FAFAFA] text-[14px] font-medium rounded-none border border-transparent hover:bg-transparent hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {status === "scanning" ? "Scanning Global Markets..." : "Initiate Satellite Scan"}
            </button>
          </div>
        </div>

        {/* Logs Area */}
        <div className="flex-1 bg-[#0A0A0A] p-6 overflow-y-auto font-mono text-[13px] text-[#FAFAFA] flex flex-col space-y-3">
          {logs.map((log, index) => (
            <div key={index} className="opacity-90 leading-relaxed border-l-2 border-[#3F3F46] pl-3">
              <span className="text-[#A1A1AA] mr-2">[{new Date().toISOString().substring(11, 19)}]</span>
              {log}
            </div>
          ))}
          {status === "scanning" && (
            <div className="animate-pulse opacity-50 border-l-2 border-[#3F3F46] pl-3">_</div>
          )}
        </div>

        {/* Results Overview */}
        {status === "complete" && (
          <div className="p-6 border-t border-[#E5E5E5] bg-[#FFFFFF] min-h-[200px] overflow-y-auto">
            <h3 className="text-[12px] uppercase tracking-wider text-[#0A0A0A] font-bold mb-4">Verified Leads ({foundLeads.length})</h3>
            <div className="space-y-3">
              {foundLeads.map((lead) => (
                <div key={lead.id} className="p-4 border border-[#E5E5E5] hover:border-[#0A0A0A] transition-colors group cursor-pointer"
                  onClick={() => {
                    mapRef.current?.flyTo({ center: lead.coords, zoom: 6 });
                    markersRef.current.find(m => m.getLngLat().lng === lead.coords[0])?.togglePopup();
                  }}
                >
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-[#0A0A0A] text-[14px] group-hover:underline">{lead.name}</p>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-1 bg-[#F4F4F5] text-[#71717A] font-medium">{lead.type}</span>
                  </div>
                  <p className="text-[13px] text-[#71717A] mt-1">{lead.country}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Panel - Map */}
      <div className="flex-1 bg-[#E5E5E5] relative h-full min-h-[500px]">
        {/* Map Container */}
        <div 
          ref={mapContainer} 
          className="absolute inset-0 w-full h-full"
          style={{ filter: "grayscale(100%) contrast(1.1)" }}
        />
        
        {/* Scanning Overlay Effect */}
        {status === "scanning" && (
          <div className="absolute inset-0 pointer-events-none z-10 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(10,10,10,0.1)_100%)] flex items-center justify-center">
            <div className="w-32 h-32 border border-[#0A0A0A] rounded-full animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] opacity-20 absolute" />
            <div className="w-64 h-64 border border-[#0A0A0A] rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite] opacity-10 absolute" />
          </div>
        )}
      </div>
    </div>
  );
}
