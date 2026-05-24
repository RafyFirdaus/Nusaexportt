import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/skeletons";
import { DashboardContent } from "./dashboard-content";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard — Eksra AI",
  description: "Overview of your export activities, trust scores, and buyer insights.",
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
