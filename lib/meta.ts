import type { Metadata } from "next";
import { siteUrl } from "./content";
export const isPublic = process.env.OSN_CORPORATE_PUBLIC === "1";
export function pageMeta(title: string, description: string, path: string): Metadata {
  const canonical = new URL(path, siteUrl).href;
  return { title, description, alternates: { canonical },
    openGraph: { title, description, type: "website", url: canonical, siteName: "Open Skill Nepal", locale: "en_NP" }, twitter: { card: "summary_large_image", title, description } };
}
