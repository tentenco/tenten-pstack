import fs from "node:fs";
import path from "node:path";
import { type DecisionLogRow, parseDecisionsTsv } from "@/data/benchmarks-and-experiment";
import { type EntryDetail, EntryDetailSchema } from "@/domain/pstack";

const DETAILS_ROOT = path.join(process.cwd(), "src", "data", "generated", "details");
const DECISIONS_PATH = path.join(process.cwd(), "docs", "decisions.tsv");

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
  return EntryDetailSchema.parse(raw);
}

export function loadDecisionLog(): { rows: DecisionLogRow[]; rawTsv: string } {
  if (!fs.existsSync(DECISIONS_PATH)) {
    return { rows: [], rawTsv: "" };
  }
  const rawTsv = fs.readFileSync(DECISIONS_PATH, "utf8");
  return { rows: parseDecisionsTsv(rawTsv), rawTsv };
}
