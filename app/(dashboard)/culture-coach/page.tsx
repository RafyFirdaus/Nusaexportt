"use client";

import { useState, useEffect } from "react";
import { getCultureCoachTip } from "@/app/actions/ai";

interface Message {
  id: string;
  sender: "me" | "buyer";
  text: string;
  time: string;
}

const mockChats = [
  {
    id: "c1",
    buyerName: "Hans Müller",
    company: "Hamburg Coffee Importers",
    country: "Germany",
    flag: "🇩🇪",
    status: "online",
    messages: [
      { id: "m1", sender: "buyer", text: "Hello, I am reviewing your organic arabica samples. The quality is acceptable.", time: "10:00" },
      { id: "m2", sender: "me", text: "Thank you Mr. Müller! We are very happy you like it. We hope to do business with you soon!", time: "10:05" },
      { id: "m3", sender: "buyer", text: "What is your maximum production capacity per month in metric tons?", time: "10:10" },
    ] as Message[]
  },
  {
    id: "c2",
    buyerName: "Yuki Tanaka",
    company: "Tokyo Roasters Co.",
    country: "Japan",
    flag: "🇯🇵",
    status: "offline",
    messages: [
      { id: "m1", sender: "buyer", text: "Greetings. We are interested in establishing a long-term partnership.", time: "Yesterday" }
    ] as Message[]
  }
];

