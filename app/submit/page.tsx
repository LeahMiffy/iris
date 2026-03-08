"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import { AppLayout } from "@/components/layout/app-layout";
import { SubmitProblemDialog } from "@/components/problems/submit-problem-dialog";
import { TailoredRequestDialog } from "@/components/problems/tailored-request-dialog";

export default function SubmitPage() {
  const router = useRouter();
  const { convexUser, isLoaded } = useCurrentUser();

  useEffect(() => {
    if (!isLoaded) return;
    if (!convexUser) {
      router.replace("/onboarding");
      return;
    }
    if (convexUser.role !== "business") {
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

  if (convexUser.role !== "business") {
    return null;
  }

  return (
    <AppLayout title="Submit Problem">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="rounded-lg border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold text-[#f1f5f9]">Standard problem</h2>
          <p className="mt-2 text-sm text-[#94a3b8]">
            Submit a single problem with title, description, and budget.
          </p>
          <div className="mt-4">
            <SubmitProblemDialog />
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold text-[#f1f5f9]">Tailored request</h2>
          <p className="mt-2 text-sm text-[#94a3b8]">
            Describe what you need in detail. We&apos;ll split it into 3 sub-problems with budgets.
          </p>
          <div className="mt-4">
            <TailoredRequestDialog />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
