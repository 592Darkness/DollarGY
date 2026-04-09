import { internalMutation, internalQuery } from "./_generated/server";

/**
 * Migration: Convert userId fields from raw Clerk IDs (e.g. "user_xxx")
 * to Convex tokenIdentifier format (e.g. "https://issuer.clerk.accounts.dev|user_xxx").
 *
 * The tokenIdentifier format is: `${issuerUrl}|${subject}`
 * where issuerUrl comes from CLERK_ISSUER_URL in auth.config.ts.
 *
 * Usage:
 *   1. First, run the verify query to see what needs migrating:
 *      npx convex run migrations:verifyMigration
 *
 *   2. Then run the migration:
 *      npx convex run migrations:migrateUserIds
 *
 *   3. Re-run verify to confirm everything is migrated:
 *      npx convex run migrations:verifyMigration
 */

// The Clerk issuer URL — this must match what's in auth.config.ts / CLERK_ISSUER_URL.
// Convex tokenIdentifier format is: "issuerUrl|subject"
// For Clerk, subject is the Clerk user ID (e.g. "user_2abc123")
//
// You can find your issuer URL in the Clerk Dashboard → JWT Templates → Convex,
// or by decoding a JWT token's `iss` claim.
// It typically looks like: https://your-app-name.clerk.accounts.dev
const CLERK_ISSUER_URL = process.env.CLERK_ISSUER_URL ?? "";

function isRawClerkId(userId: string): boolean {
  // Raw Clerk IDs look like "user_xxxx" and don't contain "|"
  return userId.startsWith("user_") && !userId.includes("|");
}

function toTokenIdentifier(rawClerkId: string): string {
  return `${CLERK_ISSUER_URL}|${rawClerkId}`;
}

// ─── Verify: Check what documents still need migration ──────────────────────

export const verifyMigration = internalQuery({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").take(500);
    const transactions = await ctx.db.query("transactions").take(500);
    const users = await ctx.db.query("users").take(500);

    const unmigrated = {
      categories: categories.filter((c) => isRawClerkId(c.userId)),
      transactions: transactions.filter((t) => isRawClerkId(t.userId)),
      users: users.filter((u) => isRawClerkId(u.clerkId)),
    };

    return {
      issuerUrl: CLERK_ISSUER_URL || "⚠️ CLERK_ISSUER_URL not set!",
      sampleTokenId: CLERK_ISSUER_URL
        ? toTokenIdentifier("user_example123")
        : "Cannot compute — set CLERK_ISSUER_URL first",
      counts: {
        categories: {
          total: categories.length,
          needsMigration: unmigrated.categories.length,
        },
        transactions: {
          total: transactions.length,
          needsMigration: unmigrated.transactions.length,
        },
        users: {
          total: users.length,
          needsMigration: unmigrated.users.length,
        },
      },
      sampleUnmigrated: {
        categories: unmigrated.categories.slice(0, 3).map((c) => ({
          _id: c._id,
          currentUserId: c.userId,
          willBecome: toTokenIdentifier(c.userId),
        })),
        transactions: unmigrated.transactions.slice(0, 3).map((t) => ({
          _id: t._id,
          currentUserId: t.userId,
          willBecome: toTokenIdentifier(t.userId),
        })),
        users: unmigrated.users.slice(0, 3).map((u) => ({
          _id: u._id,
          currentClerkId: u.clerkId,
          willBecome: toTokenIdentifier(u.clerkId),
        })),
      },
    };
  },
});

// ─── Migrate: Convert all raw Clerk IDs to tokenIdentifier format ───────────

export const migrateUserIds = internalMutation({
  args: {},
  handler: async (ctx) => {
    if (!CLERK_ISSUER_URL) {
      throw new Error(
        "CLERK_ISSUER_URL environment variable is not set. " +
          "Set it in the Convex dashboard (Settings → Environment Variables) " +
          "to your Clerk issuer URL (e.g. https://your-app.clerk.accounts.dev)"
      );
    }

    let migratedCount = { categories: 0, transactions: 0, users: 0 };

    // Migrate categories
    const categories = await ctx.db.query("categories").take(500);
    for (const cat of categories) {
      if (isRawClerkId(cat.userId)) {
        await ctx.db.patch(cat._id, {
          userId: toTokenIdentifier(cat.userId),
        });
        migratedCount.categories++;
      }
    }

    // Migrate transactions
    const transactions = await ctx.db.query("transactions").take(500);
    for (const tx of transactions) {
      if (isRawClerkId(tx.userId)) {
        await ctx.db.patch(tx._id, {
          userId: toTokenIdentifier(tx.userId),
        });
        migratedCount.transactions++;
      }
    }

    // Migrate users table
    const users = await ctx.db.query("users").take(500);
    for (const user of users) {
      if (isRawClerkId(user.clerkId)) {
        await ctx.db.patch(user._id, {
          clerkId: toTokenIdentifier(user.clerkId),
        });
        migratedCount.users++;
      }
    }

    return {
      success: true,
      migratedCount,
      issuerUsed: CLERK_ISSUER_URL,
    };
  },
});
