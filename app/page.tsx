import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0f1a]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#6366f1]/10 to-transparent" />
      <div className="relative mx-auto max-w-5xl px-6 py-24 sm:py-32">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-md sm:p-12">
          <h1 className="text-4xl font-bold tracking-tight text-[#f1f5f9] sm:text-5xl">
            Iris
          </h1>
          <p className="mt-4 text-xl text-[#94a3b8]">
            The marketplace where problems become opportunities.
          </p>
          <p className="mt-6 text-[#94a3b8]">
            When you come to us, we help you succeed. When you don&apos;t, we help your competitors succeed.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <Link href="/sign-up">
              <Button className="h-12 w-full text-base" size="lg">
                I&apos;m a Business
              </Button>
            </Link>
            <Link href="/sign-up">
              <Button variant="outline" className="h-12 w-full text-base" size="lg">
                I&apos;m a Builder
              </Button>
            </Link>
          </div>
          <div className="mt-12 grid gap-6 border-t border-white/10 pt-12 sm:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <h3 className="font-semibold text-[#f1f5f9]">For Businesses</h3>
              <p className="mt-2 text-sm text-[#94a3b8]">
                Post problems, attach a budget, and get solutions from vetted builders. Real demand, real results.
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <h3 className="font-semibold text-[#f1f5f9]">For Builders</h3>
              <p className="mt-2 text-sm text-[#94a3b8]">
                Browse problems, claim what you can deliver, get paid. Guaranteed demand, no cold outreach.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
