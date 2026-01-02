import { internalMutation } from "./_generated/server";

// Update auction statuses based on time
export const updateAuctionStatuses = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // Start scheduled auctions
    const scheduledAuctions = await ctx.db
      .query("auctions")
      .withIndex("by_status", (q) => q.eq("status", "scheduled"))
      .collect();

    for (const auction of scheduledAuctions) {
      if (auction.scheduledStartTime <= now) {
        await ctx.db.patch(auction._id, {
          status: "live",
          updatedAt: now,
        });
      }
    }

    // End expired live auctions
    const liveAuctions = await ctx.db
      .query("auctions")
      .withIndex("by_status", (q) => q.eq("status", "live"))
      .collect();

    for (const auction of liveAuctions) {
      if (auction.endTime <= now) {
        // Find the winning bid
        const bids = await ctx.db
          .query("bids")
          .withIndex("by_auction", (q) => q.eq("auctionId", auction._id))
          .collect();

        const winningBid = bids.find((bid) => bid.isWinning);

        // Check if reserve price was met (if set)
        const reserveMet = !auction.reservePrice ||
          (winningBid && winningBid.amount >= auction.reservePrice);

        await ctx.db.patch(auction._id, {
          status: "ended",
          winnerId: reserveMet && winningBid ? winningBid.bidderId : undefined,
          updatedAt: now,
        });
      }
    }
  },
});
