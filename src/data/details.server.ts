import fs from "node:fs";
import path from "node:path";
import { type DecisionLogRow, parseDecisionsTsv } from "@/data/benchmarks-and-experiment";
import { getCatalog } from "@/data/catalog";
import type { EntryDetail } from "@/domain/pstack";
import { EntryDetailSchema } from "@/domain/pstack.schemas";
import { rewriteUpstreamLinks } from "@/domain/upstreamLinks";

const DETAILS_ROOT = path.join(process.cwd(), "src", "data", "generated", "details");
const DECISIONS_PATH = path.join(process.cwd(), "docs", "decisions.tsv");

let cachedSiteRoutes: ReadonlyMap<string, string> | null = null;

function siteRouteBySourcePath(): ReadonlyMap<string, string> {
  if (cachedSiteRoutes) {
    return cachedSiteRoutes;
  }
  const { skills, playbooks, principles } = getCatalog();
  cachedSiteRoutes = new Map([
    ...skills.map((skill) => [skill.sourcePath, `/skills/${skill.slug}`] as const),
    ...playbooks.map((playbook) => [playbook.sourcePath, `/playbooks/${playbook.slug}`] as const),
    ...principles.map(
      (principle) => [principle.sourcePath, `/principles#${principle.slug}`] as const,
    ),
  ]);
  return cachedSiteRoutes;
}

export function loadEntryDetail(
  kind: EntryDetail["kind"],
  slug: string,
): EntryDetail | null {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return null;
  }
  const filePath = path.join(DETAILS_ROOT, kind, `${slug}.json`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const raw: unknown = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const detail = EntryDetailSchema.parse(raw);
  return {
    ...detail,
    bodyMarkdown: rewriteUpstreamLinks(
      detail.bodyMarkdown,
      detail.sourcePath,
      siteRouteBySourcePath(),
    ),
  };
}

export function loadDecisionLog(): { rows: DecisionLogRow[]; rawTsv: string } {
  if (!fs.existsSync(DECISIONS_PATH)) {
    return { rows: [], rawTsv: "" };
  }
  const rawTsv = fs.readFileSync(DECISIONS_PATH, "utf8");
  return { rows: parseDecisionsTsv(rawTsv), rawTsv };
}
