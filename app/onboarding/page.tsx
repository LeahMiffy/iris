"use client";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function OnboardingPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const syncUser = useMutation(api.users.syncUser);
  const [role, setRole] = useState<"business" | "builder" | null>(null);
  const [certified, setCertified] = useState(false);
  const [loading, setLoading] = useState(false);

  const convexUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user.id } : "skip"
  );

  useEffect(() => {
    if (!isLoaded || !user) return;
    if (convexUser === undefined) return;
    if (convexUser && convexUser.role) {
      router.replace("/dashboard");
    }
  }, [isLoaded, user, convexUser, router]);

  const handleSubmit = async () => {
    if (!role || !user) return;
    setLoading(true);
    try {
      await syncUser({
        clerkId: user.id,
        email: user.primaryEmailAddress?.emailAddress ?? "",
        name: user.fullName ?? undefined,
        role,
        certified: role === "builder" ? certified : false,
        enterprise: false,
      });
      router.push("/dashboard");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Wait until Clerk and Convex have loaded
  if (!isLoaded || !user || convexUser === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0f1a]">
        <div className="text-[#94a3b8]">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0f1a] p-6">
      <div className="w-full max-w-4xl">
        <h1 className="mb-8 text-center text-2xl font-semibold text-[#f1f5f9]">
          Choose your role
        </h1>
        <div className="grid gap-6 sm:grid-cols-2">
          <Card
            className={cn(
              "cursor-pointer transition-all hover:border-[#6366f1]/50",
              role === "business" && "ring-2 ring-[#6366f1]"
            )}
            onClick={() => setRole("business")}
          >
            <CardContent className="p-8">
              <h2 className="text-xl font-semibold text-[#f1f5f9]">
                I&apos;m a Business
              </h2>
              <p className="mt-2 text-[#94a3b8]">
                Post problems, find solutions, beat competitors.
              </p>
            </CardContent>
          </Card>
          <Card
            className={cn(
              "cursor-pointer transition-all hover:border-[#6366f1]/50",
              role === "builder" && "ring-2 ring-[#6366f1]"
            )}
            onClick={() => setRole("builder")}
          >
            <CardContent className="p-8">
              <h2 className="text-xl font-semibold text-[#f1f5f9]">
                I&apos;m a Builder
              </h2>
              <p className="mt-2 text-[#94a3b8]">
                Claim problems, build solutions, get paid.
              </p>
            </CardContent>
          </Card>
        </div>
        {role === "builder" && (
          <div className="mt-6 rounded-lg border border-white/10 bg-white/5 p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={certified}
                onChange={(e) => setCertified(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-white/20 bg-white/5 text-[#6366f1] focus:ring-[#6366f1]"
              />
              <span className="text-sm text-[#94a3b8]">
                I am certified (required to claim problems over $1000).
              </span>
            </label>
          </div>
        )}
        <div className="mt-8 flex justify-center">
          <Button
            onClick={handleSubmit}
            disabled={!role || loading}
          >
            {loading ? "Saving…" : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}
