import { query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";

function calculateNextDate(date: number, interval: string) {
  const d = new Date(date);
  if (interval === "daily") d.setDate(d.getDate() + 1);
  else if (interval === "weekly") d.setDate(d.getDate() + 7);
  else if (interval === "monthly") d.setMonth(d.getMonth() + 1);
  else if (interval === "yearly") d.setFullYear(d.getFullYear() + 1);
  return d.getTime();
}

export const getTransactions = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    return await ctx.db
      .query("transactions")
      .withIndex("by_user", (q) => q.eq("userId", identity.tokenIdentifier))
      .order("desc")
      .take(100);
  },
});

export const addTransaction = mutation({
  args: {
    type: v.union(v.literal("income"), v.literal("expense")),
    amount: v.number(),
    categoryId: v.id("categories"),
    date: v.number(),
    note: v.optional(v.string()),
    isRecurring: v.optional(v.boolean()),
    recurrenceInterval: v.optional(v.union(v.literal("daily"), v.literal("weekly"), v.literal("monthly"), v.literal("yearly"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const userId = identity.tokenIdentifier;

    if (!Number.isFinite(args.amount) || args.amount <= 0 || args.amount > 10_000_000) {
      throw new Error("Amount must be a positive number up to 10,000,000");
    }
    const amount = Math.round(args.amount * 100) / 100;

    const category = await ctx.db.get(args.categoryId);
    if (!category || category.userId !== userId) {
      throw new Error("Category not found or access denied");
    }

    let nextRecurrenceDate;
    if (args.isRecurring && args.recurrenceInterval) {
      nextRecurrenceDate = calculateNextDate(args.date, args.recurrenceInterval);
    }

    const transactionId = await ctx.db.insert("transactions", {
      userId,
      type: args.type,
      amount,
      categoryId: args.categoryId,
      date: args.date,
      note: args.note?.trim().slice(0, 500) || undefined,
      isRecurring: args.isRecurring,
      recurrenceInterval: args.recurrenceInterval,
      nextRecurrenceDate,
    });
    return transactionId;
  },
});

export const deleteTransaction = mutation({
  args: { id: v.id("transactions") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const tx = await ctx.db.get(args.id);
    if (!tx || tx.userId !== identity.tokenIdentifier) {
      throw new Error("Transaction not found or access denied");
    }

    // If it's a parent recurring transaction, should we delete its children?
    // Often it's better to leave history intact. We just delete the parent so it stops recurring.
    await ctx.db.delete(args.id);
    return true;
  },
});

export const updateTransaction = mutation({
  args: {
    id: v.id("transactions"),
    type: v.union(v.literal("income"), v.literal("expense")),
    amount: v.number(),
    categoryId: v.id("categories"),
    date: v.number(),
    note: v.optional(v.string()),
    isRecurring: v.optional(v.boolean()),
    recurrenceInterval: v.optional(v.union(v.literal("daily"), v.literal("weekly"), v.literal("monthly"), v.literal("yearly"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const tx = await ctx.db.get(args.id);
    if (!tx || tx.userId !== identity.tokenIdentifier) {
      throw new Error("Transaction not found or access denied");
    }

    if (!Number.isFinite(args.amount) || args.amount <= 0 || args.amount > 10_000_000) {
      throw new Error("Amount must be a positive number up to 10,000,000");
    }
    const amount = Math.round(args.amount * 100) / 100;

    const category = await ctx.db.get(args.categoryId);
    if (!category || category.userId !== tx.userId) {
      throw new Error("Category not found or access denied");
    }

    let nextRecurrenceDate = tx.nextRecurrenceDate;
    if (args.isRecurring && args.recurrenceInterval) {
      nextRecurrenceDate = calculateNextDate(args.date, args.recurrenceInterval);
    } else {
      nextRecurrenceDate = undefined;
    }

    await ctx.db.patch(args.id, {
      type: args.type,
      amount,
      categoryId: args.categoryId,
      date: args.date,
      note: args.note?.trim().slice(0, 500) || undefined,
      isRecurring: args.isRecurring,
      recurrenceInterval: args.recurrenceInterval,
      nextRecurrenceDate,
    });
    return true;
  },
});

export const processRecurring = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    
    // We fetch ALL transactions and filter by recurring. 
    // In a massive production app, we'd add an index like .index("by_recurring_date", ["isRecurring", "nextRecurrenceDate"])
    const all = await ctx.db.query("transactions").collect();
    const dueParents = all.filter(t => t.isRecurring && t.nextRecurrenceDate && t.nextRecurrenceDate <= now);

    let processedCount = 0;

    for (const parent of dueParents) {
      // 1. Create the child transaction
      await ctx.db.insert("transactions", {
        userId: parent.userId,
        type: parent.type,
        amount: parent.amount,
        categoryId: parent.categoryId,
        date: parent.nextRecurrenceDate!, // It occurred on its scheduled date
        note: parent.note ? `${parent.note} (Automated)` : "(Automated Entry)",
        recurringParentId: parent._id, // Link it back
        isRecurring: false, // The child itself doesn't recur
      });

      // 2. Update the parent's next recurrence date
      const nextDate = calculateNextDate(parent.nextRecurrenceDate!, parent.recurrenceInterval!);
      await ctx.db.patch(parent._id, {
        nextRecurrenceDate: nextDate,
      });

      processedCount++;
    }

    return { processedCount };
  },
});
