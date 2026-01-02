import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create a new user
export const createUser = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    passwordHash: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existing) {
      throw new Error("User with this email already exists");
    }

    const userId = await ctx.db.insert("users", {
      email: args.email,
      name: args.name,
      passwordHash: args.passwordHash,
      emailVerified: false,
      totalSales: 0,
      totalPurchases: 0,
      createdAt: Date.now(),
    });

    return userId;
  },
});

// Get user by email
export const getUserByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();
  },
});

// Get user by ID
export const getUserById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

// Update user profile
export const updateProfile = mutation({
  args: {
    userId: v.id("users"),
    name: v.optional(v.string()),
    bio: v.optional(v.string()),
    image: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId, ...updates } = args;
    await ctx.db.patch(userId, updates);
    return { success: true };
  },
});

// Get user stats (for dashboard)
export const getUserStats = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) return null;

    // Count active bids
    const activeBids = await ctx.db
      .query("bids")
      .withIndex("by_bidder", (q) => q.eq("bidderId", args.userId))
      .collect();

    // Get unique auctions being bid on
    const uniqueAuctions = new Set(activeBids.map((bid) => bid.auctionId));

    // Count items to ship (auctions won but not marked as sold)
    const wonAuctions = await ctx.db
      .query("auctions")
      .filter((q) =>
        q.and(
          q.eq(q.field("winnerId"), args.userId),
          q.eq(q.field("status"), "ended")
        )
      )
      .collect();

    // Count watchlist items
    const watchlistItems = await ctx.db
      .query("watchlist")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    return {
      activeBids: uniqueAuctions.size,
      itemsToShip: wonAuctions.length,
      watchlistCount: watchlistItems.length,
      totalSales: user.totalSales,
      totalPurchases: user.totalPurchases,
      rating: user.rating || 0,
    };
  },
});
