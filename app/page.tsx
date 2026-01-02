"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AuctionCard } from "@/components/auction/AuctionCard";
import { CategoryFilter } from "@/components/auction/CategoryFilter";
import { Search, TrendingUp, Shield, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function HomePage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch featured auctions
  const featuredAuctions = useQuery(api.auctions.getFeaturedAuctions, { limit: 8 });

  // Fetch filtered auctions
  const auctions = useQuery(
    api.auctions.getAuctions,
    selectedCategory
      ? { category: selectedCategory, status: "live", limit: 12 }
      : { status: "live", limit: 12 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 text-white py-20 overflow-hidden">
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                Find your next treasure
              </h1>
              <p className="text-xl text-blue-100 mb-8">
                Bid on thousands of unique items from reliable sellers worldwide.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 h-5 w-5" />
                  <Input
                    type="search"
                    placeholder="Search for collectibles, art, electronics..."
                    className="pl-12 pr-32 py-6 text-lg rounded-full bg-white text-black"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Button
                    type="submit"
                    size="lg"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 rounded-full"
                  >
                    Search
                  </Button>
                </div>
              </form>

              {/* Trust Indicators */}
              <div className="flex flex-wrap justify-center gap-8 mt-12 text-sm">
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Verified Sellers</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Buyer Protection</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter */}
        <section className="py-8 border-b bg-white">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Browse by Category</h2>
              <Link href="/auctions" className="text-sm text-blue-600 hover:underline">
                View All →
              </Link>
            </div>
            <CategoryFilter
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        </section>

        {/* Featured Auctions */}
        {featuredAuctions && featuredAuctions.length > 0 && (
          <section className="py-12">
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Featured Auctions</h2>
                  <p className="text-neutral-600">Curated selections ending soon</p>
                </div>
                <Badge variant="secondary" className="text-xs">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  TRENDING
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredAuctions.map((auction) => (
                  <AuctionCard key={auction._id} auction={auction} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Live Auctions Grid */}
        <section className="py-12 bg-white">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">
                  {selectedCategory ? `${selectedCategory} Auctions` : "Live Auctions"}
                </h2>
                <p className="text-neutral-600">
                  {auctions?.length || 0} active auctions
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <select className="border rounded-lg px-3 py-2 text-sm">
                  <option>Ending Soonest</option>
                  <option>Newly Listed</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Most Bids</option>
                </select>
              </div>
            </div>

            {auctions && auctions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {auctions.map((auction) => (
                  <AuctionCard key={auction._id} auction={auction} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Clock className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-neutral-600 mb-2">
                  No live auctions yet
                </h3>
                <p className="text-neutral-500">
                  Check back soon for new listings!
                </p>
              </div>
            )}

            {auctions && auctions.length >= 12 && (
              <div className="text-center mt-8">
                <Button variant="outline" size="lg" asChild>
                  <Link href="/auctions">Load More Auctions</Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Deal of the Day - Mock Section */}
        <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <Badge className="bg-white/20 text-white mb-4">
                DEAL OF THE DAY
              </Badge>
              <h2 className="text-4xl font-bold mb-4">
                Rare 1st Edition Comic Collection
              </h2>
              <p className="text-xl text-blue-100 mb-8">
                A pristine collection of silver age comics. Includes certified grading. Don't miss this once-in-a-lifetime auction.
              </p>

              <div className="flex items-center justify-center space-x-8 mb-8">
                <div>
                  <div className="text-4xl font-bold">04</div>
                  <div className="text-sm text-blue-100">Hours</div>
                </div>
                <div className="text-4xl">:</div>
                <div>
                  <div className="text-4xl font-bold">23</div>
                  <div className="text-sm text-blue-100">Mins</div>
                </div>
                <div className="text-4xl">:</div>
                <div>
                  <div className="text-4xl font-bold">12</div>
                  <div className="text-sm text-blue-100">Secs</div>
                </div>
              </div>

              <Button size="lg" variant="secondary" asChild>
                <Link href="/auctions">View Auction</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
