import Stripe from "stripe";

import { env } from "@/lib/env";

/**
 * Shared server-side Stripe client. The API version is pinned so upgrades to
 * the `stripe` package can't silently change request/response shapes.
 */
export const stripe = new Stripe(env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-10-28.acacia",
  typescript: true,
  appInfo: { name: "LuxeMarket", version: "1.4.0" },
});
