import type { MetadataRoute } from "next";

const sitemap = "https://www.jssalman.online/sitemap.xml";
const privatePaths = ["/admin", "/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: privatePaths,
      },
      {
        // Permit AI answer/search crawlers to read public portfolio content.
        // Training crawlers are listed separately from live answer/search crawlers.
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "GPTBot",
          "PerplexityBot",
          "ClaudeBot",
          "Google-Extended",
        ],
        allow: "/",
        disallow: privatePaths,
      },
    ],
    sitemap,
    host: "https://www.jssalman.online",
  };
}
