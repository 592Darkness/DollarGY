import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    return await ctx.db
      .query("categories")
      .withIndex("by_user", (q) => q.eq("userId", identity.tokenIdentifier))
      .take(200);
  },
});

export const addCategory = mutation({
  args: {
    name: v.string(),
    type: v.union(v.literal("income"), v.literal("expense"), v.literal("both")),
    isDefault: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const name = args.name.trim().slice(0, 100);
    if (name.length === 0) throw new Error("Category name cannot be empty");

    return await ctx.db.insert("categories", {
      userId: identity.tokenIdentifier,
      name,
      type: args.type,
      isDefault: args.isDefault ?? false,
    });
  },
});

export const updateCategory = mutation({
  args: {
    id: v.id("categories"),
    name: v.string(),
    type: v.union(v.literal("income"), v.literal("expense"), v.literal("both")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const cat = await ctx.db.get(args.id);
    if (!cat || cat.userId !== identity.tokenIdentifier) {
      throw new Error("Category not found or access denied");
    }

    const name = args.name.trim().slice(0, 100);
    if (name.length === 0) throw new Error("Category name cannot be empty");

    await ctx.db.patch(args.id, { name, type: args.type });
    return true;
  },
});

export const deleteCategory = mutation({
  args: { id: v.id("categories") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const cat = await ctx.db.get(args.id);
    if (!cat || cat.userId !== identity.tokenIdentifier) {
      throw new Error("Category not found or access denied");
    }

    await ctx.db.delete(args.id);
    return true;
  },
});

export const seedDefaultCategories = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const userId = identity.tokenIdentifier;
    const existing = await ctx.db.query("categories").withIndex("by_user", (q) => q.eq("userId", userId)).take(1);
    if (existing.length > 0) return false;

    const defaultCategories: { name: string; type: "income" | "expense" | "both" }[] = [
      { name: "Salary", type: "income" }, { name: "Rent", type: "expense" },
      { name: "Groceries", type: "expense" }, { name: "Utilities", type: "expense" },
      { name: "Shopping", type: "expense" }, { name: "Transfers", type: "both" },
    ];

    for (const cat of defaultCategories) {
      await ctx.db.insert("categories", { userId, name: cat.name, type: cat.type, isDefault: true });
    }
    return true;
  },
});
