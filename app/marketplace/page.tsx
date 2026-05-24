"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/app-store";

const mockMSMEs = [
  {
    id: "m1",
    name: "CV Nusantara Beans",
    product: "Organic Arabica Coffee",
    region: "Sumatra, Indonesia",
    score: 94,
    status: "Export Ready",
    image: "https://images.unsplash.com/photo-1611162458324-aae1eb4129a4?q=80&w=600&auto=format&fit=crop"
  },
  {
    id: "m2",
    name: "Bali Rattan Co.",
    product: "Handwoven Furniture",
    region: "Bali, Indonesia",
    score: 88,
    status: "Needs Minor Updates",
    image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?q=80&w=600&auto=format&fit=crop"
  },
  {
    id: "m3",
    name: "Java Spice Traders",
    product: "Nutmeg & Cinnamon",
    region: "Java, Indonesia",
    score: 96,
    status: "Export Ready",
    image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=600&auto=format&fit=crop"
  }
];

export default function MarketplacePage() {
  const router = useRouter();
  const { user, setUser } = useAppStore();
  const [search, setSearch] = useState("");

  const handleLogout = () => {
    setUser(null);
    router.push("/login");
  };

  const filtered = mockMSMEs.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase()) || 
    m.product.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans">
      {/* Topbar */}
      <header className="h-16 bg-[#FFFFFF] border-b border-[#E5E5E5] flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-8">
          <div className="font-bold text-[18px] text-[#0A0A0A] tracking-tight">Eksra AI <span className="font-normal text-[#A1A1AA]">Marketplace</span></div>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-[14px] text-[#71717A]">{user?.email || "Global Buyer"}</span>
          <button onClick={handleLogout} className="text-[12px] uppercase tracking-wider font-semibold text-[#0A0A0A] hover:text-[#71717A] transition-colors cursor-pointer">
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-8 lg:p-12 max-w-7xl mx-auto w-full space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-4 max-w-2xl">
            <h1 className="text-[40px] font-bold text-[#0A0A0A] leading-[1.1] tracking-tight">
              Discover Verified MSMEs
            </h1>
            <p className="text-[16px] font-light text-[#71717A] leading-[1.65]">
              Source products globally with zero friction. Every supplier here has been audited by the Vexer Engine, scoring physical credibility, digital footprint, and export readiness.
            </p>
          </div>
          
          <div className="w-full md:w-[320px]">
            <label className="text-[12px] uppercase tracking-wider text-[#71717A] block mb-2">Search Products</label>
            <input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. Coffee, Rattan..."
              className="w-full h-[40px] px-4 border border-[#D4D4D8] bg-[#FFFFFF] text-[14px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] transition-colors rounded-none"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 border-b border-[#E5E5E5] pb-6">
          <button className="h-[32px] px-4 border border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] text-[13px] rounded-none cursor-pointer">
            All Regions
          </button>
          <button className="h-[32px] px-4 border border-[#D4D4D8] bg-transparent text-[#71717A] hover:text-[#0A0A0A] hover:border-[#0A0A0A] text-[13px] rounded-none cursor-pointer transition-colors">
            Sumatra
          </button>
          <button className="h-[32px] px-4 border border-[#D4D4D8] bg-transparent text-[#71717A] hover:text-[#0A0A0A] hover:border-[#0A0A0A] text-[13px] rounded-none cursor-pointer transition-colors">
            Java
          </button>
          <button className="h-[32px] px-4 border border-[#D4D4D8] bg-transparent text-[#71717A] hover:text-[#0A0A0A] hover:border-[#0A0A0A] text-[13px] rounded-none cursor-pointer transition-colors">
            Bali
          </button>
          <div className="flex-1"></div>
          <button className="h-[32px] px-4 border border-[#D4D4D8] bg-transparent text-[#71717A] hover:text-[#0A0A0A] hover:border-[#0A0A0A] text-[13px] rounded-none cursor-pointer transition-colors flex items-center gap-2">
            Sort by: Trust Score
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filtered.map((msme) => (
            <div key={msme.id} className="border border-[#E5E5E5] bg-[#FFFFFF] group hover:border-[#0A0A0A] transition-colors flex flex-col">
              <div className="h-[200px] bg-[#E5E5E5] relative overflow-hidden">
                <img src={msme.image} alt={msme.product} className="w-full h-full object-cover grayscale-20 group-hover:grayscale-0 transition-all duration-500" />
                <div className="absolute top-4 right-4 bg-[#0A0A0A] text-[#FAFAFA] text-[16px] font-bold px-3 py-1 border border-[#0A0A0A]">
                  {msme.score} <span className="text-[12px] font-normal text-[#A1A1AA]">TS</span>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="mb-4">
                  <div className="text-[10px] uppercase tracking-wider text-[#71717A] mb-1">{msme.region}</div>
                  <h3 className="text-[18px] font-semibold text-[#0A0A0A] leading-tight">{msme.name}</h3>
                  <p className="text-[14px] text-[#0A0A0A] mt-2">{msme.product}</p>
                </div>
                
                <div className="mt-auto pt-6 border-t border-[#F4F4F5] flex items-center justify-between">
                  <span className={`text-[12px] uppercase tracking-wider font-semibold ${msme.score >= 90 ? "text-green-600" : "text-gold"}`}>
                    {msme.status}
                  </span>
                  <button className="text-[13px] font-semibold text-[#0A0A0A] hover:underline cursor-pointer">
                    Initiate Chat →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
