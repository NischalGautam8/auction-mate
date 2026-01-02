import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getMinimumBidIncrement } from "../lib/constants";

// Place a bid
export const placeBid = mutation({
  args: {
    auctionId: v.id("auctions"),
    bidderId: v.id("users"),
    amount: v.number(),
  },
  handler: async (ctx, args) => {
    const auction = await ctx.db.get(args.auctionId);
    if (!auction) throw new Error("Auction not found");

    // Validate auction status
    if (auction.status !== "live") {
      throw new Error("Auction is not live");
    }

    // Validate auction hasn't ended
    if (Date.now() > auction.endTime) {
      throw new Error("Auction has ended");
    }

    // Validate bid amount
    const minIncrement = getMinimumBidIncrement(auction.currentBid);
    const minBidAmount = auction.currentBid + minIncrement;

    if (args.amount < minBidAmount) {
      throw new Error(`Bid must be at least $${minBidAmount.toFixed(2)}`);
    }

    // Check if there's a buyNowPrice and if bid meets it
    const isBuyNow = auction.buyNowPrice && args.amount >= auction.buyNowPrice;

    // Mark all previous bids as not winning
    const previousBids = await ctx.db
      .query("bids")
      .withIndex("by_auction", (q) => q.eq("auctionId", args.auctionId))
      .collect();

    for (const bid of previousBids) {
      await ctx.db.patch(bid._id, { isWinning: false });
    }

    // Create new bid
    const bidId = await ctx.db.insert("bids", {
      auctionId: args.auctionId,
      bidderId: args.bidderId,
      amount: args.amount,
      createdAt: Date.now(),
      isWinning: true,
    });

    // Update auction
    await ctx.db.patch(args.auctionId, {
      currentBid: args.amount,
      bidCount: auction.bidCount + 1,
      ...(isBuyNow && {
        status: "ended" as const,
        winnerId: args.bidderId,
      }),
    });

    return {
      bidId,
      isBuyNow,
    };
  },
});

// Get bid history for an auction
export const getBidHistory = query({
  args: { auctionId: v.id("auctions") },
  handler: async (ctx, args) => {
    const bids = await ctx.db
      .query("bids")
      .withIndex("by_auction", (q) => q.eq("auctionId", args.auctionId))
      .collect();

    // Sort by amount descending (highest first)
    bids.sort((a, b) => b.amount - a.amount);

    // Get bidder info for each bid
    const bidsWithBidders = await Promise.all(
      bids.map(async (bid) => {
        const bidder = await ctx.db.get(bid.bidderId);
        return {
          ...bid,
          bidder: bidder
            ? {
                _id: bidder._id,
                name: bidder.name,
                image: bidder.image,
              }
            : null,
        };
      })
    );

    return bidsWithBidders;
  },
});

// Get user's active bids
export const getUserActiveBids = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const bids = await ctx.db
      .query("bids")
      .withIndex("by_bidder", (q) => q.eq("bidderId", args.userId))
      .collect();

    // Get unique auctions
    const auctionIds = [...new Set(bids.map((bid) => bid.auctionId))];

    // Get auction details for each
    const auctionsWithBids = await Promise.all(
      auctionIds.map(async (auctionId) => {
        const auction = await ctx.db.get(auctionId);
        if (!auction || !["live", "ended"].includes(auction.status)) return null;

        // Get user's highest bid on this auction
        const userBids = bids
          .filter((bid) => bid.auctionId === auctionId)
          .sort((a, b) => b.amount - a.amount);

        const maxBid = userBids[0];
        const isWinning = maxBid?.isWinning || false;

        return {
          auction,
          maxBid: maxBid.amount,
          currentBid: auction.currentBid,
          isWinning,
          timeLeft: auction.endTime - Date.now(),
        };
      })
    );

    return auctionsWithBids.filter((item) => item !== null);
  },
});

// Check if user is winning an auction
export const isUserWinning = query({
  args: {
    auctionId: v.id("auctions"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const bids = await ctx.db
      .query("bids")
      .withIndex("by_auction", (q) => q.eq("auctionId", args.auctionId))
      .collect();

    const winningBid = bids.find((bid) => bid.isWinning);

    return winningBid?.bidderId === args.userId;
  },
});

// Get user's bid on specific auction
export const getUserBidOnAuction = query({
  args: {
    auctionId: v.id("auctions"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const bids = await ctx.db
      .query("bids")
      .withIndex("by_bidder", (q) => q.eq("bidderId", args.userId))
      .collect();

    const auctionBids = bids
      .filter((bid) => bid.auctionId === args.auctionId)
      .sort((a, b) => b.amount - a.amount);

    return auctionBids[0] || null;
  },
});
