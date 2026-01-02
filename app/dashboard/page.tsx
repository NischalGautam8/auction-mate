"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  TrendingUp,
  Package,
  Eye,
  DollarSign,
  ChevronRight,
  Clock,
  AlertCircle,
  CheckCircle2,
  Heart,
  Settings as SettingsIcon,
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();

  // Fetch dashboard data
  const activeBids = useQuery(api.bids.getUserBids, user ? { userId: user._id } : "skip");
  const watchlist = useQuery(api.watchlist.getUserWatchlist, user ? { userId: user._id } : "skip");
  const sellingItems = useQuery(
    api.auctions.getAuctionsBySeller,
    user ? { sellerId: user._id } : "skip"
  );

  // Calculate stats
  const stats = {
    activeBids: activeBids?.length || 0,
    itemsToShip: sellingItems?.filter((item) => item.status === "sold").length || 0,
    watchlistCount: watchlist?.length || 0,
    walletBalance: 1240.5, // Mock data
  };

  const recentActiveBids = activeBids?.slice(0, 3) || [];
  const recentWatchlist = watchlist?.slice(0, 4) || [];

  // Mock alerts
  const alerts = [
    {
      id: 1,
      type: "warning",
      icon: AlertCircle,
      title: "Outbid on MacBook Pro",
      description: "User User882 bid $10 higher than you.",
      action: "Bid Back ($1,250)",
      time: "2m ago",
    },
    {
      id: 2,
      type: "success",
      icon: CheckCircle2,
      title: "Payment Received",
      description: "Buyer paid for Vintage Lamp. Time to ship!",
      action: "Print Label",
      time: "1h ago",
    },
    {
      id: 3,
      type: "info",
      icon: Clock,
      title: "Auction Ending Soon",
      description: '"Gaming Monitor" on your watchlist ends in 15 mins.',
      action: "View Item",
      time: "15m ago",
    },
  ];

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 max-w-md text-center">
          <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
          <p className="text-gray-600 mb-6">
            You need to sign in to view your dashboard.
          </p>
          <Button onClick={() => router.push("/login")}>Sign In</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-gray-600">
          Welcome back, {user.name}! Here is an overview of your auction activity.
        </p>
        <p className="text-sm text-gray-500 mt-1">Last login: Today, 9:41 AM</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Active Bids */}
        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Active Bids</p>
              <h3 className="text-3xl font-bold mt-2">{stats.activeBids}</h3>
              <p className="text-sm text-green-600 flex items-center gap-1 mt-2">
                <TrendingUp className="h-3 w-3" />
                +2 this week
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </Card>

        {/* Items to Ship */}
        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Items to Ship</p>
              <h3 className="text-3xl font-bold mt-2">{stats.itemsToShip}</h3>
              <p className="text-sm text-gray-600 mt-2">Pending labels</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <Package className="h-5 w-5 text-orange-600" />
            </div>
          </div>
        </Card>

        {/* Watchlist Count */}
        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Watchlist Count</p>
              <h3 className="text-3xl font-bold mt-2">{stats.watchlistCount}</h3>
              <p className="text-sm text-green-600 flex items-center gap-1 mt-2">
                <TrendingUp className="h-3 w-3" />5 ending soon
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Eye className="h-5 w-5 text-purple-600" />
            </div>
          </div>
        </Card>

        {/* Wallet Balance */}
        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Wallet Balance</p>
              <h3 className="text-3xl font-bold mt-2">
                ${stats.walletBalance.toLocaleString()}
              </h3>
              <p className="text-sm text-green-600 flex items-center gap-1 mt-2">
                <TrendingUp className="h-3 w-3" />+ $240 added
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Bids */}
        <div className="lg:col-span-2">
          <Card>
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Active Bids</h2>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard/bids" className="text-blue-600">
                    View All
                  </Link>
                </Button>
              </div>
            </div>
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
                  {/* Mock data rows */}
                  <tr className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden">
                          <img
                            src="https://images.unsplash.com/photo-1564466809058-bf4114d55352"
                            alt="Camera"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Vintage Leica M3</p>
                          <p className="text-xs text-gray-500">Cameras</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold">$1,450.00</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-600">$1,800.00</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-orange-600 font-medium flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        45m
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="secondary" className="bg-green-100 text-green-700">
                        Winning
                      </Badge>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden">
                          <img
                            src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e"
                            alt="Headphones"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Sony WH-1000XM4</p>
                          <p className="text-xs text-gray-500">Audio</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold">$210.00</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-600">$200.00</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 font-medium">2h 15m</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="secondary" className="bg-red-100 text-red-700">
                        Outbid
                      </Badge>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden">
                          <img
                            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7"
                            alt="Chair"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Eames Lounge Chair</p>
                          <p className="text-xs text-gray-500">Furniture</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold">$3,200.00</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-600">$3,500.00</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 font-medium">1d 4h</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="secondary" className="bg-green-100 text-green-700">
                        Winning
                      </Badge>
                    </td>
                  </tr>
                </tbody>
              </table>
              {recentActiveBids.length === 0 && (
                <div className="p-12 text-center">
                  <p className="text-gray-500">No active bids yet</p>
                  <Button variant="link" asChild className="mt-2">
                    <Link href="/auctions">Browse Auctions</Link>
                  </Button>
                </div>
              )}
            </div>
            <div className="p-4 border-t bg-gray-50 text-center">
              <Button variant="link" size="sm" asChild>
                <Link href="/dashboard/bids" className="text-blue-600">
                  Show 5 more items
                </Link>
              </Button>
            </div>
          </Card>
        </div>

        {/* Alerts Panel */}
        <div className="lg:col-span-1">
          <Card>
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Alerts</h2>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <SettingsIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="divide-y">
              {alerts.map((alert) => {
                const Icon = alert.icon;
                return (
                  <div key={alert.id} className="p-4 hover:bg-gray-50 transition">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          alert.type === "warning"
                            ? "bg-red-100"
                            : alert.type === "success"
                            ? "bg-green-100"
                            : "bg-blue-100"
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 ${
                            alert.type === "warning"
                              ? "text-red-600"
                              : alert.type === "success"
                              ? "text-green-600"
                              : "text-blue-600"
                          }`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p className="font-semibold text-sm">{alert.title}</p>
                          <span className="text-xs text-gray-500 shrink-0">
                            {alert.time}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                        <Button
                          size="sm"
                          variant="link"
                          className={`h-auto p-0 ${
                            alert.type === "warning"
                              ? "text-red-600"
                              : alert.type === "success"
                              ? "text-green-600"
                              : "text-blue-600"
                          }`}
                        >
                          {alert.action}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* My Watchlist */}
      <Card className="mt-6">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">My Watchlist</h2>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <ChevronRight className="h-4 w-4 rotate-180" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Mock watchlist items */}
            {[
              {
                id: 1,
                title: "Custom Mech Keyboard",
                currentBid: "$140.00",
                timeLeft: "2h left",
                image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3",
              },
              {
                id: 2,
                title: "Vintage Levi's Jacket",
                currentBid: "$85.00",
                timeLeft: "2d left",
                image: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2",
              },
              {
                id: 3,
                title: "Handmade Ceramic Vase",
                currentBid: "$45.00",
                timeLeft: "1d 12h",
                image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d",
              },
              {
                id: 4,
                title: "DJI Mini 2 Drone",
                currentBid: "$299.00",
                timeLeft: "5d left",
                image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f",
              },
            ].map((item) => (
              <Card key={item.id} className="overflow-hidden group cursor-pointer hover:shadow-lg transition">
                <div className="relative aspect-square bg-gray-200">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <button className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition">
                    <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-sm mb-2 line-clamp-1">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500">Current Bid</p>
                      <p className="font-bold">{item.currentBid}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {item.timeLeft}
                    </Badge>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </Card>

      {/* Recent Transactions */}
      <Card className="mt-6">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Transactions</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/history" className="text-blue-600">
                View History
              </Link>
            </Button>
          </div>
        </div>
        <div className="divide-y">
          <div className="p-6 flex items-center gap-4 hover:bg-gray-50 transition">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Sold: Vintage Film Camera</p>
              <p className="text-sm text-gray-600">Oct 24, 2023</p>
            </div>
            <p className="text-lg font-bold text-green-600">+$250.00</p>
          </div>
          <div className="p-6 flex items-center gap-4 hover:bg-gray-50 transition">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-blue-600 rotate-180" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Bought: Mechanical Keyboard Keycaps</p>
              <p className="text-sm text-gray-600">Oct 21, 2023</p>
            </div>
            <p className="text-lg font-bold text-gray-900">-$45.00</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
