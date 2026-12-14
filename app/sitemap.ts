import type { MetadataRoute } from "next";

const base = "https://www.jssalman.online";

// This portfolio is a single-page site. Section and service paths resolve
// to the same homepage and declare the homepage as canonical, so only list
// the canonical URL to avoid duplicate sitemap entries.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: base + "/",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
