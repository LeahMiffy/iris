"use client";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { StatsCard } from "./stats-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FolderOpen, PlusCircle } from "lucide-react";
import { SubmitProblemDialog } from "@/components/problems/submit-problem-dialog";
import { TailoredRequestDialog } from "@/components/problems/tailored-request-dialog";
import { cn } from "@/lib/utils";

interface BusinessDashboardProps {
  convexUser: { _id: string };
}

const priorityColors: Record<string, string> = {
  low: "bg-[#10b981]/20 text-[#10b981]",
  medium: "bg-[#f59e0b]/20 text-[#f59e0b]",
  high: "bg-[#ef4444]/20 text-[#ef4444]",
};

const statusColors: Record<string, string> = {
  open: "bg-[#10b981]/20 text-[#10b981]",
  claimed: "bg-[#f59e0b]/20 text-[#f59e0b]",
  completed: "bg-[#6366f1]/20 text-[#6366f1]",
};

export function BusinessDashboard({ convexUser }: BusinessDashboardProps) {
  const analytics = useQuery(
    api.analytics.getAnalytics,
    { userId: convexUser._id as any, role: "business" }
  );
  const myProblems = useQuery(
    api.problems.getMyProblems,
    { userId: convexUser._id as any }
  );

  if (analytics === undefined || myProblems === undefined) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-10 w-64 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
      </div>
    );
  }

  const a = analytics as {
    problemsSubmitted: number;
    openProblems: number;
    claimedProblems: number;
    completedProblems: number;
    totalSpent: number;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-[#f1f5f9]">Overview</h2>
        <div className="flex gap-2">
          <SubmitProblemDialog />
          <TailoredRequestDialog />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Problems Submitted"
          value={a.problemsSubmitted}
          icon={FolderOpen}
        />
        <StatsCard title="Open" value={a.openProblems} />
        <StatsCard title="Claimed" value={a.claimedProblems} />
        <StatsCard title="Completed" value={a.completedProblems} />
      </div>
      <StatsCard title="Total Spent" value={`$${a.totalSpent}`} />
      <Card>
        <CardHeader>
          <CardTitle>My Problems</CardTitle>
        </CardHeader>
        <CardContent>
          {myProblems.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#94a3b8]">
              You haven&apos;t submitted any problems yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {myProblems.map(
                (p: {
                  _id: string;
                  title: string;
                  category: string;
                  priority: "low" | "medium" | "high";
                  status: "open" | "claimed" | "completed";
                  budget: number;
                }) => (
                  <li
                    key={p._id}
                    className="flex items-center justify-between rounded-lg border border-white/10 p-3"
                  >
                    <div>
                      <p className="font-medium text-[#f1f5f9]">{p.title}</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[#94a3b8]">
                          {p.category}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-medium",
                            priorityColors[p.priority] ?? "bg-white/10 text-[#94a3b8]"
                          )}
                        >
                          {p.priority}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-medium",
                            statusColors[p.status] ?? "bg-white/10 text-[#94a3b8]"
                          )}
                        >
                          {p.status}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-[#6366f1]">
                        ${p.budget}
                      </p>
                    </div>
                  </li>
                )
              )}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
