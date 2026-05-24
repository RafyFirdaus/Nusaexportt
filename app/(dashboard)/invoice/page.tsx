"use client";

import { useState } from "react";

interface InvoiceData {
  buyerName: string;
  item: string;
  qty: number;
  unit: string;
  price: number;
  incoterm: string;
}

export default function InvoicePage() {
  const [source, setSource] = useState<"dictation" | "chat">("dictation");
  const [inputText, setInputText] = useState("We agreed to sell 500 kg of Organic Arabica Coffee to Hans Müller from Hamburg Coffee Importers. Price is 8 USD per kg. The shipping term is FOB Tanjung Priok port. Please prepare the invoice.");
  
  const [status, setStatus] = useState<"idle" | "extracting" | "complete">("idle");
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);

  const handleExtract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText) return;
    
    setStatus("extracting");
    
    // Simulate Gemini NER (Named Entity Recognition) Extraction
    setTimeout(() => {
      setStatus("complete");
      setInvoiceData({
        buyerName: "Hans Müller (Hamburg Coffee Importers)",
        item: "Organic Arabica Coffee",
        qty: 500,
        unit: "kg",
        price: 8,
        incoterm: "FOB Tanjung Priok"
      });
    }, 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] w-full overflow-hidden border-t border-[#E5E5E5] print:h-auto print:overflow-visible print:block print:border-none">
      {/* Left Panel - Input / Extraction */}
      <div className="w-full lg:w-[480px] shrink-0 border-r border-[#E5E5E5] bg-[#FAFAFA] flex flex-col overflow-y-auto print:hidden">
        <div className="p-8 border-b border-[#E5E5E5] bg-[#FFFFFF]">
          <h1 className="text-[28px] font-bold text-[#0A0A0A] leading-tight mb-2">Administrative Closer</h1>
          <p className="text-[14px] text-[#71717A] leading-relaxed">
            Convert voice notes or chat logs directly into banking-ready Proforma Invoices using Gemini NER.
          </p>
        </div>

        <div className="p-8 space-y-6">
          <div className="flex border border-[#E5E5E5] bg-[#FFFFFF]">
            <button 
              onClick={() => setSource("dictation")}
              className={`flex-1 py-3 text-[13px] font-semibold uppercase tracking-wider transition-colors ${source === "dictation" ? "bg-[#0A0A0A] text-[#FAFAFA]" : "text-[#71717A] hover:text-[#0A0A0A]"}`}
            >
              Voice Note
            </button>
            <button 
              onClick={() => setSource("chat")}
              className={`flex-1 py-3 text-[13px] font-semibold uppercase tracking-wider transition-colors ${source === "chat" ? "bg-[#0A0A0A] text-[#FAFAFA]" : "text-[#71717A] hover:text-[#0A0A0A]"}`}
            >
              Chat Logs
            </button>
          </div>

          <form onSubmit={handleExtract} className="space-y-4">
            <label className="text-[12px] uppercase tracking-wider text-[#71717A] block font-medium">
              {source === "dictation" ? "Dictation Transcript" : "Select Chat Log"}
            </label>
            
            {source === "dictation" ? (
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                rows={6}
                className="w-full p-4 border border-[#D4D4D8] text-[14px] leading-relaxed text-[#0A0A0A] bg-[#FFFFFF] focus:outline-none focus:border-[#0A0A0A] resize-none transition-colors"
                placeholder="Speak or type deal terms here..."
              />
            ) : (
              <div className="border border-[#0A0A0A] p-4 bg-[#FFFFFF] text-[14px] text-[#0A0A0A] italic">
                "Hans Müller: Let's do 500kg of the Arabica. I can pay $8/kg. Can we do FOB Tanjung Priok?"
              </div>
            )}

            <button 
              type="submit"
              disabled={status === "extracting"}
              className="w-full h-[48px] bg-[#0A0A0A] text-[#FAFAFA] text-[14px] font-medium rounded-none border border-transparent hover:bg-transparent hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {status === "extracting" ? (
                <span className="animate-pulse">Extracting Entities with Gemini...</span>
              ) : (
                "Generate Proforma Invoice"
              )}
            </button>
          </form>

          {status === "extracting" && (
            <div className="bg-[#0A0A0A] text-[#FAFAFA] p-4 font-mono text-[12px] space-y-2">
              <p className="text-[#A1A1AA]"> Initializing Gemini NER model...</p>
              <p className="text-[#A1A1AA]"> Locating QUANTITY and PRICE entities...</p>
              <p className="text-[#16A34A]"> Found: 500 kg @ $8/kg</p>
              <p className="text-[#A1A1AA]"> Verifying INCOTERMS...</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Panel - Invoice Preview */}
      <div className="flex-1 bg-[#E5E5E5] p-8 lg:p-12 overflow-y-auto flex justify-center print:p-0 print:bg-white print:block print:overflow-visible">
        {status === "complete" && invoiceData ? (
          <div className="bg-[#FFFFFF] w-full max-w-[800px] shadow-sm border border-[#D4D4D8] print:shadow-none print:border-none p-12 space-y-12 relative print:max-w-none print:w-full print:p-0">
            
            <div className="flex justify-between items-start border-b border-[#0A0A0A] pb-8">
              <div>
                <h2 className="text-[32px] font-bold text-[#0A0A0A] tracking-tight mb-1">PROFORMA INVOICE</h2>
                <p className="text-[14px] text-[#71717A] font-mono">INV-{new Date().getFullYear()}-001</p>
              </div>
              <div className="text-right text-[12px] text-[#71717A] space-y-1">
                <p className="font-bold text-[#0A0A0A] text-[14px]">CV Nusantara Beans</p>
                <p>Jl. Jend. Sudirman No. 1</p>
                <p>Jakarta, Indonesia 10220</p>
              </div>
            </div>

            <div className="flex justify-between items-start">
              <div className="text-[13px] text-[#0A0A0A] space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-[#71717A] mb-2 font-bold">Bill To</p>
                <p className="font-bold">{invoiceData.buyerName}</p>
                <p>Hamburg, Germany</p>
              </div>
              <div className="text-[13px] text-[#0A0A0A] space-y-1 text-right">
                <p className="text-[10px] uppercase tracking-wider text-[#71717A] mb-2 font-bold">Details</p>
                <p><span className="text-[#71717A]">Date:</span> {new Date().toLocaleDateString()}</p>
                <p><span className="text-[#71717A]">Incoterms:</span> <span className="font-bold">{invoiceData.incoterm}</span></p>
              </div>
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#0A0A0A]">
                  <th className="py-3 text-[12px] uppercase tracking-wider text-[#0A0A0A] font-bold">Description</th>
                  <th className="py-3 text-[12px] uppercase tracking-wider text-[#0A0A0A] font-bold text-center">Qty</th>
                  <th className="py-3 text-[12px] uppercase tracking-wider text-[#0A0A0A] font-bold text-right">Unit Price</th>
                  <th className="py-3 text-[12px] uppercase tracking-wider text-[#0A0A0A] font-bold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="text-[14px] text-[#0A0A0A]">
                <tr className="border-b border-[#E5E5E5]">
                  <td className="py-4">{invoiceData.item}</td>
                  <td className="py-4 text-center">{invoiceData.qty} {invoiceData.unit}</td>
                  <td className="py-4 text-right">${invoiceData.price.toFixed(2)}</td>
                  <td className="py-4 text-right font-medium">${(invoiceData.qty * invoiceData.price).toLocaleString('en-US', {minimumFractionDigits: 2})}</td>
                </tr>
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-[300px] space-y-3">
                <div className="flex justify-between text-[14px] text-[#71717A]">
                  <span>Subtotal</span>
                  <span>${(invoiceData.qty * invoiceData.price).toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between text-[18px] font-bold text-[#0A0A0A] border-t border-[#0A0A0A] pt-3">
                  <span>TOTAL (USD)</span>
                  <span>${(invoiceData.qty * invoiceData.price).toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                </div>
              </div>
            </div>

            <div className="pt-12 border-t border-[#E5E5E5] flex justify-between items-center print:hidden">
              <p className="text-[12px] text-[#16A34A] font-medium flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#16A34A] block"></span>
                Banking-Ready Format
              </p>
              <button 
                onClick={handlePrint}
                className="h-[40px] px-6 bg-[#0A0A0A] text-[#FAFAFA] text-[13px] font-medium rounded-none hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                Download PDF
              </button>
            </div>
            
          </div>
        ) : (
          <div className="flex items-center justify-center w-full h-full text-[14px] text-[#A1A1AA] uppercase tracking-widest print:hidden">
            Awaiting Extraction
          </div>
        )}
      </div>
    </div>
  );
}
