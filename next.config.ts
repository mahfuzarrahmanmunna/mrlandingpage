import type { NextConfig } from "next";

const extraHosts = (process.env.IMAGE_HOSTS ?? "")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    // Most visitors arrive once from an ad: skip the extra round trip for the stylesheet.
    inlineCss: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["mongoose", "mongodb-memory-server"],
  images: {
    // AVIF is about a third smaller than WebP for these photos, which matters most on mobile data.
    formats: ["image/avif", "image/webp"],
    // Few widths: each new one makes its first visitor wait while the original is converted.
    deviceSizes: [640, 828, 1080, 1920],
    imageSizes: [96, 256, 384],
    // Uploads always get a new URL, so optimised copies can be kept for 31 days.
    // To replace a file in /public/images, give it a new name.
    minimumCacheTTL: 2678400,
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      // ImgBB direct links (served from both domains).
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "i.ibb.co.com" },
      ...extraHosts.map((hostname) => ({ protocol: "https" as const, hostname })),
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
