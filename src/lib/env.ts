import "server-only";

/** Server-only environment access. Never import this from a client component. */
export const env = {
  get mongoUri() {
    return process.env.MONGODB_URI?.trim() || "";
  },
  get mongoDb() {
    return process.env.MONGODB_DB?.trim() || "mrimperial";
  },
  get authSecret() {
    return process.env.AUTH_SECRET?.trim() || "";
  },
  get ipHashSalt() {
    return process.env.IP_HASH_SALT?.trim() || process.env.AUTH_SECRET?.trim() || "mri";
  },
  /** ImgBB key for admin image uploads. The NEXT_PUBLIC_ name is accepted but only ever read here. */
  get imgbbApiKey() {
    return process.env.IMGBB_API_KEY?.trim() || process.env.NEXT_PUBLIC_IMGBB_API_KEY?.trim() || "";
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
};

export function siteUrl() {
  const fallback = process.env.NODE_ENV === "production" ? "https://www.mrimperialbd.com" : "http://localhost:3000";
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || fallback;
  return raw.replace(/\/+$/, "");
}

export function isDatabaseConfigured() {
  return env.mongoUri.length > 0;
}
