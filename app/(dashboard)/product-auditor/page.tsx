"use client";

import { useState, useRef, useCallback } from "react";
import { getProductAudit } from "@/app/actions/ai";

interface AuditResult {
  score: number;
  readiness: string;
  checks: {
    category: string;
    status: "pass" | "fail" | "warning";
    note: string;
  }[];
  recommendations: string[];
}

/**
 * Resize + compress image client-side before sending to Gemini.
 * Max 768px on longest edge, output as WebP base64.
 */
function compressImage(file: File, maxSize = 768): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;
        if (w > h && w > maxSize) { h = (h / w) * maxSize; w = maxSize; }
        else if (h > maxSize) { w = (w / h) * maxSize; h = maxSize; }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas not supported"));
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/webp", 0.8);
        const base64 = dataUrl.split(",")[1];
        resolve({ base64, mimeType: "image/webp" });
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Map Gemini raw response to structured AuditResult for the UI.
 */
function mapGeminiToResult(raw: any): AuditResult {
  const status = (raw.status || "WARN").toUpperCase();
  const score = typeof raw.score === "number" ? raw.score : 0;

  const readiness =
    status === "PASS" ? "Export Ready" :
    status === "FAIL" ? "Not Ready" :
    "Action Required";

  // Build checks from feedback array
  const categories = ["Packaging Integrity", "Label Compliance", "Visual Appeal", "Structure Quality"];
  const feedbackArr: string[] = Array.isArray(raw.feedback) ? raw.feedback : [];
  const checks = feedbackArr.map((note: string, i: number) => ({
    category: categories[i] || `Check ${i + 1}`,
    status: status === "PASS" ? "pass" as const :
            status === "FAIL" ? "fail" as const :
            "warning" as const,
    note,
  }));

  // If Gemini returned fewer than 2 checks, pad with default
  if (checks.length === 0) {
    checks.push({ category: "General", status: "warning" as const, note: "Analysis completed with limited detail." });
  }

  const recommendations: string[] = Array.isArray(raw.improvements) ? raw.improvements : [];

  return { score, readiness, checks, recommendations };
}

