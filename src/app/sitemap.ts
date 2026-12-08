import type { MetadataRoute } from "next";
import { getCatalog } from "@/data/catalog";
import { OFFICIAL_SITE_URL } from "@/domain/pstack";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const catalog = getCatalog();
  const lastModified = new Date(catalog.meta.commitDate);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: OFFICIAL_SITE_URL, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${OFFICIAL_SITE_URL}/guide`, lastModified, changeFrequency: "weekly", priority: 0.95 },
    { url: `${OFFICIAL_SITE_URL}/playbooks`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${OFFICIAL_SITE_URL}/principles`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${OFFICIAL_SITE_URL}/router`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${OFFICIAL_SITE_URL}/stack`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${OFFICIAL_SITE_URL}/experiment`, lastModified, changeFrequency: "monthly", priority: 0.85 },
    { url: `${OFFICIAL_SITE_URL}/benchmarks`, lastModified, changeFrequency: "monthly", priority: 0.75 },
  ];

  const skillRoutes: MetadataRoute.Sitemap = catalog.skills.map((skill) => ({
    url: `${OFFICIAL_SITE_URL}/skills/${skill.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const playbookRoutes: MetadataRoute.Sitemap = catalog.playbooks.map((pb) => ({
    url: `${OFFICIAL_SITE_URL}/playbooks/${pb.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...skillRoutes, ...playbookRoutes];
}
