import type { MetadataRoute } from "next";
import { siteUrl, staticPaths } from "../lib/content";
import { isPublic } from "../lib/meta";
export default function sitemap(): MetadataRoute.Sitemap {
  return isPublic ? staticPaths.map(path => ({ url: new URL(path, siteUrl).href })) : [];
}
