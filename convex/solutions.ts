import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const submitSolution = mutation({
  args: {
    problemId: v.id("problems"),
    builderId: v.id("users"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const problem = await ctx.db.get(args.problemId);
    if (!problem) throw new Error("Problem not found");
    const businessId = problem.createdBy;

    await ctx.db.insert("solutions", {
      problemId: args.problemId,
      builderId: args.builderId,
      businessId,
      content: args.content,
      approved: false,
      submittedAt: Date.now(),
    });
    await ctx.db.patch(args.problemId, { status: "completed" });

    const amount = Math.floor(problem.budget * 0.8);
    await ctx.db.insert("payments", {
      builderId: args.builderId,
      problemId: args.problemId,
      amount,
      creditedAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      userId: businessId,
      type: "solution",
      message: `A solution has been submitted for: ${problem.title}`,
      read: false,
      createdAt: Date.now(),
    });

    return { amount };
  },
});

export const approveSolution = mutation({
  args: { solutionId: v.id("solutions") },
  handler: async (ctx, args) => {
    const solution = await ctx.db.get(args.solutionId);
    if (!solution) throw new Error("Solution not found");
    await ctx.db.patch(args.solutionId, { approved: true });

    const payment = await ctx.db
      .query("payments")
      .withIndex("by_builder", (q) => q.eq("builderId", solution.builderId))
      .filter((q) => q.eq(q.field("problemId"), solution.problemId))
      .first();
    const amount = payment?.amount ?? 0;

    await ctx.db.insert("notifications", {
      userId: solution.builderId,
      type: "approval",
      message: `Your solution has been approved! Payment of $${amount} credited.`,
      read: false,
      createdAt: Date.now(),
    });

    return args.solutionId;
  },
});

export const getMySolutions = query({
  args: { builderId: v.id("users") },
  handler: async (ctx, args) => {
    const solutions = await ctx.db
      .query("solutions")
      .withIndex("by_builder", (q) => q.eq("builderId", args.builderId))
      .order("desc")
      .collect();
    const result = [];
    for (const s of solutions) {
      const problem = await ctx.db.get(s.problemId);
      if (problem) result.push({ ...s, problem });
    }
    return result;
  },
});

export const getSolutionByProblem = query({
  args: { problemId: v.id("problems") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("solutions")
      .withIndex("by_problem", (q) => q.eq("problemId", args.problemId))
      .first();
  },
});

export const getSolutionsByProblem = query({
  args: { problemId: v.id("problems") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("solutions")
      .withIndex("by_problem", (q) => q.eq("problemId", args.problemId))
      .collect();
  },
});
