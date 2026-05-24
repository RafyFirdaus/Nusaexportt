"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/app-store";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const setUser = useAppStore((state) => state.setUser);

  const performLogin = (targetEmail: string) => {
    setError("");
    if (targetEmail === "seller@nusaexport.com") {
      setUser({ role: "msme", email: targetEmail });
      router.push("/dashboard");
    } else if (targetEmail === "buyer@global.com") {
      setUser({ role: "buyer", email: targetEmail });
      router.push("/marketplace");
    } else {
      setError("Invalid credentials. Try using the quick-fill buttons below.");
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }
    performLogin(email);
  };

  const loginAsMSME = () => {
    setEmail("seller@nusaexport.com");
    setPassword("password123");
    performLogin("seller@nusaexport.com");
  };

  const loginAsBuyer = () => {
    setEmail("buyer@global.com");
    setPassword("password123");
    performLogin("buyer@global.com");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-4 font-sans">
      <div className="w-full max-w-md border border-[#E5E5E5] bg-[#FFFFFF] p-12 shadow-none rounded-none">
        <div className="mb-12 text-left">
          <h1 className="text-[28px] font-semibold leading-[1.2] text-[#0A0A0A] tracking-tight">
            Eksra AI
          </h1>
          <p className="mt-2 text-[14px] text-[#71717A] leading-[1.6]">
            Sign in to access your Vexer Engine
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-[12px] uppercase tracking-wider text-[#71717A]"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-none border border-[#D4D4D8] bg-[#FFFFFF] px-4 h-[40px] text-[14px] text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:ring-0 focus:outline-none transition-colors duration-200"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-[12px] uppercase tracking-wider text-[#71717A]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-none border border-[#D4D4D8] bg-[#FFFFFF] px-4 h-[40px] text-[14px] text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:ring-0 focus:outline-none transition-colors duration-200"
                placeholder="Enter your password"
              />
            </div>
          </div>

          {error && (
            <div className="border border-[#DC2626] bg-[#FFFFFF] p-3 text-[14px] text-[#DC2626] rounded-none">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full h-[48px] bg-[#0A0A0A] text-[#FAFAFA] text-[16px] rounded-none border border-transparent hover:bg-transparent hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors duration-200 cursor-pointer"
          >
            Sign In
          </button>
        </form>

        <div className="relative mt-12 mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E5E5E5]"></div>
          </div>
          <div className="relative flex justify-center text-[12px]">
            <span className="bg-[#FFFFFF] px-4 text-[#A1A1AA] uppercase tracking-wider">
              Test Accounts
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4">
          <button
            type="button"
            className="w-full h-[40px] bg-transparent text-[#0A0A0A] text-[14px] rounded-none border border-[#D4D4D8] hover:border-[#0A0A0A] hover:bg-[#F4F4F5] transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2"
            onClick={loginAsMSME}
          >
            <span className="font-medium">Login as MSME</span>
            <span className="text-[#71717A]">(Seller)</span>
          </button>

          <button
            type="button"
            className="w-full h-[40px] bg-transparent text-[#0A0A0A] text-[14px] rounded-none border border-[#D4D4D8] hover:border-[#0A0A0A] hover:bg-[#F4F4F5] transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2"
            onClick={loginAsBuyer}
          >
            <span className="font-medium">Login as Global Buyer</span>
          </button>
        </div>
      </div>
    </div>
  );
}
