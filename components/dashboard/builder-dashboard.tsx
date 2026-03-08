"use client";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { StatsCard } from "./stats-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ProblemFeed } from "@/components/problems/problem-feed";

interface BuilderDashboardProps {
  convexUser: { _id: string };
}

export function BuilderDashboard({ convexUser }: BuilderDashboardProps) {
  const analytics = useQuery(api.analytics.getAnalytics, {
    userId: convexUser._id as any,
    role: "builder",
  });

  if (analytics === undefined) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-lg" />
      </div>
    );
  }

  const a = analytics as {
    availableProblems: number;
    myClaims: number;
    completedSolutions: number;
    totalEarned: number;
  };

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-semibold text-[#f1f5f9]">Overview</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Available Problems" value={a.availableProblems} />
        <StatsCard title="My Claims" value={a.myClaims} />
        <StatsCard title="Completed" value={a.completedSolutions} />
        <StatsCard title="Total Earned" value={`$${a.totalEarned}`} />
      </div>
      <div>
        <h3 className="mb-4 text-lg font-medium text-[#f1f5f9]">
          Browse Problems
        </h3>
        <ProblemFeed />
      </div>
    </div>
  );
}
