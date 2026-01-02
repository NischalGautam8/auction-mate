import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  notifications: defineTable({
   userId: v.id("users"),
   type: v.string(), // "outbid" initially, allows future expansion
   title: v.string(),
   message: v.string(),
   auctionId: v.id("auctions"),
   auctionTitle: v.string(), // Denormalized for display without extra query
   outbidAmount: v.number(), // User's previous bid
   newBidAmount: v.number(), // New winning bid
   read: v.boolean(),
   createdAt: v.number(),
 })
   .index("by_user", ["userId", "createdAt"])
   .index("by_user_read", ["userId", "read", "createdAt"]),
  // Users table - synced with BetterAuth
  users: defineTable({
    email: v.string(),
    name: v.string(),
    image: v.optional(v.string()),
    passwordHash: v.optional(v.string()),
    emailVerified: v.optional(v.boolean()),
    // Custom fields
    bio: v.optional(v.string()),
    rating: v.optional(v.number()),
    totalSales: v.number(),
    totalPurchases: v.number(),
    createdAt: v.number(),
  })
    .index("by_email", ["email"]),

  // Auctions table
  auctions: defineTable({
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
    images: v.array(v.string()), // Cloudinary URLs

    // Pricing
    startingBid: v.number(),
    reservePrice: v.optional(v.number()),
    buyNowPrice: v.optional(v.number()),
    currentBid: v.number(),

    // Timing
    scheduledStartTime: v.number(), // Unix timestamp
    duration: v.number(), // Duration in milliseconds
    endTime: v.number(), // Calculated: scheduledStartTime + duration

    // Status
    status: v.union(
      v.literal("draft"),
      v.literal("scheduled"),
      v.literal("live"),
      v.literal("ended"),
      v.literal("sold"),
      v.literal("cancelled")
    ),

    // Stats
    bidCount: v.number(),
    watchCount: v.number(),
    viewCount: v.number(),

    // Winner
    winnerId: v.optional(v.id("users")),

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_seller", ["sellerId"])
    .index("by_status", ["status"])
    .index("by_category", ["category"])
    .index("by_end_time", ["endTime"]),

  // Bids table
  bids: defineTable({
    auctionId: v.id("auctions"),
    bidderId: v.id("users"),
    amount: v.number(),
    createdAt: v.number(),
    isWinning: v.boolean(),
  })
    .index("by_auction", ["auctionId"])
    .index("by_bidder", ["bidderId"])
    .index("by_auction_amount", ["auctionId", "amount"]),

  // Watchlist table
  watchlist: defineTable({
    userId: v.id("users"),
    auctionId: v.id("auctions"),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_auction", ["auctionId"])
    .index("by_user_auction", ["userId", "auctionId"]),

  // Sessions table for BetterAuth
  sessions: defineTable({
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
    createdAt: v.number(),
  })
    .index("by_token", ["token"])
    .index("by_user", ["userId"]),
});

