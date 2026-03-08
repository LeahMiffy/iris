import { mutation } from "./_generated/server";

export const seedDatabase = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("users").first();
    if (existing) return { message: "Database already seeded" };

    const business1 = await ctx.db.insert("users", {
      clerkId: "seed_business_1",
      email: "business1@example.com",
      name: "Acme Corp",
      role: "business",
      certified: false,
      enterprise: false,
      createdAt: Date.now(),
    });
    const business2 = await ctx.db.insert("users", {
      clerkId: "seed_business_2",
      email: "business2@example.com",
      name: "Beta Inc",
      role: "business",
      certified: false,
      enterprise: false,
      createdAt: Date.now(),
    });

    const builder1 = await ctx.db.insert("users", {
      clerkId: "seed_builder_1",
      email: "builder1@example.com",
      name: "Alice Builder",
      role: "builder",
      certified: false,
      enterprise: false,
      createdAt: Date.now(),
    });
    const builder2 = await ctx.db.insert("users", {
      clerkId: "seed_builder_2",
      email: "builder2@example.com",
      name: "Bob Certified",
      role: "builder",
      certified: true,
      enterprise: false,
      createdAt: Date.now(),
    });
    const builder3 = await ctx.db.insert("users", {
      clerkId: "seed_builder_3",
      email: "builder3@example.com",
      name: "Carol Enterprise",
      role: "builder",
      certified: true,
      enterprise: true,
      createdAt: Date.now(),
    });

    const problem1 = await ctx.db.insert("problems", {
      title: "Logo design for startup",
      description: "Need a modern logo for our SaaS product. Clean, minimal.",
      category: "Design",
      priority: "medium",
      budget: 200,
      createdBy: business1,
      isTailored: false,
      status: "claimed",
      createdAt: Date.now(),
    });
    const problem2 = await ctx.db.insert("problems", {
      title: "Landing page copy",
      description: "Marketing copy for our landing page. SEO focused.",
      category: "Marketing",
      priority: "low",
      budget: 500,
      createdBy: business1,
      isTailored: false,
      status: "open",
      createdAt: Date.now(),
    });
    const problem3 = await ctx.db.insert("problems", {
      title: "API integration fix",
      description: "Bug in our payment API. Urgent fix needed.",
      category: "Development",
      priority: "high",
      budget: 1200,
      createdBy: business2,
      isTailored: false,
      status: "open",
      createdAt: Date.now(),
    });
    const problem4 = await ctx.db.insert("problems", {
      title: "Invoice system",
      description: "Build a simple invoice and revenue tracking system.",
      category: "Finance",
      priority: "medium",
      budget: 2500,
      createdBy: business2,
      isTailored: false,
      status: "claimed",
      createdAt: Date.now(),
    });
    const problem5 = await ctx.db.insert("problems", {
      title: "Operations dashboard",
      description: "Internal ops dashboard for task tracking.",
      category: "Operations",
      priority: "low",
      budget: 800,
      createdBy: business1,
      isTailored: false,
      status: "open",
      createdAt: Date.now(),
    });

    await ctx.db.insert("claims", {
      problemId: problem1,
      builderId: builder1,
      claimedAt: Date.now(),
    });
    await ctx.db.insert("claims", {
      problemId: problem4,
      builderId: builder2,
      claimedAt: Date.now(),
    });

    await ctx.db.insert("solutions", {
      problemId: problem1,
      builderId: builder1,
      businessId: business1,
      content: "Here is the delivered logo design and source files.",
      approved: true,
      submittedAt: Date.now(),
    });
    await ctx.db.insert("payments", {
      builderId: builder1,
      problemId: problem1,
      amount: 160,
      creditedAt: Date.now(),
    });
    await ctx.db.patch(problem1, { status: "completed" });

    return { message: "Seed complete" };
  },
});
