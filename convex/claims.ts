import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const claimProblem = mutation({
  args: {
    problemId: v.id("problems"),
    builderId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const problem = await ctx.db.get(args.problemId);
    if (!problem) throw new Error("Problem not found");
    if (problem.status !== "open") throw new Error("Problem is not open for claiming");

    const existing = await ctx.db
      .query("claims")
      .withIndex("by_problem", (q) => q.eq("problemId", args.problemId))
      .first();
    if (existing) throw new Error("Problem already claimed");

    if (problem.budget > 1000) {
      const builder = await ctx.db.get(args.builderId);
      if (!builder?.certified) {
        throw new Error("Certification required for problems over $1000");
      }
    }

    await ctx.db.insert("claims", {
      problemId: args.problemId,
      builderId: args.builderId,
      claimedAt: Date.now(),
    });
    await ctx.db.patch(args.problemId, { status: "claimed" });

    await ctx.db.insert("notifications", {
      userId: problem.createdBy,
      type: "claim",
      message: `A builder has claimed your problem: ${problem.title}`,
      read: false,
      createdAt: Date.now(),
    });

    return args.problemId;
  },
});

export const getMyClaims = query({
  args: { builderId: v.id("users") },
  handler: async (ctx, args) => {
    const claims = await ctx.db
      .query("claims")
      .withIndex("by_builder", (q) => q.eq("builderId", args.builderId))
      .order("desc")
      .collect();
    const result = [];
    for (const c of claims) {
      const problem = await ctx.db.get(c.problemId);
      if (problem) result.push({ ...c, problem });
    }
    return result;
  },
});

export const getClaimByProblem = query({
  args: { problemId: v.id("problems") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("claims")
      .withIndex("by_problem", (q) => q.eq("problemId", args.problemId))
      .first();
  },
});
