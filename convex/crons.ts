import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Run every day at midnight UTC to process any automated recurring transactions that are due.
crons.daily(
  "process recurring transactions",
  { hourUTC: 0, minuteUTC: 0 },
  internal.transactions.processRecurring
);

export default crons;
