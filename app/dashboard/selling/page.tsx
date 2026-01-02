"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { Plus, MoreVertical, Eye, TrendingUp } from "lucide-react";

export default function SellingPage() {
  const { user } = useAuth();
  const sellingItems = useQuery(
    api.auctions.getAuctionsBySeller,
    user ? { sellerId: user._id } : "skip"
  );

  const activeItems = sellingItems?.filter((item) => item.status === "live") || [];
  const draftItems = sellingItems?.filter((item) => item.status === "draft") || [];
  const soldItems = sellingItems?.filter((item) => item.status === "sold") || [];

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Selling</h1>
          <p className="text-gray-600">
            Manage your listings and track sales performance.
          </p>
        </div>
        <Button asChild className="bg-blue-600 hover:bg-blue-700">
          <Link href="/sell">
            <Plus className="h-5 w-5 mr-2" />
            Create Listing
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList>
          <TabsTrigger value="active">
            Active ({activeItems.length})
          </TabsTrigger>
          <TabsTrigger value="drafts">
            Drafts ({draftItems.length})
          </TabsTrigger>
          <TabsTrigger value="sold">
            Sold ({soldItems.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <div className="grid grid-cols-1 gap-6">
            {activeItems.length > 0 ? (
              activeItems.map((item) => (
                <Card key={item._id} className="p-6">
                  <div className="flex gap-6">
                    <div className="w-32 h-32 rounded-lg bg-gray-200 overflow-hidden shrink-0">
                      {item.images?.[0] && (
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-semibold mb-1">{item.title}</h3>
                          <p className="text-sm text-gray-600">{item.category}</p>
                        </div>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-5 w-5" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-4 gap-4 mt-4">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Current Bid</p>
                          <p className="text-lg font-bold">
                            ${item.currentBid.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Bids</p>
                          <p className="text-lg font-semibold flex items-center gap-1">
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            {item.bidCount}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Watchers</p>
                          <p className="text-lg font-semibold flex items-center gap-1">
                            <Eye className="h-4 w-4 text-blue-600" />
                            {item.watchCount}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Time Left</p>
                          <p className="text-lg font-semibold">
                            {item.endTime > Date.now()
                              ? `${Math.floor((item.endTime - Date.now()) / (1000 * 60 * 60))}h`
                              : "Ended"}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/auctions/${item._id}`}>View Listing</Link>
                        </Button>
                        <Button variant="outline" size="sm">
                          View Bids
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-12 text-center">
                <p className="text-gray-500 mb-4">No active listings</p>
                <Button variant="link" asChild>
                  <Link href="/sell">Create Your First Listing</Link>
                </Button>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="drafts">
          <div className="grid grid-cols-1 gap-6">
            {draftItems.length > 0 ? (
              draftItems.map((item) => (
                <Card key={item._id} className="p-6">
                  <div className="flex gap-6">
                    <div className="w-32 h-32 rounded-lg bg-gray-200 overflow-hidden shrink-0">
                      {item.images?.[0] && (
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-semibold mb-1">{item.title}</h3>
                          <Badge variant="secondary">Draft</Badge>
                        </div>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-5 w-5" />
                        </Button>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        Last edited: {new Date(item.updatedAt).toLocaleDateString()}
                      </p>
                      <div className="flex gap-2 mt-4">
                        <Button size="sm" asChild>
                          <Link href={`/sell?draft=${item._id}`}>Continue Editing</Link>
                        </Button>
                        <Button variant="outline" size="sm">
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-12 text-center">
                <p className="text-gray-500 mb-4">No draft listings</p>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="sold">
          <div className="grid grid-cols-1 gap-6">
            {soldItems.length > 0 ? (
              soldItems.map((item) => (
                <Card key={item._id} className="p-6">
                  <div className="flex gap-6">
                    <div className="w-32 h-32 rounded-lg bg-gray-200 overflow-hidden shrink-0">
                      {item.images?.[0] && (
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-semibold mb-1">{item.title}</h3>
                          <Badge className="bg-green-100 text-green-700">Sold</Badge>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mt-4">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Final Price</p>
                          <p className="text-lg font-bold text-green-600">
                            ${item.currentBid.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Total Bids</p>
                          <p className="text-lg font-semibold">{item.bidCount}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Sold Date</p>
                          <p className="text-sm font-semibold">
                            {new Date(item.endTime).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button size="sm">Print Label</Button>
                        <Button variant="outline" size="sm">
                          Contact Buyer
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-12 text-center">
                <p className="text-gray-500 mb-4">No sold items yet</p>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
