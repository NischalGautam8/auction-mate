"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Clock, TrendingUp } from "lucide-react";

export default function BidsPage() {
  const { user } = useAuth();
  const userBids = useQuery(api.bids.getUserBids, user ? { userId: user._id } : "skip");

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Active Bids</h1>
        <p className="text-gray-600">Track all your active bids and their status.</p>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ITEM
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  CURRENT BID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  MAX BID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  TIME LEFT
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  STATUS
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {userBids && userBids.length > 0 ? (
                userBids.map((bid: any) => (
                  <tr key={bid._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <Link href={`/auctions/${bid.auction._id}`}>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden">
                            {bid.auction.images?.[0] && (
                              <img
                                src={bid.auction.images[0]}
                                alt={bid.auction.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-sm hover:text-blue-600">
                              {bid.auction.title}
                            </p>
                            <p className="text-xs text-gray-500">{bid.auction.category}</p>
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold">${bid.auction.currentBid.toFixed(2)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-600">${bid.amount.toFixed(2)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 font-medium flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {bid.auction.endTime > Date.now()
                          ? `${Math.floor((bid.auction.endTime - Date.now()) / (1000 * 60 * 60))}h left`
                          : "Ended"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant="secondary"
                        className={
                          bid.isWinning
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }
                      >
                        {bid.isWinning ? "Winning" : "Outbid"}
                      </Badge>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <p className="text-gray-500 mb-4">No active bids yet</p>
                    <Button variant="link" asChild>
                      <Link href="/auctions">Browse Auctions</Link>
                    </Button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
