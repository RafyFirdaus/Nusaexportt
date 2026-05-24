"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/store/app-store";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  LayoutDashboard,
  Radar,
  ShieldCheck,
  Camera,
  MessageCircle,
  FileText,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { id: "scout-radar", label: "Scout Radar", icon: Radar, href: "/scout-radar" },
  { id: "trust-score", label: "Trust Score", icon: ShieldCheck, href: "/trust-score" },
  { id: "product-auditor", label: "Product Auditor", icon: Camera, href: "/product-auditor" },
  { id: "culture-coach", label: "Culture Coach", icon: MessageCircle, href: "/culture-coach" },
  { id: "invoice", label: "Proforma Invoice", icon: FileText, href: "/invoice" },
  { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
];

export function MobileSidebar() {
  const pathname = usePathname();
  const { mobileSidebarOpen, setMobileSidebarOpen } = useAppStore();

  return (
    <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
      <SheetContent side="left" className="w-[280px] p-0 bg-background">
        <SheetHeader className="h-16 flex items-center border-b border-border px-4">
          <SheetTitle className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center bg-foreground">
              <span className="text-caption font-bold text-background tracking-widest">
                E
              </span>
            </div>
            <div>
              <span className="text-body-sm font-semibold tracking-tight">
                Eksra
              </span>
              <span className="text-body-sm font-light text-gold ml-0.5">
                AI
              </span>
            </div>
          </SheetTitle>
        </SheetHeader>

        <nav className="px-3 py-4">
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={cn(
                      "flex h-10 items-center gap-3 px-3 text-body-sm transition-colors duration-150 cursor-pointer",
                      isActive
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
