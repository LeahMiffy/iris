import { query } from "./_generated/server";
import { v } from "convex/values";

export const getAnalytics = query({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("business"), v.literal("builder")),
  },
  handler: async (ctx, args) => {
    if (args.role === "business") {
      const allProblems = await ctx.db
        .query("problems")
        .withIndex("by_created_by", (q) => q.eq("createdBy", args.userId))
        .collect();
      const openProblems = allProblems.filter((p) => p.status === "open");
      const claimedProblems = allProblems.filter((p) => p.status === "claimed");
      const completedProblems = allProblems.filter((p) => p.status === "completed");
      const solutions = await ctx.db.query("solutions").collect();
      const mySolutionIds = new Set(
        solutions.filter((s) => s.businessId === args.userId).map((s) => s.problemId)
      );
      const totalSpent = completedProblems.reduce((sum, p) => sum + p.budget, 0);
      const recentProblems = allProblems
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 5);

      return {
        problemsSubmitted: allProblems.length,
        openProblems: openProblems.length,
        claimedProblems: claimedProblems.length,
        completedProblems: completedProblems.length,
        totalSpent,
        recentProblems,
      };
    }

    const openProblems = await ctx.db
      .query("problems")
      .withIndex("by_status", (q) => q.eq("status", "open"))
      .collect();
    const claims = await ctx.db
      .query("claims")
      .withIndex("by_builder", (q) => q.eq("builderId", args.userId))
      .collect();
    const solutions = await ctx.db
      .query("solutions")
      .withIndex("by_builder", (q) => q.eq("builderId", args.userId))
      .collect();
    const completedSolutions = solutions.filter((s) => s.approved);
    const payments = await ctx.db
      .query("payments")
      .withIndex("by_builder", (q) => q.eq("builderId", args.userId))
      .collect();
    const totalEarned = payments.reduce((sum, p) => sum + p.amount, 0);

    const allClaims = await ctx.db.query("claims").collect();
    const claimCountByProblem = new Map<string, number>();
    for (const c of allClaims) {
      const id = c.problemId;
      claimCountByProblem.set(id, (claimCountByProblem.get(id) ?? 0) + 1);
    }
    const trendingProblems = openProblems
      .filter((p) => claimCountByProblem.has(p._id))
      .sort((a, b) => (claimCountByProblem.get(b._id) ?? 0) - (claimCountByProblem.get(a._id) ?? 0))
      .slice(0, 5);
    const highValueProblems = openProblems.filter((p) => p.budget > 1000).slice(0, 5);

    return {
      availableProblems: openProblems.length,
      myClaims: claims.length,
      completedSolutions: completedSolutions.length,
      totalEarned,
      trendingProblems,
      highValueProblems,
    };
  },
});
