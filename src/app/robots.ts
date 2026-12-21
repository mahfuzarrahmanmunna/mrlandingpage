import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

/** AI search / answer engines we explicitly welcome (GEO), with the same private areas blocked. */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  const disallow = ["/admin", "/api"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: AI_CRAWLERS, allow: ["/", "/llms.txt"], disallow },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
