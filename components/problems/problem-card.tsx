"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ClaimButton } from "@/components/builder/claim-button";
import { cn } from "@/lib/utils";

const categoryColors: Record<string, string> = {
  Design: "bg-purple-500/20 text-purple-300",
  Marketing: "bg-blue-500/20 text-blue-300",
  Development: "bg-green-500/20 text-green-300",
  Finance: "bg-amber-500/20 text-amber-300",
  Operations: "bg-slate-500/20 text-slate-300",
};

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

interface ProblemCardProps {
  problemId: Id<"problems">;
  showClaim?: boolean;
}

export function ProblemCard({ problemId, showClaim = false }: ProblemCardProps) {
  const problemData = useQuery(api.problems.getProblemById, { id: problemId });

  if (problemData === undefined) {
    return (
      <Card>
        <CardContent className="p-6">
          <Skeleton className="mb-2 h-6 w-3/4" />
          <Skeleton className="mb-4 h-4 w-full" />
          <Skeleton className="h-8 w-20" />
        </CardContent>
      </Card>
    );
  }

  if (!problemData) return null;

  const problem = problemData as {
    _id: Id<"problems">;
    title: string;
    description: string;
    category: string;
    priority: string;
    budget: number;
    status: string;
  };

  return (
    <Card className="transition-all hover:border-white/20 hover:shadow-lg">
      <CardContent className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <Link href={`/problems/${problem._id}`}>
              <h3 className="font-semibold text-[#f1f5f9] hover:text-[#6366f1]">
                {problem.title}
              </h3>
            </Link>
            <p className="mt-1 line-clamp-2 text-sm text-[#94a3b8]">
              {problem.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium",
                  categoryColors[problem.category] ?? "bg-white/10 text-[#94a3b8]"
                )}
              >
                {problem.category}
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium",
                  priorityColors[problem.priority] ?? "bg-white/10 text-[#94a3b8]"
                )}
              >
                {problem.priority}
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium",
                  statusColors[problem.status] ?? "bg-white/10 text-[#94a3b8]"
                )}
              >
                {problem.status}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <span className="text-xl font-bold text-[#6366f1]">${problem.budget}</span>
            {showClaim && problem.status === "open" && (
              <ClaimButton
                problemId={problem._id}
                problemBudget={problem.budget}
                isOpen={problem.status === "open"}
              />
            )}
            {!showClaim && (
              <Link href={`/problems/${problem._id}`}>
                <Button variant="outline" size="sm">
                  View
                </Button>
              </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
