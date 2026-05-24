"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TrustScorePage() {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "calculating" | "result">("form");
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    companyName: "",
    productNiche: "",
    address: "",
    waNumber: "",
    websiteUrl: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName || !formData.address || !formData.productNiche) return;
    setStep("calculating");
  };

  useEffect(() => {
    if (step === "calculating") {
      const mockLogs = [
        "Initiating Trust Protocol...",
        "Querying Google Maps Geocoding API for physical address...",
        "Address verified. Coordinates matched.",
        "Scanning digital footprint across indices...",
        "Validating domain authority and business registries...",
        "Pinging WhatsApp Business API (WA Pulse)...",
        "Response time: Excellent.",
        "Aggregating data points...",
        "Generating Eksra Trust Score..."
      ];

      let logIndex = 0;
      const logInterval = setInterval(() => {
        if (logIndex < mockLogs.length) {
          setLogs((prev) => [...prev, mockLogs[logIndex]]);
          setProgress(((logIndex + 1) / mockLogs.length) * 100);
          logIndex++;
        } else {
          clearInterval(logInterval);
          setTimeout(() => setStep("result"), 800);
        }
      }, 600);

      return () => clearInterval(logInterval);
    }
  }, [step]);

  return (
    <div className="p-6 lg:p-12 max-w-4xl mx-auto space-y-12">
      <div className="space-y-4">
        <h1 className="text-[40px] font-bold text-[#0A0A0A] leading-[1.1] tracking-tight">
          Trust Profiling
        </h1>
        <p className="text-[16px] font-light text-[#71717A] leading-[1.65] max-w-2xl">
          Establish your global credibility. Our AI engine verifies your physical presence, digital footprint, and communication responsiveness to generate your Eksra Trust Score.
        </p>
      </div>

      {step === "form" && (
        <form onSubmit={handleCalculate} className="space-y-8 border border-[#E5E5E5] p-8 lg:p-12 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label htmlFor="companyName" className="text-[12px] uppercase tracking-wider text-[#71717A] block">
                Company Name
              </label>
              <input
                id="companyName"
                value={formData.companyName}
                onChange={handleInputChange}
                required
                className="w-full h-[40px] px-4 border border-[#D4D4D8] text-[14px] text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none bg-white rounded-none transition-colors"
                placeholder="e.g. CV Nusantara Beans"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="productNiche" className="text-[12px] uppercase tracking-wider text-[#71717A] block">
                Product Niche
              </label>
              <input
                id="productNiche"
                value={formData.productNiche}
                onChange={handleInputChange}
                required
                className="w-full h-[40px] px-4 border border-[#D4D4D8] text-[14px] text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none bg-white rounded-none transition-colors"
                placeholder="e.g. Organic Arabica Coffee"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="address" className="text-[12px] uppercase tracking-wider text-[#71717A] block">
                Physical Address (For Maps Verification)
              </label>
              <input
                id="address"
                value={formData.address}
                onChange={handleInputChange}
                required
                className="w-full h-[40px] px-4 border border-[#D4D4D8] text-[14px] text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none bg-white rounded-none transition-colors"
                placeholder="Full operational address..."
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="waNumber" className="text-[12px] uppercase tracking-wider text-[#71717A] block">
                WhatsApp Business Number
              </label>
              <input
                id="waNumber"
                value={formData.waNumber}
                onChange={handleInputChange}
                className="w-full h-[40px] px-4 border border-[#D4D4D8] text-[14px] text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none bg-white rounded-none transition-colors"
                placeholder="+62 8..."
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="websiteUrl" className="text-[12px] uppercase tracking-wider text-[#71717A] block">
                Website / Social Media URL
              </label>
              <input
                id="websiteUrl"
                value={formData.websiteUrl}
                onChange={handleInputChange}
                className="w-full h-[40px] px-4 border border-[#D4D4D8] text-[14px] text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none bg-white rounded-none transition-colors"
                placeholder="https://"
              />
            </div>
          </div>

          <div className="pt-8 border-t border-[#E5E5E5] flex justify-end">
            <button
              type="submit"
              className="h-[48px] px-8 bg-[#0A0A0A] text-[#FAFAFA] text-[16px] rounded-none border border-transparent hover:bg-transparent hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer"
            >
              Initialize Verification
            </button>
          </div>
        </form>
      )}

      {step === "calculating" && (
        <div className="border border-[#0A0A0A] bg-[#FFFFFF] p-8 lg:p-12 space-y-8">
          <div className="space-y-2">
            <h2 className="text-[20px] font-semibold text-[#0A0A0A]">Verification in Progress</h2>
            <div className="h-1 w-full bg-[#E5E5E5] overflow-hidden">
              <div 
                className="h-full bg-[#0A0A0A] transition-all duration-300 ease-out" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
          <div className="bg-[#0A0A0A] p-6 text-[#FAFAFA] text-[13px] font-mono h-[200px] overflow-y-auto space-y-2 flex flex-col-reverse">
            {[...logs].reverse().map((log, i) => (
              <div key={i} className={i === 0 ? "opacity-100" : "opacity-50"}>
                {log}
              </div>
            ))}
          </div>
        </div>
      )}

      {step === "result" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="col-span-1 md:col-span-1 border border-[#0A0A0A] bg-[#0A0A0A] p-8 text-center flex flex-col items-center justify-center min-h-[240px]">
              <p className="text-[12px] uppercase tracking-wider text-[#A1A1AA] mb-4">Eksra Trust Score</p>
              <div className="text-[80px] font-bold text-[#FAFAFA] leading-none mb-2">94</div>
              <div className="inline-block bg-[#FAFAFA] text-[#0A0A0A] text-[12px] uppercase tracking-wider px-3 py-1 font-semibold">
                Export Ready
              </div>
            </div>
            
            <div className="col-span-1 md:col-span-2 border border-[#E5E5E5] bg-white p-8 space-y-6">
              <h3 className="text-[20px] font-semibold text-[#0A0A0A]">Verification Breakdown</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-[#F4F4F5]">
                  <div>
                    <p className="text-[14px] text-[#0A0A0A] font-medium">Physical Presence</p>
                    <p className="text-[12px] text-[#71717A]">Google Maps Geocoding Match</p>
                  </div>
                  <span className="text-[#16A34A] text-[14px] font-semibold">Verified</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-[#F4F4F5]">
                  <div>
                    <p className="text-[14px] text-[#0A0A0A] font-medium">Digital Footprint</p>
                    <p className="text-[12px] text-[#71717A]">Cross-referenced domain & social</p>
                  </div>
                  <span className="text-[#16A34A] text-[14px] font-semibold">Strong</span>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-[14px] text-[#0A0A0A] font-medium">Communication Pulse</p>
                    <p className="text-[12px] text-[#71717A]">WA Business API Response Time</p>
                  </div>
                  <span className="text-[#0A0A0A] text-[14px] font-semibold">&lt; 5 mins</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 border border-[#E5E5E5] bg-[#FFFFFF] p-8 items-center justify-between">
            <div className="space-y-1">
              <h4 className="text-[16px] font-semibold text-[#0A0A0A]">Profile Established</h4>
              <p className="text-[14px] text-[#71717A]">Your MSME profile is now visible to global buyers.</p>
            </div>
            <button
              onClick={() => router.push("/scout-radar")}
              className="h-[48px] px-6 bg-[#0A0A0A] text-[#FAFAFA] text-[16px] rounded-none border border-transparent hover:bg-transparent hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer whitespace-nowrap"
            >
              Launch Scout Radar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
