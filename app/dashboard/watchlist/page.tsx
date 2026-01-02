"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";

export default function WatchlistPage() {
  const { user } = useAuth();
  const watchlist = useQuery(api.watchlist.getUserWatchlist, user ? { userId: user._id } : "skip");
  const removeFromWatchlist = useMutation(api.watchlist.removeFromWatchlist);

  const handleRemove = async (auctionId: any) => {
    if (!user) return;
    try {
      await removeFromWatchlist({ userId: user._id, auctionId });
      toast.success("Removed from watchlist");
    } catch (error) {
      toast.error("Failed to remove from watchlist");
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Watchlist</h1>
        <p className="text-gray-600">
          Items you're watching ({watchlist?.length || 0})
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {watchlist && watchlist.length > 0 ? (
          watchlist.map((item: any) => (
            <Card
              key={item._id}
              className="overflow-hidden group cursor-pointer hover:shadow-lg transition"
            >
              <Link href={`/auctions/${item._id}`}>
                <div className="relative aspect-square bg-gray-200">
                  {item.images?.[0] && (
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </Link>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-sm line-clamp-2 flex-1">
                    {item.title}
                  </h3>
                  <button
                    onClick={() => handleRemove(item._id)}
                    className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition shrink-0"
                  >
                    <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">Current Bid</p>
                    <p className="font-bold">${item.currentBid.toFixed(2)}</p>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {item.endTime > Date.now()
                      ? `${Math.floor((item.endTime - Date.now()) / (1000 * 60 * 60))}h left`
                      : "Ended"}
                  </Badge>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <div className="col-span-full">
            <Card className="p-12 text-center">
              <p className="text-gray-500 mb-4">Your watchlist is empty</p>
              <Button variant="link" asChild>
                <Link href="/auctions">Browse Auctions</Link>
              </Button>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
