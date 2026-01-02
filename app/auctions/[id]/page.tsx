"use client";

import { use } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useCountdown } from "@/hooks/useCountdown";
import { useAuth } from "@/hooks/useAuth";
import { calculateBidIncrement } from "@/lib/constants";
import { toast } from "sonner";
import { Heart, Eye, Clock, ShieldCheck, TrendingUp } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function AuctionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const [customBid, setCustomBid] = useState("");

  // Fetch auction data with real-time updates
  const auction = useQuery(api.auctions.getAuction, {
    auctionId: id as Id<"auctions">,
  });

  // Fetch bid history with real-time updates
  const bidHistory = useQuery(api.bids.getBidHistory, {
    auctionId: id as Id<"auctions">,
  });

  const { formattedTime, isExpired } = useCountdown(auction?.endTime || 0);

  // Mutations
  const placeBid = useMutation(api.bids.placeBid);
  const incrementView = useMutation(api.auctions.incrementViewCount);
  const addToWatchlist = useMutation(api.watchlist.addToWatchlist);

  // Increment view count on load
  useState(() => {
    if (auction) {
      incrementView({ auctionId: auction._id });
    }
  });

  const handlePlaceBid = async (amount: number) => {
    if (!user) {
      toast.error("Please sign in to place a bid");
      return;
    }

    if (!auction) return;

    try {
      await placeBid({
        auctionId: auction._id,
        bidderId: user._id,
        amount,
      });
      toast.success("Bid placed successfully!");
      setCustomBid("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to place bid");
    }
  };

  const handleAddToWatchlist = async () => {
    if (!user) {
      toast.error("Please sign in to add to watchlist");
      return;
    }

    if (!auction) return;

    try {
      await addToWatchlist({
        userId: user._id,
        auctionId: auction._id,
      });
      toast.success("Added to watchlist");
    } catch (error) {
      toast.error("Failed to add to watchlist");
    }
  };

  if (!auction) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <p>Loading auction...</p>
        </div>
        <Footer />
      </div>
    );
  }

  const quickBids = calculateBidIncrement(auction.currentBid);

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <Header />

      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          {/* Breadcrumbs */}
          <div className="flex items-center space-x-2 text-sm text-neutral-500 mb-6">
            <Link href="/" className="hover:text-neutral-700">Home</Link>
            <span>/</span>
            <Link href="/auctions" className="hover:text-neutral-700">Auctions</Link>
            <span>/</span>
            <Link href={`/auctions?category=${auction.category}`} className="hover:text-neutral-700">
              {auction.category}
            </Link>
            <span>/</span>
            <span className="text-neutral-900">#{auction._id.slice(-6)}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Image Gallery */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg overflow-hidden mb-4">
                <div className="relative aspect-[4/3] bg-neutral-100">
                  {auction.images[0] ? (
                    <Image
                      src={auction.images[0]}
                      alt={auction.title}
                      fill
                      className="object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-400">
                      No image
                    </div>
                  )}
                  {auction.status === "live" && (
                    <Badge className="absolute top-4 left-4 bg-red-500">
                      🔴 HOT LOT
                    </Badge>
                  )}
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute top-4 right-4"
                    onClick={handleAddToWatchlist}
                  >
                    <Heart className="h-4 w-4" />
                  </Button>
                  <button className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-md text-sm">
                    Fullscreen
                  </button>
                </div>
              </div>

              {/* Thumbnail Gallery */}
              {auction.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {auction.images.slice(0, 4).map((image, i) => (
                    <div
                      key={i}
                      className="relative aspect-square bg-neutral-100 rounded-lg overflow-hidden cursor-pointer border-2 border-transparent hover:border-blue-600"
                    >
                      <Image src={image} alt={`${auction.title} ${i + 1}`} fill className="object-cover" />
                    </div>
                  ))}
                </div>
              )}

              {/* Tabs: Description, Condition, etc. */}
              <Card className="mt-6 p-6">
                <Tabs defaultValue="description">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="description">Description</TabsTrigger>
                    <TabsTrigger value="condition">Condition</TabsTrigger>
                    <TabsTrigger value="shipping">Shipping</TabsTrigger>
                    <TabsTrigger value="seller">Seller</TabsTrigger>
                  </TabsList>

                  <TabsContent value="description" className="mt-4">
                    <h3 className="font-semibold mb-4">A Timeless Classic</h3>
                    <div className="prose prose-sm max-w-none">
                      <p>{auction.description}</p>
                    </div>
                  </TabsContent>

                  <TabsContent value="condition" className="mt-4">
                    <h3 className="font-semibold mb-4">Condition Report</h3>
                    <Badge variant="secondary">{auction.condition.replace("_", " ")}</Badge>
                    <p className="mt-4 text-sm text-neutral-600">
                      This item is in {auction.condition.replace("_", " ")} condition.
                    </p>
                  </TabsContent>

                  <TabsContent value="shipping" className="mt-4">
                    <h3 className="font-semibold mb-4">Shipping & Returns</h3>
                    <p className="text-sm text-neutral-600">
                      Shipping costs will be calculated after auction ends.
                    </p>
                  </TabsContent>

                  <TabsContent value="seller" className="mt-4">
                    {auction.seller && (
                      <div className="flex items-center space-x-4">
                        <Avatar className="h-16 w-16">
                          <AvatarImage src={auction.seller.image} />
                          <AvatarFallback>
                            {auction.seller.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold">{auction.seller.name}</h3>
                          <div className="flex items-center space-x-2 text-sm">
                            <span className="text-yellow-500">★</span>
                            <span>{auction.seller.rating || 0} (1.2k Reviews)</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </Card>
            </div>

            {/* Right: Bid Panel */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <h1 className="text-2xl font-bold mb-4">{auction.title}</h1>

                {/* Seller Info */}
                {auction.seller && (
                  <div className="flex items-center space-x-3 mb-6">
                    <Avatar>
                      <AvatarImage src={auction.seller.image} />
                      <AvatarFallback>
                        {auction.seller.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{auction.seller.name}</p>
                      <div className="flex items-center text-xs text-neutral-500">
                        <span className="text-blue-600">✓</span>
                        <span className="ml-1">Verified</span>
                        <span className="mx-1">•</span>
                        <span>★ 4.9 (1.2k Reviews)</span>
                      </div>
                    </div>
                  </div>
                )}

                <Separator className="my-4" />

                {/* Current Bid */}
                <div className="mb-4">
                  <p className="text-sm text-neutral-500 mb-1">CURRENT BID</p>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-4xl font-bold text-blue-600">
                      ${auction.currentBid.toLocaleString()}
                    </span>
                    <span className="text-neutral-500">USD</span>
                  </div>
                  <div className="h-2 bg-neutral-100 rounded-full mt-2">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: "75%" }}></div>
                  </div>
                </div>

                {/* Time Remaining */}
                <div className="flex items-center space-x-2 text-red-500 mb-6">
                  <Clock className="h-4 w-4" />
                  <span className="font-medium">Ends in {formattedTime}</span>
                </div>

                {/* Quick Bid Buttons */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {quickBids.map((increment) => (
                    <Button
                      key={increment}
                      variant="outline"
                      onClick={() => handlePlaceBid(auction.currentBid + increment)}
                      disabled={!user || isExpired}
                    >
                      +${increment}
                    </Button>
                  ))}
                </div>

                {/* Custom Bid */}
                <div className="mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500">
                        $
                      </span>
                      <Input
                        type="number"
                        placeholder={String(auction.currentBid + quickBids[0])}
                        value={customBid}
                        onChange={(e) => setCustomBid(e.target.value)}
                        className="pl-7"
                        disabled={!user || isExpired}
                      />
                    </div>
                  </div>
                </div>

                {/* Place Bid Button */}
                <Button
                  size="lg"
                  className="w-full mb-4"
                  onClick={() => handlePlaceBid(Number(customBid) || auction.currentBid + quickBids[0])}
                  disabled={!user || isExpired}
                >
                  Place Bid 🔨
                </Button>

                <p className="text-xs text-center text-neutral-500 mb-4">
                  Reserve price has been met. <span className="text-blue-600 cursor-pointer">Terms apply</span>
                </p>

                <Separator className="my-4" />

                {/* Bid History */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold">Bid History</h3>
                    <button className="text-sm text-blue-600 hover:underline">View All</button>
                  </div>

                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {bidHistory && bidHistory.length > 0 ? (
                      bidHistory.slice(0, 5).map((bid) => (
                        <div key={bid._id} className="flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-2">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={bid.bidder?.image} />
                              <AvatarFallback className="text-xs">
                                {bid.bidder?.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{bid.bidder?.name}</span>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">${bid.amount.toLocaleString()}</p>
                            <p className="text-xs text-neutral-500">
                              {new Date(bid.createdAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-neutral-500">No bids yet. Be the first!</p>
                    )}
                  </div>
                </div>

                <Separator className="my-4" />

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2 text-neutral-600">
                    <TrendingUp className="h-4 w-4" />
                    <span>{auction.bidCount} bids</span>
                  </div>
                  <div className="flex items-center space-x-2 text-neutral-600">
                    <Eye className="h-4 w-4" />
                    <span>{auction.viewCount} views</span>
                  </div>
                </div>

                {/* Badges */}
                <div className="mt-6 space-y-2">
                  <div className="flex items-center space-x-2 text-sm text-green-600">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Authenticity Guarantee</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-blue-600">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Insured Shipping</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
