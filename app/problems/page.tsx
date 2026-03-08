"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AppLayout } from "@/components/layout/app-layout";
import { ProblemFeed } from "@/components/problems/problem-feed";
import { SubmitProblemDialog } from "@/components/problems/submit-problem-dialog";
import { TailoredRequestDialog } from "@/components/problems/tailored-request-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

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

export default function ProblemsPage() {
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const convexUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user.id } : "skip"
  );
  const myProblems = useQuery(
    api.problems.getMyProblems,
    convexUser && convexUser.role === "business"
      ? { userId: convexUser._id as any }
      : "skip"
  );

  useEffect(() => {
    if (!isLoaded) return;
    if (!user) {
      router.replace("/sign-in");
      return;
    }
    if (convexUser === null) {
      router.replace("/onboarding");
    }
  }, [isLoaded, user, convexUser, router]);

  if (!isLoaded || !user || convexUser === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0f1a]">
        <div className="text-[#94a3b8]">Loading...</div>
      </div>
    );
  }

  if (!convexUser) {
    return null;
  }

  const isBusiness = convexUser.role === "business";

  return (
    <AppLayout title={isBusiness ? "My Problems" : "Browse Problems"}>
      {isBusiness ? (
        <div className="space-y-6">
          <div className="flex justify-end gap-2">
            <SubmitProblemDialog />
            <TailoredRequestDialog />
          </div>
          {myProblems === undefined ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-40 rounded-lg" />
              ))}
            </div>
          ) : myProblems.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-white/5 p-12 text-center">
              <p className="text-[#94a3b8]">No problems yet.</p>
            </div>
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
        </div>
      ) : (
        <ProblemFeed />
      )}
    </AppLayout>
  );
}
