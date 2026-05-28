"use client";

import { useState, useRef } from "react";
import dynamic from "next/dynamic";

// Dynamically import Leaflet map to avoid SSR issues with 'window' object
const ScoutMap = dynamic(() => import("@/components/map/ScoutMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#E5E5E5]">
      <p className="text-[#71717A] text-sm animate-pulse">Initializing Global Radar...</p>
    </div>
  ),
});

interface Lead {
  id: string;
  name: string;
  country: string;
  coords: [number, number]; // [lat, lng] for Leaflet
  type: string;
  industry?: string;
  website?: string;
  contactHint?: string;
  fullAddress?: string;
}

export default function ScoutRadarPage() {
  const [product, setProduct] = useState("Organic Arabica Coffee");
  const [status, setStatus] = useState<"idle" | "scanning" | "complete" | "error">("idle");
  const [logs, setLogs] = useState<string[]>([]);
  const [foundLeads, setFoundLeads] = useState<Lead[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [scanMeta, setScanMeta] = useState<{
    keywords?: string[];
    totalRaw?: number;
    totalFiltered?: number;
    productCategory?: string;
    scannedAt?: string;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const addLog = (message: string) => {
    setLogs((prev) => [...prev, message]);
  };

  const handleScan = async () => {
    // Abort any previous scan
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus("scanning");
    setLogs([]);
    setFoundLeads([]);
    setSelectedLeadId(null);
    setScanMeta(null);

    try {
      const response = await fetch("/api/scout-radar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      // Read SSE stream
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No response stream");

      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || ""; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const event = JSON.parse(line.slice(6));

              if (event.type === "log") {
                addLog(event.message);
              } else if (event.type === "result") {
                setFoundLeads(event.data.leads || []);
                setScanMeta({
                  keywords: event.data.keywords,
                  totalRaw: event.data.totalRaw,
                  totalFiltered: event.data.totalFiltered,
                  productCategory: event.data.productCategory,
                  scannedAt: event.data.scannedAt,
                });
                setStatus("complete");
              } else if (event.type === "error") {
                addLog(`❌ Error: ${event.error}`);
                setStatus("error");
              }
            } catch {
              // Ignore malformed SSE lines
            }
          }
        }
      }

      // If we finished reading but never got a result, mark complete
      if (status === "scanning") {
        setStatus("complete");
      }
    } catch (error: any) {
      if (error.name === "AbortError") return; // User cancelled
      console.error("Scout Radar fetch error:", error);
      addLog(`❌ Connection error: ${error.message}`);
      setStatus("error");
    }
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
          {logs.length === 0 && status === "idle" && (
            <div className="opacity-30 text-center mt-8">
              <p className="text-sm">Awaiting scan command...</p>
              <p className="text-xs mt-2">Enter a product and click Initiate Satellite Scan</p>
            </div>
          )}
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
        {(status === "complete" || status === "error") && foundLeads.length > 0 && (
          <div className="p-6 border-t border-[#E5E5E5] bg-[#FFFFFF] min-h-[200px] max-h-[350px] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[12px] uppercase tracking-wider text-[#0A0A0A] font-bold">
                Verified Leads ({foundLeads.length})
              </h3>
              {scanMeta?.productCategory && (
                <span className="text-[10px] uppercase tracking-wider px-2 py-1 bg-[#0A0A0A] text-[#FAFAFA] font-medium">
                  {scanMeta.productCategory}
                </span>
              )}
            </div>
            <div className="space-y-3">
              {foundLeads.map((lead) => (
                <div
                  key={lead.id}
                  className={`p-4 border transition-colors group cursor-pointer ${
                    selectedLeadId === lead.id
                      ? "border-[#0A0A0A] bg-[#FAFAFA]"
                      : "border-[#E5E5E5] hover:border-[#0A0A0A]"
                  }`}
                  onClick={() => setSelectedLeadId(lead.id)}
                >
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-[#0A0A0A] text-[14px] group-hover:underline">{lead.name}</p>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-1 bg-[#F4F4F5] text-[#71717A] font-medium ml-2 shrink-0">
                      {lead.type}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#71717A] mt-1">{lead.country}</p>
                  {lead.industry && (
                    <p className="text-[11px] text-[#A1A1AA] mt-1">{lead.industry}</p>
                  )}
                  {lead.website && (
                    <p className="text-[11px] text-[#0A0A0A] mt-1 underline opacity-60">{lead.website}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Panel - Map */}
      <div className="flex-1 bg-[#E5E5E5] relative h-full min-h-[500px]">
        <ScoutMap leads={foundLeads} isScanning={status === "scanning"} selectedLeadId={selectedLeadId} />
      </div>
    </div>
  );
}
