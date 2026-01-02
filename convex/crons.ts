import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Update auction statuses every minute
crons.interval(
  "update-auction-status",
  { minutes: 1 },
  internal.auctionLifecycle.updateAuctionStatuses
);

export default crons;
