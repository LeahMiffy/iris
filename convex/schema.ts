import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    role: v.union(v.literal("business"), v.literal("builder")),
    certified: v.boolean(),
    enterprise: v.boolean(),
    createdAt: v.number(),
  }).index("by_clerk_id", ["clerkId"]),

  problems: defineTable({
    title: v.string(),
    description: v.string(),
    category: v.string(),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high")
    ),
    budget: v.number(),
    createdBy: v.id("users"),
    isTailored: v.boolean(),
    status: v.union(
      v.literal("open"),
      v.literal("claimed"),
      v.literal("completed")
    ),
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_created_by", ["createdBy"]),

  claims: defineTable({
    problemId: v.id("problems"),
    builderId: v.id("users"),
    claimedAt: v.number(),
  })
    .index("by_builder", ["builderId"])
    .index("by_problem", ["problemId"]),

  solutions: defineTable({
    problemId: v.id("problems"),
    builderId: v.id("users"),
    businessId: v.id("users"),
    content: v.string(),
    approved: v.boolean(),
    submittedAt: v.number(),
  })
    .index("by_builder", ["builderId"])
    .index("by_problem", ["problemId"]),

  payments: defineTable({
    builderId: v.id("users"),
    problemId: v.id("problems"),
    amount: v.number(),
    creditedAt: v.number(),
  }).index("by_builder", ["builderId"]),

  notifications: defineTable({
    userId: v.id("users"),
    type: v.string(),
    message: v.string(),
    read: v.boolean(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});
