import type { Metadata } from "next";
import type { PstackCatalog } from "@/data/catalog";
import { type EnrichedPlaybook, type EnrichedSkill, OFFICIAL_SITE_URL } from "@/domain/pstack";

export const SITE_NAME = "Tenten / pstack";
export const HOME_NAME = "pstack 中文指南：Lauren Tan 的 Coding Agent 技能套件";
export const HOME_TITLE = "pstack 中文教學：Lauren Tan 的 Coding Agent 技能套件 | Tenten";

export const SITE_LANGUAGE = "zh-Hant";
export const SITE_LAUNCH_DATE = "2026-12-08";
export const TENTEN_HOME_URL = "https://tenten.co/";
export const TENTEN_ORGANIZATION_ID = "https://tenten.co/#organization";
export const TENTEN_WEBSITE_ID = "https://tenten.co/#website";
export const TENTEN_NAME = "Tenten";
export const TENTEN_LOGO_URL = "https://tenten.co/images/brand/tenten-logo.png";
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
  readonly isTitleAbsolute?: boolean;
  readonly hasMarkdownTwin?: boolean;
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

export function homeDescription(meta: CatalogMeta): string {
  const { workflowSkills, playbooks, principles } = meta.counts;
  return `pstack 是 ${meta.author}（${meta.authorHandle}）開源的 Coding Agent 技能套件。本站提供 ${workflowSkills} 個工作流技能、${playbooks} 套 Playbooks 與 ${principles} 條原則的繁中解說、安裝教學與可複製的 Prompt。`;
}

export function pageUrl(path: string): string {
  return `${OFFICIAL_SITE_URL}${path}`;
}

export function markdownTwinUrl(path: string): string {
  return `${OFFICIAL_SITE_URL}${path === "" ? "/index" : path}.md`;
}

export function pageMetadata(seo: PageSeo): Metadata {
  const url = pageUrl(seo.path);
  const socialTitle =
    seo.socialTitle ?? (seo.isTitleAbsolute ? seo.title : `${seo.title} | pstack · Tenten`);
  const socialDescription = seo.socialDescription ?? seo.description;
  const imageUrl = pageUrl(seo.imagePath ?? DEFAULT_OG_IMAGE_PATH);
  return {
    title: seo.isTitleAbsolute ? { absolute: seo.title } : seo.title,
    description: seo.description,
    alternates: {
      canonical: url,
      ...(seo.hasMarkdownTwin ? { types: { "text/markdown": markdownTwinUrl(seo.path) } } : {}),
    },
    openGraph: {
      type: seo.type ?? "website",
      locale: "zh_TW",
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

export function tentenOrganizationJsonLd(): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": TENTEN_ORGANIZATION_ID,
    name: TENTEN_NAME,
    url: TENTEN_HOME_URL,
    logo: TENTEN_LOGO_URL,
  };
}

const FULL_WIDTH_FROM = 0x2e80;
const TITLE_WIDTH_BUDGET = 64;
const DESCRIPTION_WIDTH_BUDGET = 160;

export function displayWidth(text: string): number {
  return [...text].reduce(
    (width, char) => width + ((char.codePointAt(0) ?? 0) >= FULL_WIDTH_FROM ? 2 : 1),
    0,
  );
}

function firstWithinBudget(candidates: readonly [string, ...string[]], budget: number): string {
  return (
    candidates.find((candidate) => displayWidth(candidate) <= budget) ??
    candidates[candidates.length - 1] ??
    candidates[0]
  );
}

export function fittedTitle(candidates: readonly [string, ...string[]]): string {
  return firstWithinBudget(candidates, TITLE_WIDTH_BUDGET);
}

export function fittedDescription(candidates: readonly [string, ...string[]]): string {
  return firstWithinBudget(candidates, DESCRIPTION_WIDTH_BUDGET);
}

export function bilingualTitle(titleZh: string, titleEn: string): string {
  return titleZh.toLowerCase().includes(titleEn.toLowerCase()) ? titleZh : `${titleZh}（${titleEn}）`;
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
    author: {
      "@type": "Person",
      name: meta.author,
      alternateName: meta.authorHandle,
      url: `https://github.com/${meta.authorHandle.replace(/^@/, "")}`,
      sameAs: [`https://x.com/${meta.authorHandle.replace(/^@/, "")}`],
    },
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
    publisher: tentenOrganizationJsonLd(),
    dateModified: contentModifiedDate(input.meta),
    about: upstreamSourceJsonLd(input.meta),
    mainEntity: itemListJsonLd(input.entries),
  };
}

export function articleJsonLd(seo: ArticleSeo): JsonLdNode {
  const url = pageUrl(seo.path);
  const about = seo.about ?? upstreamSourceJsonLd(seo.meta);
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
    author: tentenOrganizationJsonLd(),
    publisher: tentenOrganizationJsonLd(),
    isPartOf: { "@id": COLLECTION_ID },
    about,
    isBasedOn: about.url,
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
    publisher: tentenOrganizationJsonLd(),
    isPartOf: { "@id": COLLECTION_ID },
  };
}

export function skillListEntry(skill: EnrichedSkill): ListedEntry {
  return { name: `${skill.slashCommand} ${skill.curated.titleZh}`, path: `/skills/${skill.slug}` };
}

export function playbookListEntry(playbook: EnrichedPlaybook): ListedEntry {
  return {
    name: bilingualTitle(playbook.curated.titleZh, playbook.title),
    path: `/playbooks/${playbook.slug}`,
  };
}
