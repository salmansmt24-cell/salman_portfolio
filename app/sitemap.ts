import type { MetadataRoute } from "next";

const base = "https://www.jssalman.online";
const paths = [
  "/", "/blog",
  "/blog/wordpress-website-planning-checklist",
  "/blog/wordpress-speed-improvement-workflow",
  "/blog/wordpress-seo-basics-for-business-websites",
  "/wordpress-development", "/woocommerce-development",
  "/shopify-store-management", "/wix-website-design",
  "/b2b-lead-generation", "/website-management",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: base + path,
    changeFrequency: path === "/" ? "monthly" : "yearly",
    priority: path === "/" ? 1 : path === "/blog" ? 0.8 : 0.7,
  }));
}
