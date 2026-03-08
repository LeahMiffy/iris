import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

function categorize(text: string): { category: string; priority: "low" | "medium" | "high" } {
  const lower = text.toLowerCase();
  let category = "Operations";
  if (/design|logo|ui|ux|figma|brand/.test(lower)) category = "Design";
  else if (/market|seo|copy|campaign|ads|social/.test(lower)) category = "Marketing";
  else if (/code|build|develop|fix|bug|database|api|app/.test(lower)) category = "Development";
  else if (/finance|payment|revenue|invoice|accounting/.test(lower)) category = "Finance";

  let priority: "low" | "medium" | "high" = "low";
  if (/urgent|critical|broken|asap|emergency|immediately/.test(lower)) priority = "high";
  else if (/important|need|soon|require|necessary/.test(lower)) priority = "medium";

  return { category, priority };
}

export const submitProblem = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    budget: v.number(),
    createdBy: v.id("users"),
    isTailored: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const text = `${args.title} ${args.description}`;
    const { category, priority } = categorize(text);
    return await ctx.db.insert("problems", {
      title: args.title,
      description: args.description,
      category,
      priority,
      budget: args.budget,
      createdBy: args.createdBy,
      isTailored: args.isTailored ?? false,
      status: "open",
      createdAt: Date.now(),
    });
  },
});

export const submitTailoredRequest = mutation({
  args: {
    text: v.string(),
    budget: v.number(),
    createdBy: v.id("users"),
  },
  handler: async (ctx, args) => {
    const parts = args.text
      .split(/\n\n+|\.\s+(?=[A-Z])/)
      .map((s) => s.trim())
      .filter(Boolean);
    const chunkSize = Math.max(1, Math.ceil(parts.length / 3));
    const subTexts: string[] = [];
    for (let i = 0; i < 3; i++) {
      const start = i * chunkSize;
      const end = i === 2 ? parts.length : (i + 1) * chunkSize;
      subTexts.push(parts.slice(start, end).join(". ") || `Part ${i + 1}`);
    }
    const budgetEach = Math.floor(args.budget / 3);
    const ids: string[] = [];
    for (let i = 0; i < 3; i++) {
      const title = subTexts[i].slice(0, 60) + (subTexts[i].length > 60 ? "…" : "");
      const { category, priority } = categorize(subTexts[i]);
      const id = await ctx.db.insert("problems", {
        title,
        description: subTexts[i],
        category,
        priority,
        budget: budgetEach,
        createdBy: args.createdBy,
        isTailored: true,
        status: "open",
        createdAt: Date.now(),
      });
      ids.push(id);
    }
    return ids;
  },
});

export const getProblems = query({
  args: {
    filter: v.optional(v.union(v.literal("new"), v.literal("trending"), v.literal("highValue"))),
  },
  handler: async (ctx, args) => {
    const openProblems = await ctx.db
      .query("problems")
      .withIndex("by_status", (q) => q.eq("status", "open"))
      .collect();

    if (args.filter === "new") {
      return openProblems.sort((a, b) => b.createdAt - a.createdAt);
    }
    if (args.filter === "highValue") {
      return openProblems.filter((p) => p.budget > 1000).sort((a, b) => b.createdAt - a.createdAt);
    }
    if (args.filter === "trending") {
      const claims = await ctx.db.query("claims").collect();
      const countByProblem = new Map<string, number>();
      for (const c of claims) {
        const id = c.problemId;
        countByProblem.set(id, (countByProblem.get(id) ?? 0) + 1);
      }
      return openProblems
        .filter((p) => countByProblem.has(p._id))
        .sort((a, b) => (countByProblem.get(b._id) ?? 0) - (countByProblem.get(a._id) ?? 0));
    }
    return openProblems.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const getProblemById = query({
  args: { id: v.id("problems") },
  handler: async (ctx, args) => {
    const problem = await ctx.db.get(args.id);
    if (!problem) return null;
    const creator = await ctx.db.get(problem.createdBy);
    return { ...problem, creator };
  },
});

export const getMyProblems = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("problems")
      .withIndex("by_created_by", (q) => q.eq("createdBy", args.userId))
      .order("desc")
      .collect();
  },
});

export const updateProblemStatus = mutation({
  args: {
    problemId: v.id("problems"),
    status: v.union(v.literal("open"), v.literal("claimed"), v.literal("completed")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.problemId, { status: args.status });
    return args.problemId;
  },
});
