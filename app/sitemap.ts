import type { MetadataRoute } from "next";
const base = "https://www.jssalman.online";
const slugs = ["wordpress-development","woocommerce-development","shopify-store-management","wix-website-design","b2b-lead-generation","website-management"];
export default function sitemap(): MetadataRoute.Sitemap {
 const now = new Date();
 return [{url:base+"/",lastModified:now,changeFrequency:"monthly",priority:1},...slugs.map(slug=>({url:base+"/"+slug,lastModified:now,changeFrequency:"monthly" as const,priority:0.8}))];
}
