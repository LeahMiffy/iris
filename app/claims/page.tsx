"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AppLayout } from "@/components/layout/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SubmitSolutionDialog } from "@/components/builder/submit-solution-dialog";
import { cn } from "@/lib/utils";

export default function ClaimsPage() {
  const router = useRouter();
  const { convexUser, isLoaded } = useCurrentUser();
  const claims = useQuery(
    api.claims.getMyClaims,
    convexUser?._id ? { builderId: convexUser._id } : "skip"
  );

  useEffect(() => {
    if (!isLoaded) return;
    if (!convexUser) {
      router.replace("/onboarding");
      return;
    }
    if (convexUser.role !== "builder") {
      router.replace("/dashboard");
    }
  }, [isLoaded, convexUser, router]);

  if (!isLoaded || !convexUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0f1a]">
        <div className="text-[#94a3b8]">Loading...</div>
      </div>
    );
  }

  if (convexUser.role !== "builder") {
    return null;
  }

  return (
    <AppLayout title="My Claims">
      <div className="space-y-6">
        {claims === undefined ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 rounded-lg" />
            ))}
          </div>
        ) : claims.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-white/5 p-12 text-center">
            <p className="text-[#94a3b8]">You haven&apos;t claimed any problems yet.</p>
            <Link href="/problems" className="mt-4 inline-block">
              <Button>Browse problems</Button>
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {claims.map((c: { _id: string; problemId: string; problem: { _id: string; title: string; status: string } }) => (
              <li key={c._id}>
                <Card>
                  <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <Link
                        href={`/problems/${c.problem._id}`}
                        className="font-semibold text-[#f1f5f9] hover:text-[#6366f1]"
                      >
                        {c.problem.title}
                      </Link>
                      <span
                        className={cn(
                          "ml-2 rounded-full px-2 py-0.5 text-xs font-medium",
                          c.problem.status === "claimed"
                            ? "bg-[#f59e0b]/20 text-[#f59e0b]"
                            : "bg-[#6366f1]/20 text-[#6366f1]"
                        )}
                      >
                        {c.problem.status}
                      </span>
                    </div>
                    {c.problem.status === "claimed" && (
                      <SubmitSolutionDialog problemId={c.problem._id as any} />
                    )}
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppLayout>
  );
}
