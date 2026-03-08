"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AppLayout } from "@/components/layout/app-layout";
import { BusinessDashboard } from "@/components/dashboard/business-dashboard";
import { BuilderDashboard } from "@/components/dashboard/builder-dashboard";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const convexUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user.id } : "skip"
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
    // Redirect effect will handle this case
    return null;
  }

  return (
    <AppLayout title="Dashboard">
      {convexUser.role === "business" && (
        <BusinessDashboard convexUser={convexUser} />
      )}
      {convexUser.role === "builder" && (
        <BuilderDashboard convexUser={convexUser} />
      )}
    </AppLayout>
  );
}
