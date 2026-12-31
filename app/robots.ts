import type { MetadataRoute } from "next";
import { siteUrl } from "../lib/content";
import { isPublic } from "../lib/meta";
export default function robots(): MetadataRoute.Robots {
  return isPublic ? { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: siteUrl+"/sitemap.xml" } : { rules: { userAgent: "*", disallow: "/" } };
}
