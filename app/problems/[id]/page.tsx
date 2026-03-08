"use client";
import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/use-current-user";
import { AppLayout } from "@/components/layout/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ClaimButton } from "@/components/builder/claim-button";
import { SubmitSolutionDialog } from "@/components/builder/submit-solution-dialog";
import { useToast } from "@/hooks/use-toast";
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

export default function ProblemDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as Id<"problems"> | undefined;
  const { convexUser, isLoaded } = useCurrentUser();
  const problemData = useQuery(
    api.problems.getProblemById,
    id ? { id } : "skip"
  );
  const claim = useQuery(
    api.claims.getClaimByProblem,
    id ? { problemId: id } : "skip"
  );
  const solutions = useQuery(
    api.solutions.getSolutionsByProblem,
    id ? { problemId: id } : "skip"
  );
  const approveSolution = useMutation(api.solutions.approveSolution);
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoaded) return;
    if (!convexUser) {
      router.replace("/onboarding");
      return;
    }
  }, [isLoaded, convexUser, router]);

  if (!isLoaded || !convexUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0f1a]">
        <div className="text-[#94a3b8]">Loading...</div>
      </div>
    );
  }

  if (!id) {
    return (
      <AppLayout title="Problem">
        <p className="text-[#94a3b8]">Invalid problem.</p>
      </AppLayout>
    );
  }

  if (problemData === undefined) {
    return (
      <AppLayout title="Problem">
        <Skeleton className="h-64 w-full rounded-lg" />
      </AppLayout>
    );
  }

  if (!problemData) {
    return (
      <AppLayout title="Problem">
        <p className="text-[#94a3b8]">Problem not found.</p>
      </AppLayout>
    );
  }

  const problem = problemData as {
    _id: Id<"problems">;
    title: string;
    description: string;
    category: string;
    priority: string;
    budget: number;
    status: string;
    createdBy: Id<"users">;
    creator?: { name?: string; email: string };
  };

  const isOwner = convexUser._id === problem.createdBy;
  const isClaimer =
    claim?.builderId === convexUser._id;
  const hasSolution = solutions && solutions.length > 0;

  const handleApprove = async (solutionId: Id<"solutions">) => {
    try {
      await approveSolution({ solutionId });
      toast({
        title: "Solution approved",
        description: "Payment has been credited to the builder.",
        variant: "success",
      });
    } catch (err: any) {
      toast({
        title: "Failed to approve",
        description: err?.message ?? "Something went wrong.",
        variant: "destructive",
      });
    }
  };

  return (
    <AppLayout title={problem.title}>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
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
                  problem.status === "open"
                    ? "bg-[#10b981]/20 text-[#10b981]"
                    : problem.status === "claimed"
                    ? "bg-[#f59e0b]/20 text-[#f59e0b]"
                    : "bg-[#6366f1]/20 text-[#6366f1]"
                )}
              >
                {problem.status}
              </span>
            </div>
            <CardTitle className="text-2xl text-[#f1f5f9]">{problem.title}</CardTitle>
            <p className="text-3xl font-bold text-[#6366f1]">${problem.budget}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-[#94a3b8]">{problem.description}</p>
            {problem.creator && (
              <p className="text-sm text-[#94a3b8]">
                Posted by {problem.creator.name ?? problem.creator.email}
              </p>
            )}
            {convexUser.role === "builder" && problem.status === "open" && (
              <ClaimButton
                problemId={problem._id}
                problemBudget={problem.budget}
                isOpen={problem.status === "open"}
              />
            )}
            {convexUser.role === "builder" &&
              isClaimer &&
              problem.status === "claimed" &&
              !hasSolution && (
                <SubmitSolutionDialog problemId={problem._id} />
              )}
          </CardContent>
        </Card>
        {isOwner && solutions && solutions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Submitted solutions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {solutions.map((s: { _id: Id<"solutions">; content: string; approved: boolean }) => (
                <div
                  key={s._id}
                  className="rounded-lg border border-white/10 bg-white/5 p-4"
                >
                  <p className="whitespace-pre-wrap text-sm text-[#f1f5f9]">
                    {s.content}
                  </p>
                  {!s.approved && (
                    <Button
                      className="mt-3"
                      size="sm"
                      onClick={() => handleApprove(s._id)}
                    >
                      Approve solution
                    </Button>
                  )}
                  {s.approved && (
                    <span className="mt-2 inline-block text-xs text-[#10b981]">
                      Approved
                    </span>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
        <Link href="/problems">
          <Button variant="outline">← Back to problems</Button>
        </Link>
      </div>
    </AppLayout>
  );
}