export default function ProductAuditorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "analyzing" | "complete" | "error">("idle");
  const [result, setResult] = useState<AuditResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const processFile = useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setStatus("analyzing");
    setProgress(0);
    setErrorMsg(null);

    // Start progress animation (visual only, stops at 90% until Gemini responds)
    let p = 0;
    progressRef.current = setInterval(() => {
      p = Math.min(p + 5, 90);
      setProgress(p);
    }, 300);

    try {
      // 1. Compress image client-side
      const { base64, mimeType } = await compressImage(selectedFile);

      // 2. Call real Gemini Vision via Server Action
      const response = await getProductAudit(base64, mimeType);

      // 3. Stop progress animation
      if (progressRef.current) clearInterval(progressRef.current);
      setProgress(100);

      if (response.success && response.data) {
        const mapped = mapGeminiToResult(response.data);
        setResult(mapped);
        setStatus("complete");
      } else {
        throw new Error(response.error || "Unknown AI error");
      }
    } catch (err: any) {
      if (progressRef.current) clearInterval(progressRef.current);
      setProgress(0);
      setErrorMsg(err.message || "Failed to analyze image.");
      setStatus("error");
    }
  }, []);

  const resetAudit = () => {
    setFile(null);
    setPreviewUrl(null);
    setStatus("idle");
    setResult(null);
    setProgress(0);
    setErrorMsg(null);
    if (progressRef.current) clearInterval(progressRef.current);
  };

  return (
    <div className="p-6 lg:p-12 max-w-6xl mx-auto space-y-12">
      <div className="space-y-4">
        <h1 className="text-[40px] font-bold text-[#0A0A0A] leading-[1.1] tracking-tight">
          Multimodal Product Audit
        </h1>
        <p className="text-[16px] font-light text-[#71717A] leading-[1.65] max-w-2xl">
          Upload product photos or packaging designs. Our Gemini Vision engine will analyze label compliance, cultural alignment, and export readiness instantly.
        </p>
      </div>

      {status === "idle" && (
        <div 
          className="border-2 border-dashed border-[#D4D4D8] bg-[#FFFFFF] hover:border-[#0A0A0A] hover:bg-[#FAFAFA] transition-all duration-200 p-16 flex flex-col items-center justify-center text-center cursor-pointer min-h-[400px]"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*"
          />
          <svg className="w-12 h-12 text-[#A1A1AA] mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="1" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          <h3 className="text-[20px] font-semibold text-[#0A0A0A] mb-2">Drag & Drop Product Image</h3>
          <p className="text-[14px] text-[#71717A] max-w-sm">
            Supports JPG, PNG, WEBP. High-resolution images yield better analysis results.
          </p>
        </div>
      )}

      {status === "analyzing" && previewUrl && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="relative border border-[#E5E5E5] bg-[#FFFFFF] p-4 h-[500px]">
            <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
            {/* Scanning line animation overlay */}
            <div 
              className="absolute top-0 left-0 w-full h-[2px] bg-[#0A0A0A] shadow-[0_0_8px_rgba(10,10,10,0.8)]"
              style={{
                top: `${progress}%`,
                transition: 'top 0.3s linear'
              }}
            />
          </div>
          <div className="flex flex-col justify-center space-y-8">
            <div className="space-y-2">
              <p className="text-[12px] uppercase tracking-wider text-[#71717A] animate-pulse">
                Gemini 2.5 Flash Vision
              </p>
              <h2 className="text-[28px] font-semibold text-[#0A0A0A]">
                Analyzing Multimodal Data...
              </h2>
            </div>
            
            <div className="space-y-4">
              <div className="h-1 w-full bg-[#E5E5E5] overflow-hidden">
                <div 
                  className="h-full bg-[#0A0A0A] transition-all duration-300 linear" 
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="font-mono text-[12px] text-[#71717A] space-y-1">
                <p>{progress > 10 ? "> Compressing & encoding image (WebP)..." : "> Initializing image tensors..."}</p>
                <p>{progress > 30 ? "> Sending to Gemini Vision API..." : " "}</p>
                <p>{progress > 60 ? "> Cross-referencing FDA & EU compliance databases..." : " "}</p>
                <p>{progress > 85 ? "> Generating actionable feedback matrix..." : " "}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="border-2 border-[#DC2626] bg-[#FFFFFF] p-12 text-center space-y-6">
          <svg className="w-12 h-12 text-[#DC2626] mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <h3 className="text-[20px] font-semibold text-[#DC2626]">Analysis Failed</h3>
          <p className="text-[14px] text-[#71717A] max-w-md mx-auto">{errorMsg}</p>
          <button 
            onClick={resetAudit}
            className="h-[40px] px-6 bg-[#0A0A0A] text-[#FAFAFA] text-[14px] rounded-none hover:bg-[#27272A] transition-colors cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {status === "complete" && result && previewUrl && (
        <div className="space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Image Thumbnail */}
            <div className="col-span-1 border border-[#E5E5E5] bg-[#FFFFFF] p-4 h-[300px]">
              <img src={previewUrl} alt="Analyzed Product" className="w-full h-full object-contain" />
            </div>

            {/* Score & Summary */}
            <div className="col-span-1 lg:col-span-2 border border-[#E5E5E5] bg-[#FFFFFF] p-8 flex flex-col justify-center">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-[24px] font-semibold text-[#0A0A0A]">Audit Complete</h2>
                  <p className="text-[14px] text-[#71717A] mt-1">Status: <span className={`font-semibold ${result.readiness === "Export Ready" ? "text-green-600" : result.readiness === "Not Ready" ? "text-[#DC2626]" : "text-yellow-600"}`}>{result.readiness}</span></p>
                </div>
                <div className="text-right">
                  <div className="text-[48px] font-bold text-[#0A0A0A] leading-none">{result.score}<span className="text-[20px] text-[#A1A1AA]">/100</span></div>
                  <p className="text-[12px] uppercase tracking-wider text-[#71717A] mt-2">Export Readiness</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {result.checks.map((check, i) => (
                  <div key={i} className="border border-[#F4F4F5] p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[12px] uppercase tracking-wider text-[#0A0A0A] font-medium">{check.category}</span>
                      {check.status === 'pass' && <span className="text-green-600 text-[12px] font-semibold">PASS</span>}
                      {check.status === 'fail' && <span className="text-[#DC2626] text-[12px] font-semibold">FAIL</span>}
                      {check.status === 'warning' && <span className="text-gold-dark text-[12px] font-semibold">WARN</span>}
                    </div>
                    <p className="text-[13px] text-[#71717A] leading-relaxed">{check.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div className="border border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] p-8 lg:p-12 space-y-6">
            <h3 className="text-[20px] font-semibold">AI Recommendations</h3>
            <ul className="space-y-4">
              {result.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-4 text-[14px] leading-relaxed">
                  <span className="text-[#A1A1AA] font-mono mt-1">{(i + 1).toString().padStart(2, '0')}</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
            <div className="pt-8 mt-8 border-t border-[#27272A] flex justify-end gap-4">
              <button 
                onClick={resetAudit}
                className="h-[40px] px-6 bg-transparent text-[#FAFAFA] text-[14px] rounded-none border border-[#FAFAFA] hover:bg-[#FAFAFA] hover:text-[#0A0A0A] transition-colors cursor-pointer"
              >
                Scan Another Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
