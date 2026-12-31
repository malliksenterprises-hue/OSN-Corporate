import type { MetadataRoute } from "next";
import { siteUrl, staticPaths } from "../lib/content";
export default function sitemap(): MetadataRoute.Sitemap {
  return staticPaths.map(path=>({url:siteUrl+path}));
}
