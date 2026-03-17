"use client";
import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const steps = [
  { number: 1, label: "Sign up your account" },
  { number: 2, label: "Set up your workspace" },
  { number: 3, label: "Set up your profile" },
];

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
    <div className="flex min-h-screen bg-[#0a0f1a]">
      {/* Left panel - purple gradient glow + step indicators */}
      <div className="relative hidden w-[45%] flex-col justify-between overflow-hidden p-12 lg:flex">
        {/* Purple gradient glow */}
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[520px] -translate-x-1/2 rounded-full bg-purple-600/40 blur-[120px]" />
        <div className="pointer-events-none absolute -top-16 left-1/3 h-[300px] w-[400px] -translate-x-1/2 rounded-full bg-violet-500/25 blur-[100px]" />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xl font-bold text-white">
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-white/30">
              <div className="h-2.5 w-2.5 rounded-full bg-white" />
            </div>
            Iris
          </div>
        </div>

        {/* Heading + Steps */}
        <div className="relative z-10 -mt-8">
          <h1 className="text-3xl font-bold text-white">Get Started with Us</h1>
          <p className="mt-2 text-sm text-[#94a3b8]">
            Complete these easy steps to set up your account.
          </p>

          <div className="mt-10 space-y-5">
            {steps.map((step, idx) => (
              <div key={step.number} className="flex items-center gap-4">
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                    idx === 1
                      ? "bg-white text-black"
                      : "border border-white/20 text-white/60"
                  )}
                >
                  {step.number}
                </span>
                <span
                  className={cn(
                    "text-sm",
                    idx === 1 ? "font-medium text-white" : "text-white/50"
                  )}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Spacer */}
        <div />
      </div>

      {/* Right panel - role selection form */}
      <div className="flex w-full items-center justify-center p-6 lg:w-[55%] lg:p-12">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-white">Set Up Your Workspace</h2>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Choose the role that best describes you.
          </p>

          <div className="mt-8 space-y-4">
            {/* Business card */}
            <button
              type="button"
              onClick={() => setRole("business")}
              className={cn(
                "w-full rounded-xl border p-5 text-left transition-all",
                role === "business"
                  ? "border-[#6366f1] bg-[#6366f1]/10 ring-1 ring-[#6366f1]"
                  : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg">
                  &#x1F3E2;
                </span>
                <div>
                  <h3 className="text-base font-semibold text-white">
                    I&apos;m a Business
                  </h3>
                  <p className="mt-0.5 text-sm text-[#94a3b8]">
                    Post problems, find solutions, beat competitors.
                  </p>
                </div>
              </div>
            </button>

            {/* Builder card */}
            <button
              type="button"
              onClick={() => setRole("builder")}
              className={cn(
                "w-full rounded-xl border p-5 text-left transition-all",
                role === "builder"
                  ? "border-[#6366f1] bg-[#6366f1]/10 ring-1 ring-[#6366f1]"
                  : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg">
                  &#x1F527;
                </span>
                <div>
                  <h3 className="text-base font-semibold text-white">
                    I&apos;m a Builder
                  </h3>
                  <p className="mt-0.5 text-sm text-[#94a3b8]">
                    Claim problems, build solutions, get paid.
                  </p>
                </div>
              </div>
            </button>

            {/* Certified checkbox (visible when builder selected) */}
            {role === "builder" && (
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={certified}
                    onChange={(e) => setCertified(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-white/20 bg-white/5 text-[#6366f1] accent-[#6366f1] focus:ring-[#6366f1]"
                  />
                  <span className="text-sm text-[#94a3b8]">
                    I am certified (required to claim problems over $1,000).
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* Continue button */}
          <Button
            onClick={handleSubmit}
            disabled={!role || loading}
            className="mt-8 h-11 w-full rounded-lg bg-white text-sm font-semibold text-black hover:bg-white/90 disabled:opacity-40"
          >
            {loading ? "Saving..." : "Continue"}
          </Button>

          <p className="mt-6 text-center text-sm text-[#94a3b8]">
            Already have an account?{" "}
            <a href="/sign-in" className="font-semibold text-white hover:underline">
              Log in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
