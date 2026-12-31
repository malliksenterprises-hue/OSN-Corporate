import type { Metadata } from "next";
export const isPublic = process.env.OSN_CORPORATE_PUBLIC === "1";
export function pageMeta(title: string, description: string, path: string): Metadata {
  return { title, description, alternates: { canonical: path },
    openGraph: { title, description, type: "website", url: path, siteName: "Open Skill Nepal" } };
}
