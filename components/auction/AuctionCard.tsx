"use client";

import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Eye, Heart } from "lucide-react";
import { AuctionWithSeller } from "@/types";
import { useCountdown } from "@/hooks/useCountdown";
import { Button } from "@/components/ui/button";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface AuctionCardProps {
  auction: AuctionWithSeller;
  isInWatchlist?: boolean;
}

export function AuctionCard({ auction, isInWatchlist = false }: AuctionCardProps) {
  const { formattedTime, isExpired } = useCountdown(auction.endTime);
  const { user } = useAuth();
  const addToWatchlist = useMutation(api.watchlist.addToWatchlist);
  const removeFromWatchlist = useMutation(api.watchlist.removeFromWatchlist);

  const handleWatchlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error("Please sign in to add to watchlist");
      return;
    }

    try {
      if (isInWatchlist) {
        await removeFromWatchlist({
          userId: user._id,
          auctionId: auction._id,
        });
        toast.success("Removed from watchlist");
      } else {
        await addToWatchlist({
          userId: user._id,
          auctionId: auction._id,
        });
        toast.success("Added to watchlist");
      }
    } catch (error) {
      toast.error("Failed to update watchlist");
    }
  };

  const getStatusColor = () => {
    if (isExpired) return "bg-gray-500";
    if (auction.status === "live") return "bg-red-500";
    if (auction.status === "scheduled") return "bg-blue-500";
    return "bg-gray-500";
  };

  const getStatusLabel = () => {
    if (isExpired) return "Ended";
    if (auction.status === "live") return "🔴 HOT LOT";
    if (auction.status === "scheduled") return "Upcoming";
    return auction.status;
  };

  return (
    <Link href={`/auctions/${auction._id}`}>
      <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
          {auction.images[0] ? (
            <Image
              src={auction.images[0]}
              alt={auction.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-neutral-400">
              No image
            </div>
          )}

          {/* Status Badge */}
          {auction.status === "live" && (
            <Badge
              className={`absolute top-2 left-2 ${getStatusColor()} text-white`}
            >
              {getStatusLabel()}
            </Badge>
          )}

          {/* Watchlist Button */}
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleWatchlist}
          >
            <Heart
              className={`h-4 w-4 ${isInWatchlist ? "fill-red-500 text-red-500" : ""}`}
            />
          </Button>

          {/* Time Remaining */}
          <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md flex items-center space-x-1 text-xs font-medium">
            <Clock className="h-3 w-3 text-red-500" />
            <span className="text-red-500">{formattedTime}</span>
          </div>
        </div>

        <CardContent className="p-4">
          {/* Title */}
          <h3 className="font-semibold text-lg line-clamp-2 mb-2">
            {auction.title}
          </h3>

          {/* Current Bid */}
          <div className="mb-2">
            <p className="text-xs text-neutral-500">CURRENT BID</p>
            <p className="text-2xl font-bold text-blue-600">
              ${auction.currentBid.toLocaleString()}
              <span className="text-sm text-neutral-500 ml-1">USD</span>
            </p>
          </div>

          {/* Stats */}
          <div className="flex items-center space-x-4 text-xs text-neutral-500">
            <span>{auction.bidCount} Bids</span>
            <span className="flex items-center space-x-1">
              <Eye className="h-3 w-3" />
              <span>{auction.viewCount}</span>
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
