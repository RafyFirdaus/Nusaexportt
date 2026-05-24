"use client";

import { useAppStore } from "@/store/app-store";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { MobileSidebar } from "@/components/mobile-sidebar";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { sidebarCollapsed } = useAppStore();

  return (
    <div className="min-h-screen bg-background">
      {/* ── Desktop Sidebar ── */}
      <div className="hidden lg:block print:hidden">
        <Sidebar />
      </div>

      {/* ── Mobile Sidebar ── */}
      <div className="print:hidden">
        <MobileSidebar />
      </div>

      {/* ── Topbar ── */}
      <div className="print:hidden">
        <Topbar />
      </div>

      {/* ── Main Content ── */}
      <main
        className={cn(
          "pt-16 transition-all duration-200 print:pt-0 print:pl-0",
          sidebarCollapsed ? "lg:pl-[68px]" : "lg:pl-[260px]"
        )}
      >
        <div className="animate-fade-in">{children}</div>
      </main>
    </div>
  );
}
