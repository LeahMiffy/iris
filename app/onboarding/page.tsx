"use client";
import { useState, useEffect } from "react";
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
    if (convexUser && convexUser.role) {
      router.replace("/dashboard");
    }
  }, [convexUser, router]);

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

  if (!isLoaded || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0f1a]">
        <div className="text-[#94a3b8]">Loading...</div>
      </div>
    );
  }
  return (
    <div className="flex min-h-screen bg-[#0a0f1e]">
      {/* Left visual panel */}
      <div className="w-2/5 p-12">
        <div className="text-2xl font-bold">Iris</div>
        <div className="mt-20">
          <h1 className="text-4xl font-extrabold text-[#f1f5f9]">Welcome to Iris</h1>
          <p className="mt-4 text-[#94a3b8] max-w-sm">
            Select the role that best describes you. You can update this later in your profile.
          </p>
        </div>
      </div>

      {/* Right: role cards */}
      <div className="w-3/5 flex items-center justify-center p-12">
        <div className="w-full max-w-4xl">
          <h2 className="mb-8 text-center text-2xl font-semibold text-[#f1f5f9]">
            Choose your role
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            <Card
              className={cn(
                "cursor-pointer transition-all hover:border-[#6366f1]/50 rounded-xl border border-white/10 bg-white/5",
                role === "business" && "ring-2 ring-[#6366f1]"
              )}
              onClick={() => setRole("business")}
            >
              <CardContent className="p-8">
                <h3 className="text-xl font-semibold text-[#f1f5f9]">I&apos;m a Business</h3>
                <p className="mt-2 text-[#94a3b8]">Post problems, find solutions, beat competitors.</p>
              </CardContent>
            </Card>

            <Card
              className={cn(
                "cursor-pointer transition-all hover:border-[#6366f1]/50 rounded-xl border border-white/10 bg-white/5",
                role === "builder" && "ring-2 ring-[#6366f1]"
              )}
              onClick={() => setRole("builder")}
            >
              <CardContent className="p-8">
                <h3 className="text-xl font-semibold text-[#f1f5f9]">I&apos;m a Builder</h3>
                <p className="mt-2 text-[#94a3b8]">Claim problems, build solutions, get paid.</p>
                {role === "builder" && (
                  <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={certified}
                        onChange={(e) => setCertified(e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-white/20 bg-white/5 text-[#6366f1] focus:ring-[#6366f1]"
                      />
                      <span className="text-sm text-[#94a3b8]">I am certified (required to claim problems over $1000).</span>
                    </label>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="mt-8 flex justify-center">
            <Button onClick={handleSubmit} disabled={!role || loading}>
              {loading ? "Saving…" : "Continue"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}