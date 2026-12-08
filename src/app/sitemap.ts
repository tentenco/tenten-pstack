import type { MetadataRoute } from "next";
import { getCatalog } from "@/data/catalog";
import { OFFICIAL_SITE_URL } from "@/domain/pstack";
import { contentModifiedDate } from "@/lib/seo";

export const dynamic = "force-static";

const TOP_LEVEL_PATHS = [
  "",
  "/install",
  "/guide",
  "/playbooks",
  "/principles",
  "/router",
  "/stack",
  "/experiment",
  "/benchmarks",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const catalog = getCatalog();
  const lastModified = contentModifiedDate(catalog.meta);
  const paths = [
    ...TOP_LEVEL_PATHS,
    ...catalog.skills.map((skill) => `/skills/${skill.slug}`),
    ...catalog.playbooks.map((playbook) => `/playbooks/${playbook.slug}`),
  ];
  return paths.map((path) => ({ url: `${OFFICIAL_SITE_URL}${path}`, lastModified }));
}
