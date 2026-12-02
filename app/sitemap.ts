import type { MetadataRoute } from "next";
const base = "https://www.jssalman.online";
const sectionSlugs = ["about","services","portfolio","experience","skills","education","contact"];
const serviceSlugs = ["wordpress-development","woocommerce-development","shopify-store-management","wix-website-design","b2b-lead-generation","website-management"];
export default function sitemap(): MetadataRoute.Sitemap {
 const now = new Date();
 const urls = ["/",...sectionSlugs.map(slug=>"/"+slug),...serviceSlugs.map(slug=>"/"+slug)];
 return urls.map(url=>({url:base+url,lastModified:now,changeFrequency:"monthly",priority:url==="/"?1:0.8}));
}
