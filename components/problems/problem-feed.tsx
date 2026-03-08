"use client";
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ProblemCard } from "./problem-card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Filter = "new" | "trending" | "highValue";

export function ProblemFeed() {
  const [filter, setFilter] = useState<Filter>("new");
  const problems = useQuery(api.problems.getProblems, { filter });

  const tabs: { value: Filter; label: string }[] = [
    { value: "new", label: "New" },
    { value: "trending", label: "Trending" },
    { value: "highValue", label: "High Value" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-white/10">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilter(tab.value)}
            className={cn(
              "border-b-2 px-4 py-2 text-sm font-medium transition-colors",
              filter === tab.value
                ? "border-[#6366f1] text-[#6366f1]"
                : "border-transparent text-[#94a3b8] hover:text-[#f1f5f9]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {problems === undefined ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-40 rounded-lg" />
          ))}
        </div>
      ) : problems.length === 0 ? (
        <div className="rounded-lg border border-white/10 bg-white/5 p-12 text-center">
          <p className="text-[#94a3b8]">No open problems match this filter.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {problems.map((p: { _id: string }) => (
            <ProblemCard key={p._id} problemId={p._id as import("@/convex/_generated/dataModel").Id<"problems">} showClaim />
          ))}
        </div>
      )}
    </div>
  );
}
