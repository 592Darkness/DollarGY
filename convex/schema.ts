import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(), // Clerk User ID
    preferences: v.optional(v.object({
      currency: v.optional(v.string()),
      theme: v.optional(v.string())
    }))
  }).index("by_clerkId", ["clerkId"]),

  categories: defineTable({
    userId: v.string(), // tokenIdentifier from ctx.auth.getUserIdentity()
    name: v.string(),
    type: v.union(v.literal("income"), v.literal("expense"), v.literal("both")),
    isDefault: v.optional(v.boolean()),
  }).index("by_user", ["userId"]),

  transactions: defineTable({
    userId: v.string(), // tokenIdentifier from ctx.auth.getUserIdentity()
    type: v.union(v.literal("income"), v.literal("expense")),
    amount: v.number(),
    categoryId: v.id("categories"),
    date: v.number(), // Timestamp
    note: v.optional(v.string()),
    isRecurring: v.optional(v.boolean()),
    recurrenceInterval: v.optional(v.union(v.literal("daily"), v.literal("weekly"), v.literal("monthly"), v.literal("yearly"))),
    nextRecurrenceDate: v.optional(v.number()),
    recurringParentId: v.optional(v.id("transactions")),
  }).index("by_user", ["userId"])
    .index("by_date", ["date"]),
});