export default function CultureCoachPage() {
  const [activeChat, setActiveChat] = useState(mockChats[0]);
  const [inputText, setInputText] = useState("");
  const [debouncedText, setDebouncedText] = useState("");
  const [messages, setMessages] = useState<Message[]>(mockChats[0].messages);
  const [coachTip, setCoachTip] = useState<string | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);

  // Synchronize inputText to debouncedText with a 1-second delay
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedText(inputText);
    }, 1000);

    return () => clearTimeout(handler);
  }, [inputText]);

  // Fetch Culture Coach tip whenever debouncedText changes
  useEffect(() => {
    if (debouncedText.trim().length < 5) {
      setCoachTip(null);
      setCoachLoading(false);
      return;
    }

    let isSubscribed = true;
    setCoachLoading(true);

    const fetchTip = async () => {
      try {
        const result = await getCultureCoachTip(activeChat.country, debouncedText);
        if (!isSubscribed) return;

        if (result.success && result.tip) {
          if (result.tip.toLowerCase().includes("looks good")) {
            setCoachTip(null);
          } else {
            setCoachTip(result.tip);
          }
        } else {
          setCoachTip(null);
        }
      } catch {
        if (!isSubscribed) return;
        setCoachTip(null);
      } finally {
        if (isSubscribed) {
          setCoachLoading(false);
        }
      }
    };

    fetchTip();

    return () => {
      isSubscribed = false; // Prevent race conditions
    };
  }, [debouncedText, activeChat.country]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: Message = {
      id: Date.now().toString(),
      sender: "me",
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages([...messages, newMsg]);
    setInputText("");
    setDebouncedText("");
    setCoachTip(null);
    setCoachLoading(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
  };

  return (
    <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden border-t border-[#E5E5E5] bg-[#FFFFFF]">
      
      {/* Left Sidebar - Chat List */}
      <div className="w-[320px] shrink-0 border-r border-[#E5E5E5] bg-[#FAFAFA] flex flex-col">
        <div className="p-6 border-b border-[#E5E5E5] bg-[#FFFFFF]">
          <h2 className="text-[20px] font-semibold text-[#0A0A0A]">Active Inquiries</h2>
          <p className="text-[12px] text-[#71717A] mt-1">Global Trade Network</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {mockChats.map((chat) => (
            <div 
              key={chat.id}
              onClick={() => {
                setActiveChat(chat);
                setMessages(chat.messages);
                setCoachTip(null);
                setCoachLoading(false);
                setInputText("");
              }}
              className={`p-6 border-b border-[#E5E5E5] cursor-pointer transition-colors ${
                activeChat.id === chat.id ? "bg-[#FFFFFF] border-l-4 border-l-[#0A0A0A]" : "hover:bg-[#FFFFFF]"
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-[14px] font-semibold text-[#0A0A0A]">{chat.buyerName}</span>
                <span className="text-[12px]">{chat.flag}</span>
              </div>
              <p className="text-[12px] text-[#71717A] truncate">{chat.company}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Center - Chat Interface */}
      <div className="flex-1 flex flex-col bg-[#FFFFFF] relative">
        {/* Chat Header */}
        <div className="p-6 border-b border-[#E5E5E5] flex justify-between items-center bg-[#FFFFFF]">
          <div>
            <h3 className="text-[18px] font-semibold text-[#0A0A0A]">{activeChat.buyerName}</h3>
            <p className="text-[12px] text-[#71717A]">{activeChat.company} • {activeChat.country}</p>
          </div>
          <div className="text-[12px] uppercase tracking-wider font-semibold border border-[#0A0A0A] px-3 py-1 text-[#0A0A0A]">
            Auto-Translation: Active
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#FAFAFA]">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col max-w-[70%] ${msg.sender === "me" ? "ml-auto items-end" : "mr-auto items-start"}`}>
              <span className="text-[10px] text-[#A1A1AA] mb-1 uppercase tracking-wider">{msg.sender === "me" ? "You" : activeChat.buyerName} • {msg.time}</span>
              <div className={`p-4 text-[14px] leading-relaxed ${
                msg.sender === "me" 
                  ? "bg-[#0A0A0A] text-[#FAFAFA] rounded-none border border-[#0A0A0A]" 
                  : "bg-[#FFFFFF] text-[#0A0A0A] rounded-none border border-[#E5E5E5]"
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-[#E5E5E5] bg-[#FFFFFF]">
          {coachLoading && (
            <div className="mb-4 p-3 border border-[#D4D4D8] bg-[#FAFAFA] text-[13px] text-[#71717A] flex items-center gap-3">
              <span className="inline-block w-4 h-4 border-2 border-[#0A0A0A] border-t-transparent rounded-full animate-spin"></span>
              Culture Coach is analyzing your message...
            </div>
          )}
          {coachTip && !coachLoading && (
            <div className="mb-4 p-4 border border-gold bg-[#FEFCE8] text-gold-dark text-[13px] flex items-start gap-3">
              <span className="text-[16px]">💡</span>
              <div>
                <strong className="block uppercase tracking-wider text-[11px] mb-1">Culture Coach Alert</strong>
                {coachTip}
              </div>
            </div>
          )}
          <form onSubmit={handleSend} className="flex gap-4">
            <input 
              value={inputText}
              onChange={handleInputChange}
              placeholder="Type your message..."
              className="flex-1 h-[48px] px-4 border border-[#D4D4D8] bg-[#FFFFFF] text-[14px] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] transition-colors rounded-none"
            />
            <button 
              type="submit"
              disabled={!inputText.trim()}
              className="h-[48px] px-8 bg-[#0A0A0A] text-[#FAFAFA] text-[14px] font-medium rounded-none border border-transparent hover:bg-transparent hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors disabled:opacity-50 cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Right Sidebar - AI Culture Coach Profile */}
      <div className="w-[320px] shrink-0 border-l border-[#E5E5E5] bg-[#FFFFFF] flex flex-col">
        <div className="p-6 border-b border-[#E5E5E5] bg-[#0A0A0A] text-[#FAFAFA]">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[20px]">🧠</span>
            <h2 className="text-[18px] font-semibold">Culture Coach</h2>
          </div>
          <p className="text-[12px] text-[#A1A1AA]">Powered by Gemini 2.5 Flash</p>
        </div>

        <div className="p-6 space-y-8 overflow-y-auto">
          <div className="space-y-3">
            <h3 className="text-[12px] uppercase tracking-wider text-[#71717A] font-bold">Buyer Persona Profile</h3>
            <div className="border border-[#E5E5E5] p-4 text-[13px] text-[#0A0A0A] leading-relaxed">
              <p className="font-semibold mb-2">Region: {activeChat.country} {activeChat.flag}</p>
              {activeChat.country === "Germany" ? (
                <ul className="list-disc pl-4 space-y-1 text-[#71717A]">
                  <li>Highly values punctuality and data.</li>
                  <li>Prefers direct, factual communication over small talk.</li>
                  <li>Decision making is methodical and based on quality metrics.</li>
                </ul>
              ) : (
                <ul className="list-disc pl-4 space-y-1 text-[#71717A]">
                  <li>Highly values respect and harmony.</li>
                  <li>Prefers indirect communication.</li>
                  <li>Building trust takes time and consensus.</li>
                </ul>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-[12px] uppercase tracking-wider text-[#71717A] font-bold">Recommended Actions</h3>
            <div className="space-y-2">
              <button className="w-full text-left p-3 border border-[#E5E5E5] hover:border-[#0A0A0A] text-[13px] text-[#0A0A0A] transition-colors">
                Generate Technical Spec Sheet PDF
              </button>
              <button className="w-full text-left p-3 border border-[#E5E5E5] hover:border-[#0A0A0A] text-[13px] text-[#0A0A0A] transition-colors">
                Draft formal quotation
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
