import type { Metadata } from "next";
import type { PstackCatalog } from "@/data/catalog";
import { type EnrichedPlaybook, type EnrichedSkill, OFFICIAL_SITE_URL } from "@/domain/pstack";

export const SITE_NAME = "Tenten / pstack";
export const SITE_LANGUAGE = "zh-Hant";
export const SITE_LAUNCH_DATE = "2026-12-08";
export const TENTEN_HOME_URL = "https://tenten.co/";
export const TENTEN_ORGANIZATION_ID = "https://tenten.co/#organization";
export const TENTEN_WEBSITE_ID = "https://tenten.co/#website";
export const COLLECTION_ID = `${OFFICIAL_SITE_URL}#collection`;
export const DEFAULT_OG_IMAGE_PATH = "/opengraph-image";
const MIT_LICENSE_URL = "https://opensource.org/licenses/MIT";
const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export type JsonLdNode = Readonly<Record<string, unknown>>;
type CatalogMeta = PstackCatalog["meta"];

export interface BreadcrumbStep {
  readonly name: string;
  readonly path: string;
}

interface PageSeo {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly socialTitle?: string;
  readonly socialDescription?: string;
  readonly type?: "website" | "article";
  readonly imagePath?: string;
}

interface ArticleSeo {
  readonly path: string;
  readonly headline: string;
  readonly description: string;
  readonly meta: CatalogMeta;
  readonly imagePath?: string;
  readonly about?: JsonLdNode;
}

interface ListedEntry {
  readonly name: string;
  readonly path: string;
}

export function pageUrl(path: string): string {
  return `${OFFICIAL_SITE_URL}${path}`;
}

export function pageMetadata(seo: PageSeo): Metadata {
  const url = pageUrl(seo.path);
  const socialTitle = seo.socialTitle ?? `${seo.title} | pstack · Tenten`;
  const socialDescription = seo.socialDescription ?? seo.description;
  const imageUrl = pageUrl(seo.imagePath ?? DEFAULT_OG_IMAGE_PATH);
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: url },
    openGraph: {
      type: seo.type ?? "website",
      locale: "zh_TW",
      alternateLocale: "en_US",
      siteName: SITE_NAME,
      url,
      title: socialTitle,
      description: socialDescription,
      images: [{ url: imageUrl, ...OG_IMAGE_SIZE, alt: socialTitle, type: "image/png" }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: [imageUrl],
    },
  };
}

export function contentModifiedDate(meta: CatalogMeta): string {
  const upstream = new Date(meta.commitDate).toISOString().slice(0, 10);
  return upstream > SITE_LAUNCH_DATE ? upstream : SITE_LAUNCH_DATE;
}

export function breadcrumbJsonLd(trail: readonly BreadcrumbStep[]): JsonLdNode {
  const steps = [
    { name: "Tenten", url: TENTEN_HOME_URL },
    { name: "pstack", url: OFFICIAL_SITE_URL },
    ...trail.map((step) => ({ name: step.name, url: pageUrl(step.path) })),
  ];
  return {
    "@type": "BreadcrumbList",
    itemListElement: steps.map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: step.name,
      item: step.url,
    })),
  };
}

export function upstreamSourceJsonLd(
  meta: CatalogMeta,
  entry?: { readonly name: string; readonly description: string; readonly githubUrl: string },
): JsonLdNode {
  return {
    "@type": "SoftwareSourceCode",
    name: entry ? `pstack ${entry.name}` : meta.displayName,
    description: entry ? entry.description : meta.description,
    url: entry ? entry.githubUrl : meta.homepage,
    codeRepository: meta.repository,
    programmingLanguage: "Markdown",
    version: meta.version,
    license: MIT_LICENSE_URL,
    author: { "@type": "Person", name: meta.author, alternateName: meta.authorHandle },
  };
}

function itemListJsonLd(entries: readonly ListedEntry[]): JsonLdNode {
  return {
    "@type": "ItemList",
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      url: pageUrl(entry.path),
    })),
  };
}

export function collectionJsonLd(input: {
  readonly path: string;
  readonly name: string;
  readonly description: string;
  readonly meta: CatalogMeta;
  readonly entries: readonly ListedEntry[];
}): JsonLdNode {
  const url = pageUrl(input.path);
  const isRoot = input.path === "";
  return {
    "@type": "CollectionPage",
    "@id": isRoot ? COLLECTION_ID : `${url}#collection`,
    url,
    name: input.name,
    description: input.description,
    inLanguage: SITE_LANGUAGE,
    isPartOf: { "@id": isRoot ? TENTEN_WEBSITE_ID : COLLECTION_ID },
    publisher: { "@id": TENTEN_ORGANIZATION_ID },
    dateModified: contentModifiedDate(input.meta),
    about: upstreamSourceJsonLd(input.meta),
    mainEntity: itemListJsonLd(input.entries),
  };
}

export function articleJsonLd(seo: ArticleSeo): JsonLdNode {
  const url = pageUrl(seo.path);
  return {
    "@type": "TechArticle",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: seo.headline,
    description: seo.description,
    inLanguage: SITE_LANGUAGE,
    image: pageUrl(seo.imagePath ?? DEFAULT_OG_IMAGE_PATH),
    datePublished: SITE_LAUNCH_DATE,
    dateModified: contentModifiedDate(seo.meta),
    author: { "@id": TENTEN_ORGANIZATION_ID },
    publisher: { "@id": TENTEN_ORGANIZATION_ID },
    isPartOf: { "@id": COLLECTION_ID },
    about: seo.about ?? upstreamSourceJsonLd(seo.meta),
  };
}

export function webApplicationJsonLd(input: {
  readonly path: string;
  readonly name: string;
  readonly description: string;
}): JsonLdNode {
  const url = pageUrl(input.path);
  return {
    "@type": "WebApplication",
    "@id": `${url}#app`,
    url,
    name: input.name,
    description: input.description,
    inLanguage: SITE_LANGUAGE,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": TENTEN_ORGANIZATION_ID },
    isPartOf: { "@id": COLLECTION_ID },
  };
}

export function skillListEntry(skill: EnrichedSkill): ListedEntry {
  return { name: `${skill.slashCommand} ${skill.curated.titleZh}`, path: `/skills/${skill.slug}` };
}

export function playbookListEntry(playbook: EnrichedPlaybook): ListedEntry {
  return { name: `${playbook.curated.titleZh}（${playbook.title}）`, path: `/playbooks/${playbook.slug}` };
}
