"use client";

import {
  Radar,
  ShieldCheck,
  TrendingUp,
  Globe,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const stats = [
  {
    label: "Buyer Leads Found",
    value: "247",
    change: "+12.4%",
    trend: "up" as const,
    icon: Radar,
    description: "via Scout Radar",
  },
  {
    label: "Avg. Trust Score",
    value: "87.3",
    change: "+2.1",
    trend: "up" as const,
    icon: ShieldCheck,
    description: "from 85.2 last month",
  },
  {
    label: "Export Growth",
    value: "34%",
    change: "+8.7%",
    trend: "up" as const,
    icon: TrendingUp,
    description: "quarterly increase",
  },
  {
    label: "Active Markets",
    value: "12",
    change: "-1",
    trend: "down" as const,
    icon: Globe,
    description: "countries reached",
  },
];

const recentActivity = [
  {
    id: 1,
    action: "Buyer lead verified",
    target: "Müller GmbH, Berlin",
    time: "2 min ago",
    status: "verified",
  },
  {
    id: 2,
    action: "Product audit passed",
    target: "Batik Collection #47",
    time: "15 min ago",
    status: "passed",
  },
  {
    id: 3,
    action: "Invoice generated",
    target: "PI-2026-0034",
    time: "1 hr ago",
    status: "completed",
  },
  {
    id: 4,
    action: "Culture tip sent",
    target: "Japan market negotiation",
    time: "3 hr ago",
    status: "info",
  },
  {
    id: 5,
    action: "New lead scouted",
    target: "Seoul Trade Co., KR",
    time: "5 hr ago",
    status: "new",
  },
];

const statusMap: Record<string, string> = {
  verified: "bg-foreground text-background",
  passed: "bg-foreground text-background",
  completed: "bg-foreground text-background",
  info: "bg-accent text-muted-foreground",
  new: "border border-foreground text-foreground bg-transparent",
};

export function DashboardContent() {
  return (
    <div className="space-y-8 p-6 lg:p-8">
      {/* ── Page Header ── */}
      <div className="space-y-1">
        <h1 className="text-h2">Dashboard</h1>
        <p className="text-body-sm text-muted-foreground">
          Your export activity overview
        </p>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="group border border-border bg-card p-5 transition-colors duration-150 hover:border-foreground cursor-pointer animate-fade-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-caption text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </span>
                <Icon
                  className="h-4 w-4 text-muted-foreground"
                  strokeWidth={1.5}
                />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-h2 font-bold">{stat.value}</span>
                <span
                  className={`flex items-center gap-0.5 text-caption font-medium ${
                    stat.trend === "up"
                      ? "text-[#16A34A]"
                      : "text-[#DC2626]"
                  }`}
                >
                  {stat.trend === "up" ? (
                    <ArrowUpRight className="h-3 w-3" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" />
                  )}
                  {stat.change}
                </span>
              </div>
              <p className="text-caption text-muted-foreground mt-1">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* ── Content Grid ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ── Map Preview placeholder ── */}
        <div className="lg:col-span-2 border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-h3">Scout Radar Preview</h2>
            <Badge
              variant="outline"
              className="text-caption cursor-pointer hover:bg-foreground hover:text-background transition-colors duration-150"
            >
              Open Map
            </Badge>
          </div>
          <div className="h-[300px] bg-accent flex items-center justify-center border border-border">
            <div className="text-center space-y-2">
              <Globe className="h-8 w-8 mx-auto text-muted-foreground" strokeWidth={1} />
              <p className="text-body-sm text-muted-foreground">
                Interactive map will load here
              </p>
              <p className="text-caption text-muted-foreground">
                Phase 3 — Scout Radar
              </p>
            </div>
          </div>
        </div>

        {/* ── Recent Activity ── */}
        <div className="border border-border bg-card">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-h3">Recent Activity</h2>
          </div>
          <div className="divide-y divide-border">
            {recentActivity.map((item, i) => (
              <div
                key={item.id}
                className="flex items-center gap-3 px-5 py-3 hover:bg-accent transition-colors duration-150 cursor-pointer animate-fade-in"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-body-sm font-medium truncate">
                    {item.action}
                  </p>
                  <p className="text-caption text-muted-foreground truncate">
                    {item.target}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <Badge className={statusMap[item.status] + " text-[10px] uppercase tracking-wider"}>
                    {item.status}
                  </Badge>
                  <span className="text-mono text-muted-foreground">
                    {item.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
