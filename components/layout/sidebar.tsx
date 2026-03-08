"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
  LayoutDashboard,
  FolderOpen,
  PlusCircle,
  BarChart3,
  Wrench,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/hooks/use-current-user";

const businessNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/problems", label: "My Problems", icon: FolderOpen },
  { href: "/submit", label: "Submit Problem", icon: PlusCircle },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

const builderNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/problems", label: "Browse Problems", icon: Target },
  { href: "/claims", label: "My Claims", icon: Wrench },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();
  const { convexUser, isBusiness, isBuilder } = useCurrentUser();
  const nav = isBusiness ? businessNav : isBuilder ? builderNav : [];

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/10 bg-[#0a0f1a]/95 backdrop-blur-md">
      <div className="flex h-full flex-col">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 border-b border-white/10 p-6"
        >
          <span className="text-xl font-semibold text-[#f1f5f9]">Iris</span>
        </Link>
        <nav className="flex-1 space-y-1 p-4">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#6366f1]/20 text-[#6366f1]"
                    : "text-[#94a3b8] hover:bg-white/5 hover:text-[#f1f5f9]"
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-4">
          <div className="mb-2 flex items-center gap-2 rounded-lg px-3 py-2">
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "h-8 w-8",
                },
              }}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[#f1f5f9]">
                {convexUser?.name ?? convexUser?.email ?? "User"}
              </p>
              <p className="truncate text-xs text-[#94a3b8]">
                {convexUser?.role === "business" ? "Business" : "Builder"}
                {convexUser?.certified && " • Certified"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
