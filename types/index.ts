import { Doc, Id } from "@/convex/_generated/dataModel";

export type User = Doc<"users">;
export type Auction = Doc<"auctions">;
export type Bid = Doc<"bids">;
export type WatchlistItem = Doc<"watchlist">;

export type AuctionStatus =
  | "draft"
  | "scheduled"
  | "live"
  | "ended"
  | "sold"
  | "cancelled";

export type AuctionCondition = "new" | "like_new" | "good" | "fair";

export type AuctionWithSeller = Auction & {
  seller: {
    _id: Id<"users">;
    name: string;
    image?: string;
    rating?: number;
  } | null;
};

export type BidWithBidder = Bid & {
  bidder: {
    _id: Id<"users">;
    name: string;
    image?: string;
  } | null;
};

export type UserStats = {
  activeBids: number;
  itemsToShip: number;
  watchlistCount: number;
  totalSales: number;
  totalPurchases: number;
  rating: number;
};
