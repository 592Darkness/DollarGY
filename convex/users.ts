import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getPreferences = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.tokenIdentifier))
      .first();

    return user?.preferences;
  },
});

export const setCurrency = mutation({
  args: { currency: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const clerkId = identity.tokenIdentifier;
    let user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
      .first();

    if (!user) {
      // Create user if they don't exist
      await ctx.db.insert("users", {
        clerkId,
        preferences: { currency: args.currency },
      });
    } else {
      await ctx.db.patch(user._id, {
        preferences: { ...(user.preferences || {}), currency: args.currency },
      });
    }
    return true;
  },
});

export const setTheme = mutation({
  args: { theme: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const clerkId = identity.tokenIdentifier;
    let user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
      .first();

    if (!user) {
      // Create user if they don't exist
      await ctx.db.insert("users", {
        clerkId,
        preferences: { theme: args.theme },
      });
    } else {
      await ctx.db.patch(user._id, {
        preferences: { ...(user.preferences || {}), theme: args.theme },
      });
    }
    return true;
  },
});

