import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { demoProduct, demoSettings } from "@/lib/demo-data";
import { isDatabaseConfigured } from "@/lib/env";
import { loadStorefrontLive } from "@/lib/storefront-live";
import type { Storefront } from "@/lib/types";

export const STOREFRONT_TAG = "storefront";

/**
 * Cached read for the statically generated landing page. Tagged so admin
 * changes and orders (stock) can revalidate it on demand. Revalidation only reaches
 * the deployment that saved, so edits made elsewhere (localhost, another domain, the
 * database itself) are picked up by the one-minute background refresh.
 */
export async function getStorefront(): Promise<Storefront> {
  "use cache";
  cacheTag(STOREFRONT_TAG);

  if (!isDatabaseConfigured()) {
    cacheLife("max");
    return { product: demoProduct, settings: demoSettings, connected: false };
  }

  try {
    const data = await loadStorefrontLive();
    cacheLife({ stale: 300, revalidate: 60, expire: 31_536_000 });
    return data;
  } catch (err) {
    // On the live site, fail so the last good page stays up: the preview product must
    // never replace the real one. Only a build without database access may use it.
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw err;
    console.error("[storefront] failed to load from database:", (err as Error).message);
    cacheLife("minutes");
    return { product: demoProduct, settings: demoSettings, connected: false };
  }
}
