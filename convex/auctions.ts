import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create a new auction
export const createAuction = mutation({
  args: {
    sellerId: v.id("users"),
    title: v.string(),
    description: v.string(),
    category: v.string(),
    condition: v.union(
      v.literal("new"),
      v.literal("like_new"),
      v.literal("good"),
      v.literal("fair")
    ),
    images: v.array(v.string()),
    startingBid: v.number(),
    reservePrice: v.optional(v.number()),
    buyNowPrice: v.optional(v.number()),
    scheduledStartTime: v.number(),
    duration: v.number(),
    status: v.union(v.literal("draft"), v.literal("scheduled"), v.literal("live")),
  },
  handler: async (ctx, args) => {
    const endTime = args.scheduledStartTime + args.duration;

    const auctionId = await ctx.db.insert("auctions", {
      sellerId: args.sellerId,
      title: args.title,
      description: args.description,
      category: args.category,
      condition: args.condition,
      images: args.images,
      startingBid: args.startingBid,
      reservePrice: args.reservePrice,
      buyNowPrice: args.buyNowPrice,
      currentBid: args.startingBid,
      scheduledStartTime: args.scheduledStartTime,
      duration: args.duration,
      endTime,
      status: args.status,
      bidCount: 0,
      watchCount: 0,
      viewCount: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return auctionId;
  },
});

// Get auction by ID
export const getAuction = query({
  args: { auctionId: v.id("auctions") },
  handler: async (ctx, args) => {
    const auction = await ctx.db.get(args.auctionId);
    if (!auction) return null;

    // Get seller info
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
    };
  },
});

// Get all auctions with filters
export const getAuctions = query({
  args: {
    category: v.optional(v.string()),
    status: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let auctionsQuery = ctx.db.query("auctions");

    if (args.category) {
      auctionsQuery = auctionsQuery
        .withIndex("by_category", (q) => q.eq("category", args.category));
    }

    if (args.status) {
      auctionsQuery = auctionsQuery
        .withIndex("by_status", (q) => q.eq("status", args.status as any));
    }

    let auctions = await auctionsQuery.collect();

    // Sort by end time (soonest first) for live auctions
    auctions.sort((a, b) => a.endTime - b.endTime);

    if (args.limit) {
      auctions = auctions.slice(0, args.limit);
    }

    // Get seller info for each auction
    const auctionsWithSellers = await Promise.all(
      auctions.map(async (auction) => {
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
        };
      })
    );

    return auctionsWithSellers;
  },
});

// Update auction
export const updateAuction = mutation({
  args: {
    auctionId: v.id("auctions"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    condition: v.optional(
      v.union(
        v.literal("new"),
        v.literal("like_new"),
        v.literal("good"),
        v.literal("fair")
      )
    ),
    images: v.optional(v.array(v.string())),
    startingBid: v.optional(v.number()),
    reservePrice: v.optional(v.number()),
    buyNowPrice: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("draft"),
        v.literal("scheduled"),
        v.literal("live"),
        v.literal("ended"),
        v.literal("sold"),
        v.literal("cancelled")
      )
    ),
  },
  handler: async (ctx, args) => {
    const { auctionId, ...updates } = args;
    await ctx.db.patch(auctionId, {
      ...updates,
      updatedAt: Date.now(),
    });
    return { success: true };
  },
});

// Increment view count
export const incrementViewCount = mutation({
  args: { auctionId: v.id("auctions") },
  handler: async (ctx, args) => {
    const auction = await ctx.db.get(args.auctionId);
    if (!auction) throw new Error("Auction not found");

    await ctx.db.patch(args.auctionId, {
      viewCount: auction.viewCount + 1,
    });
  },
});

// Get auctions by seller
export const getAuctionsBySeller = query({
  args: { sellerId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("auctions")
      .withIndex("by_seller", (q) => q.eq("sellerId", args.sellerId))
      .collect();
  },
});

// Get featured auctions (for homepage)
export const getFeaturedAuctions = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 8;

    // Get live auctions with most bids
    const liveAuctions = await ctx.db
      .query("auctions")
      .withIndex("by_status", (q) => q.eq("status", "live"))
      .collect();

    // Sort by bid count and view count
    liveAuctions.sort((a, b) => {
      const scoreA = a.bidCount * 2 + a.viewCount;
      const scoreB = b.bidCount * 2 + b.viewCount;
      return scoreB - scoreA;
    });

    const featured = liveAuctions.slice(0, limit);

    // Get seller info for each auction
    const featuredWithSellers = await Promise.all(
      featured.map(async (auction) => {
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
        };
      })
    );

    return featuredWithSellers;
  },
});

// Search auctions
export const searchAuctions = query({
  args: { searchTerm: v.string() },
  handler: async (ctx, args) => {
    const allAuctions = await ctx.db.query("auctions").collect();

    // Simple search in title and description
    const filtered = allAuctions.filter(
      (auction) =>
        auction.title.toLowerCase().includes(args.searchTerm.toLowerCase()) ||
        auction.description.toLowerCase().includes(args.searchTerm.toLowerCase())
    );

    // Get seller info for each auction
    const auctionsWithSellers = await Promise.all(
      filtered.map(async (auction) => {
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
        };
      })
    );

    return auctionsWithSellers;
  },
});
