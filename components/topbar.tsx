"use client";

import { useAppStore } from "@/store/app-store";
import { Bell, Search, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function Topbar() {
  const { sidebarCollapsed, setMobileSidebarOpen } = useAppStore();

  return (
    <header
      className={cn(
        "fixed top-0 right-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 backdrop-blur-sm px-6 transition-all duration-200",
        sidebarCollapsed ? "left-[68px]" : "left-[260px]",
        "max-lg:left-0"
      )}
    >
      {/* ── Left: Mobile Menu + Search ── */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setMobileSidebarOpen(true)}
          className="lg:hidden cursor-pointer text-muted-foreground hover:text-foreground transition-colors duration-150"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" strokeWidth={1.5} />
        </button>

        <div className="hidden sm:flex items-center gap-2 bg-accent px-3 py-2 w-[280px] cursor-pointer hover:bg-accent/80 transition-colors duration-150">
          <Search className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
          <span className="text-body-sm text-muted-foreground">
            Search...
          </span>
          <kbd className="ml-auto text-caption text-muted-foreground bg-background px-1.5 py-0.5 border border-border">
            /
          </kbd>
        </div>
      </div>

      {/* ── Right: Actions ── */}
      <div className="flex items-center gap-3">
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <span className="absolute top-2 right-2 h-2 w-2 bg-gold" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="text-caption">
            Notifications
          </TooltipContent>
        </Tooltip>

        <div className="h-6 w-px bg-border" />

        <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity duration-150">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-foreground text-background text-caption font-bold">
              EX
            </AvatarFallback>
          </Avatar>
          <div className="hidden sm:block">
            <p className="text-body-sm font-medium leading-none">MSME User</p>
            <p className="text-caption text-muted-foreground leading-none mt-0.5">
              eksra.demo
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
