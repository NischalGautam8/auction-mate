import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-neutral-900 text-white mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <span className="text-lg font-bold">AuctionHouse</span>
            </div>
            <p className="text-sm text-neutral-400">
              The premier marketplace for unique collectibles, antiques, and treasures.
              Secure bidding, verified sellers.
            </p>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="font-semibold mb-4">Marketplace</h3>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li>
                <Link href="/auctions" className="hover:text-white transition">
                  Browse Auctions
                </Link>
              </li>
              <li>
                <Link href="/auctions?category=watches" className="hover:text-white transition">
                  Featured Items
                </Link>
              </li>
              <li>
                <Link href="/auctions?status=ending-soon" className="hover:text-white transition">
                  Ending Soon
                </Link>
              </li>
              <li>
                <Link href="/sellers" className="hover:text-white transition">
                  Sellers
                </Link>
              </li>
            </ul>
          </div>

          {/* My Account */}
          <div>
            <h3 className="font-semibold mb-4">My Account</h3>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li>
                <Link href="/dashboard" className="hover:text-white transition">
                  Profile
                </Link>
              </li>
              <li>
                <Link href="/dashboard/watchlist" className="hover:text-white transition">
                  Watchlist
                </Link>
              </li>
              <li>
                <Link href="/dashboard/bids" className="hover:text-white transition">
                  My Bids
                </Link>
              </li>
              <li>
                <Link href="/dashboard/settings" className="hover:text-white transition">
                  Settings
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li>
                <Link href="/help" className="hover:text-white transition">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/trust-safety" className="hover:text-white transition">
                  Trust & Safety
                </Link>
              </li>
              <li>
                <Link href="/guidelines" className="hover:text-white transition">
                  Selling Guidelines
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-neutral-800 flex flex-col md:flex-row justify-between items-center text-sm text-neutral-400">
          <p>&copy; 2023 AuctionHouse Inc. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link href="/about" className="hover:text-white transition">
              About Us
            </Link>
            <Link href="/terms" className="hover:text-white transition">
              Terms of Service
            </Link>
            <Link href="/privacy" className="hover:text-white transition">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
