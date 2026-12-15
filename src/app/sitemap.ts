import type { MetadataRoute } from "next";
import { sitemapEntries } from "@/lib/data";
import { appOrigin } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = appOrigin();
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = ["", "/communautes", "/evenements", "/confidentialite"].map((path) => ({
    url: `${origin}${path || "/"}`,
    lastModified: now,
  }));
  if (!process.env.DATABASE_URL) return staticRoutes;
  try {
    const extra = await sitemapEntries();
    return [
      ...staticRoutes,
      ...extra.communityRows.map((row) => ({ url: `${origin}/communautes/${row.slug}`, lastModified: row.updatedAt })),
      ...extra.eventRows.map((row) => ({ url: `${origin}/evenements/${row.slug}`, lastModified: row.updatedAt })),
    ];
  } catch {
    return staticRoutes;
  }
}
