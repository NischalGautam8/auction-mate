import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Add to watchlist
export const addToWatchlist = mutation({
  args: {
    userId: v.id("users"),
    auctionId: v.id("auctions"),
  },
  handler: async (ctx, args) => {
    // Check if already in watchlist
    const existing = await ctx.db
      .query("watchlist")
      .withIndex("by_user_auction", (q) =>
        q.eq("userId", args.userId).eq("auctionId", args.auctionId)
      )
      .first();

    if (existing) {
      throw new Error("Already in watchlist");
    }

    // Add to watchlist
    const watchlistId = await ctx.db.insert("watchlist", {
      userId: args.userId,
      auctionId: args.auctionId,
      createdAt: Date.now(),
    });

    // Update auction watch count
    const auction = await ctx.db.get(args.auctionId);
    if (auction) {
      await ctx.db.patch(args.auctionId, {
        watchCount: auction.watchCount + 1,
      });
    }

    return watchlistId;
  },
});

// Remove from watchlist
export const removeFromWatchlist = mutation({
  args: {
    userId: v.id("users"),
    auctionId: v.id("auctions"),
  },
  handler: async (ctx, args) => {
    const watchlistItem = await ctx.db
      .query("watchlist")
      .withIndex("by_user_auction", (q) =>
        q.eq("userId", args.userId).eq("auctionId", args.auctionId)
      )
      .first();

    if (!watchlistItem) {
      throw new Error("Not in watchlist");
    }

    await ctx.db.delete(watchlistItem._id);

    // Update auction watch count
    const auction = await ctx.db.get(args.auctionId);
    if (auction && auction.watchCount > 0) {
      await ctx.db.patch(args.auctionId, {
        watchCount: auction.watchCount - 1,
      });
    }

    return { success: true };
  },
});

// Get user's watchlist
export const getUserWatchlist = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const watchlistItems = await ctx.db
      .query("watchlist")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Get auction details for each item
    const auctions = await Promise.all(
      watchlistItems.map(async (item) => {
        const auction = await ctx.db.get(item.auctionId);
        if (!auction) return null;

        const seller = await ctx.db.get(auction.sellerId);

        return {
          ...auction,
          seller: seller
            ? {
                _id: seller._id,
                name: seller.name,
                image: seller.image,
                rating: seller.rating,
              }
            : null,
          watchlistId: item._id,
        };
      })
    );

    return auctions.filter((item) => item !== null);
  },
});

// Check if auction is in user's watchlist
export const isInWatchlist = query({
  args: {
    userId: v.id("users"),
    auctionId: v.id("auctions"),
  },
  handler: async (ctx, args) => {
    const watchlistItem = await ctx.db
      .query("watchlist")
      .withIndex("by_user_auction", (q) =>
        q.eq("userId", args.userId).eq("auctionId", args.auctionId)
      )
      .first();

    return !!watchlistItem;
  },
});
