import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import catalogJson from "@/data/generated/catalog.json";
import { PLAYBOOK_STEPS_ZH } from "@/data/playbook-steps-zh";

const PLAYBOOK_DETAILS_ROOT = path.join(
  process.cwd(),
  "src",
  "data",
  "generated",
  "details",
  "playbook",
);
const BANNED_WORDS = ["寫扣", "改扣", "並發", "落地", "跑通"] as const;
const UpstreamStepsSchema = z.object({ steps: z.array(z.string()).optional() });

const catalogSlugs = catalogJson.playbooks.map((playbook) => playbook.slug);

function upstreamNumberedSteps(slug: string): readonly string[] {
  const filePath = path.join(PLAYBOOK_DETAILS_ROOT, `${slug}.json`);
  const raw: unknown = JSON.parse(fs.readFileSync(filePath, "utf8"));
  return UpstreamStepsSchema.parse(raw).steps ?? [];
}

describe("Traditional Chinese playbook step guides", () => {
  it("has an entry for every catalog playbook", () => {
    expect(catalogSlugs.length).toBeGreaterThan(0);
    for (const slug of catalogSlugs) {
      expect(PLAYBOOK_STEPS_ZH[slug], `missing entry for ${slug}`).toBeDefined();
    }
  });

  it("has no entry outside the catalog", () => {
    const extraSlugs = Object.keys(PLAYBOOK_STEPS_ZH).filter(
      (slug) => !catalogSlugs.includes(slug),
    );
    expect(extraSlugs).toEqual([]);
  });

  it("gives every step a non-empty title and detail", () => {
    for (const [slug, steps] of Object.entries(PLAYBOOK_STEPS_ZH)) {
      expect(steps.length, `${slug} has no steps`).toBeGreaterThan(0);
      steps.forEach((step, index) => {
        expect(step.title.trim(), `${slug} step ${index + 1} title`).not.toBe("");
        expect(step.detail.trim(), `${slug} step ${index + 1} detail`).not.toBe("");
      });
    }
  });

  it("keeps banned wording out of every title and detail", () => {
    for (const [slug, steps] of Object.entries(PLAYBOOK_STEPS_ZH)) {
      steps.forEach((step, index) => {
        for (const word of BANNED_WORDS) {
          expect(step.title, `${slug} step ${index + 1} title`).not.toContain(word);
          expect(step.detail, `${slug} step ${index + 1} detail`).not.toContain(word);
        }
      });
    }
  });

  it("matches the upstream step count wherever upstream numbers its steps", () => {
    const numberedSlugs = catalogSlugs.filter((slug) => upstreamNumberedSteps(slug).length > 0);
    expect(numberedSlugs.length).toBeGreaterThan(0);
    for (const slug of numberedSlugs) {
      expect(PLAYBOOK_STEPS_ZH[slug], `step count for ${slug}`).toHaveLength(
        upstreamNumberedSteps(slug).length,
      );
    }
  });
});
