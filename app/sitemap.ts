import type { MetadataRoute } from "next";
import { neon } from "@neondatabase/serverless";

export const dynamic = "force-dynamic";
const base = "https://www.jssalman.online";
const staticPaths = [
  "/", "/blog", "/author/md-salman-dewan", "/editorial-policy", "/case-studies", "/privacy-policy", "/terms-and-conditions",
  "/blog/wordpress-website-planning-checklist", "/blog/wordpress-speed-improvement-workflow",
  "/blog/wordpress-seo-basics-for-business-websites", "/blog/wordpress-security-maintenance-checklist",
  "/blog/woocommerce-product-page-seo-guide",
  "/blog/wordpress-vs-shopify-small-business",
  "/blog/choose-wordpress-developer",
  "/blog/wordpress-website-launch-checklist",
  "/blog/wordpress-vs-shopify-small-business",
  "/blog/choose-wordpress-developer",
  "/blog/wordpress-website-launch-checklist",
  "/wordpress-development", "/woocommerce-development", "/shopify-store-management",
  "/wix-website-design", "/b2b-lead-generation", "/website-management", "/web-design", "/lead-generation",
  "/data-entry-online-research", "/ecommerce-management", "/fiverr-platform-support",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let posts: Array<{slug:string;updated_at?:string}> = [];
  if (process.env.DATABASE_URL) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      const rows = await sql`SELECT slug,updated_at FROM cms_blog_posts WHERE status='published' AND published_at<=NOW() ORDER BY published_at DESC`;
      posts = rows as Array<{slug:string;updated_at?:string}>;
    } catch (error) {
      console.error("Sitemap blog lookup failed", error);
    }
  }
  return [
    ...staticPaths.map((path) => ({
      url: base + path,
      changeFrequency: path === "/" ? "monthly" as const : "yearly" as const,
      priority: path === "/" ? 1 : path === "/blog" ? 0.8 : 0.7,
    })),
    ...posts.filter((post) => !staticPaths.includes("/blog/" + post.slug)).map((post) => ({
      url: base + "/blog/" + post.slug,
      lastModified: post.updated_at ? new Date(post.updated_at) : new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];
}
