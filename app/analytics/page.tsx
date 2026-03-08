"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export default function AnalyticsPage() {
  const router = useRouter();
  const { convexUser, isLoaded } = useCurrentUser();
  const analytics = useQuery(
    api.analytics.getAnalytics,
    convexUser?._id ? { userId: convexUser._id, role: convexUser.role } : "skip"
  );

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

  if (analytics === undefined) {
    return (
      <AppLayout title="Analytics">
        <Skeleton className="h-80 w-full rounded-lg" />
      </AppLayout>
    );
  }

  const isBusiness = convexUser.role === "business";
  const a = analytics as any;

  const businessChartData = a.recentProblems
    ? (a.recentProblems as Array<{ title: string; budget?: number; status: string }>)
        .slice(0, 5)
        .map((p: any, i: number) => ({
          name: p.title?.slice(0, 15) ?? `Problem ${i + 1}`,
          count: 1,
          budget: p.budget ?? 0,
        }))
    : [];

  const statusCounts = isBusiness
    ? [
        { name: "Open", value: a.openProblems ?? 0, color: "#10b981" },
        { name: "Claimed", value: a.claimedProblems ?? 0, color: "#f59e0b" },
        { name: "Completed", value: a.completedProblems ?? 0, color: "#6366f1" },
      ]
    : [
        { name: "Claims", value: a.myClaims ?? 0, color: "#6366f1" },
        { name: "Completed", value: a.completedSolutions ?? 0, color: "#10b981" },
      ];

  return (
    <AppLayout title="Analytics">
      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {isBusiness ? (
            <>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-[#94a3b8]">
                    Problems submitted
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-[#f1f5f9]">
                    {a.problemsSubmitted ?? 0}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-[#94a3b8]">
                    Total spent
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-[#f1f5f9]">
                    ${a.totalSpent ?? 0}
                  </p>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-[#94a3b8]">
                    Available problems
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-[#f1f5f9]">
                    {a.availableProblems ?? 0}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-[#94a3b8]">
                    Total earned
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-[#f1f5f9]">
                    ${a.totalEarned ?? 0}
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </div>
        <Card>
          <CardHeader>
            <CardTitle>
              {isBusiness ? "Problems by status" : "Activity"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusCounts.filter((d: { value: number }) => d.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {statusCounts.map((entry: { color: string }, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0a0f1a",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        {businessChartData.length > 0 && isBusiness && (
          <Card>
            <CardHeader>
              <CardTitle>Recent problems (budget)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={businessChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0a0f1a",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    />
                    <Bar dataKey="budget" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
