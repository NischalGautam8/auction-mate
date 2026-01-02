// Predefined auction categories
export const CATEGORIES = [
  { value: "watches", label: "Watches", icon: "⌚" },
  { value: "electronics", label: "Electronics", icon: "📱" },
  { value: "art", label: "Art", icon: "🎨" },
  { value: "vehicles", label: "Vehicles", icon: "🚗" },
  { value: "jewelry", label: "Jewelry", icon: "💎" },
  { value: "gaming", label: "Gaming", icon: "🎮" },
  { value: "real-estate", label: "Real Estate", icon: "🏠" },
  { value: "collectibles", label: "Collectibles", icon: "🎪" },
  { value: "fashion", label: "Fashion", icon: "👔" },
  { value: "furniture", label: "Furniture", icon: "🪑" },
] as const;

// Auction conditions
export const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
] as const;

// Auction durations in milliseconds
export const DURATIONS = [
  { value: 3 * 24 * 60 * 60 * 1000, label: "3 days" },
  { value: 5 * 24 * 60 * 60 * 1000, label: "5 days" },
  { value: 7 * 24 * 60 * 60 * 1000, label: "7 days" },
  { value: 10 * 24 * 60 * 60 * 1000, label: "10 days" },
] as const;

// Smart bid increment calculator based on current price
export function calculateBidIncrement(currentPrice: number): number[] {
  if (currentPrice < 100) {
    return [5, 10, 25];
  } else if (currentPrice < 500) {
    return [25, 50, 100];
  } else if (currentPrice < 1000) {
    return [50, 100, 250];
  } else if (currentPrice < 5000) {
    return [100, 250, 500];
  } else if (currentPrice < 10000) {
    return [250, 500, 1000];
  } else {
    return [500, 1000, 2500];
  }
}

// Minimum bid increment
export function getMinimumBidIncrement(currentPrice: number): number {
  if (currentPrice < 100) return 5;
  if (currentPrice < 500) return 25;
  if (currentPrice < 1000) return 50;
  if (currentPrice < 5000) return 100;
  if (currentPrice < 10000) return 250;
  return 500;
}
