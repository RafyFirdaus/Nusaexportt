"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/store/app-store";
import {
  LayoutDashboard,
  Radar,
  ShieldCheck,
  Camera,
  MessageCircle,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const navItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    id: "scout-radar",
    label: "Scout Radar",
    icon: Radar,
    href: "/scout-radar",
  },
  {
    id: "trust-score",
    label: "Trust Score",
    icon: ShieldCheck,
    href: "/trust-score",
  },
  {
    id: "product-auditor",
    label: "Product Auditor",
    icon: Camera,
    href: "/product-auditor",
  },
  {
    id: "culture-coach",
    label: "Culture Coach",
    icon: MessageCircle,
    href: "/culture-coach",
  },
  {
    id: "invoice",
    label: "Proforma Invoice",
    icon: FileText,
    href: "/invoice",
  },
];

const bottomNavItems = [
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    href: "/settings",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useAppStore();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-border bg-background transition-all duration-200",
        sidebarCollapsed ? "w-[68px]" : "w-[260px]"
      )}
    >
      {/* ── Brand ── */}
      <div className="flex h-16 items-center border-b border-border px-4">
        <Link href="/" className="flex items-center gap-3 cursor-pointer">
          <div className="flex h-8 w-8 items-center justify-center bg-foreground">
            <span className="text-caption font-bold text-background tracking-widest">
              E
            </span>
          </div>
          {!sidebarCollapsed && (
            <div className="animate-fade-in">
              <span className="text-body-sm font-semibold tracking-tight">
                Eksra
              </span>
              <span className="text-body-sm font-light text-gold ml-0.5">
                AI
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-1">
          {navItems.map((item, index) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            const linkContent = (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "group flex h-10 items-center gap-3 px-3 text-body-sm transition-colors duration-150 cursor-pointer",
                  isActive
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
                {!sidebarCollapsed && (
                  <span className="animate-fade-in truncate">{item.label}</span>
                )}
              </Link>
            );

            if (sidebarCollapsed) {
              return (
                <li key={item.id}>
                  <Tooltip delayDuration={200}>
                    <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                    <TooltipContent side="right" className="text-caption">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                </li>
              );
            }

            return <li key={item.id}>{linkContent}</li>;
          })}
        </ul>
      </nav>

      {/* ── Bottom Items ── */}
      <div className="border-t border-border px-3 py-3">
        {bottomNavItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          const linkContent = (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "flex h-10 items-center gap-3 px-3 text-body-sm transition-colors duration-150 cursor-pointer",
                isActive
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
              {!sidebarCollapsed && (
                <span className="animate-fade-in">{item.label}</span>
              )}
            </Link>
          );

          if (sidebarCollapsed) {
            return (
              <Tooltip key={item.id} delayDuration={200}>
                <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                <TooltipContent side="right" className="text-caption">
                  {item.label}
                </TooltipContent>
              </Tooltip>
            );
          }

          return <div key={item.id}>{linkContent}</div>;
        })}

        {/* ── Collapse Toggle ── */}
        <button
          onClick={toggleSidebar}
          className="mt-2 flex h-10 w-full items-center gap-3 px-3 text-body-sm text-muted-foreground transition-colors duration-150 cursor-pointer hover:bg-accent hover:text-foreground"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
          ) : (
            <>
              <ChevronLeft className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
              <span className="animate-fade-in">Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
