import type { MetadataRoute } from "next";

const base = "https://www.jssalman.online";

// This site is a single-page portfolio. Section URLs resolve to homepage anchors,
// so the sitemap intentionally contains only the canonical homepage URL.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: base + "/", changeFrequency: "monthly", priority: 1 }];
}
