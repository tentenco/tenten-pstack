import { describe, expect, it } from "vitest";
import { parseDecisionsTsv } from "@/data/benchmarks-and-experiment";
import { getCatalog } from "@/data/catalog";
import { loadDecisionLog, loadEntryDetail } from "@/data/details.server";
import {
  CHEAT_SHEET_ROWS,
  WALKTHROUGH_JOURNEYS,
  WHEN_NOT_TO_USE_POTETO_MODE,
} from "@/data/guide-content";
import {
  decodeStackParam,
  encodeStackParam,
  filterAndSortSkills,
  formatHarnessPrompt,
  formatStackExport,
  interpolatePrompt,
  routeScenario,
} from "@/domain/pstack";

describe("pstack extracted catalog integrity", () => {
  const catalog = getCatalog();

  it("matches exact upstream v0.15.51 counts", () => {
    expect(catalog.skills).toHaveLength(36);
    expect(catalog.principles).toHaveLength(24);
    expect(catalog.meta.counts.totalSkills).toBe(60);
    expect(catalog.playbooks).toHaveLength(22);
    expect(catalog.agents).toHaveLength(2);
    expect(catalog.automations).toHaveLength(1);
    expect(catalog.guides.length).toBeGreaterThanOrEqual(10);
  });

  it("loads verbatim detail JSON for every skill and playbook", () => {
    for (const skill of catalog.skills) {
      const detail = loadEntryDetail("skill", skill.slug);
      expect(detail, `missing detail for skill ${skill.slug}`).not.toBeNull();
      expect(detail?.rawMarkdown.length).toBeGreaterThan(20);
    }
    for (const pb of catalog.playbooks) {
      const detail = loadEntryDetail("playbook", pb.slug);
      expect(detail, `missing detail for playbook ${pb.slug}`).not.toBeNull();
      expect(detail?.rawMarkdown.length).toBeGreaterThan(20);
    }
  });

  it("declares every {{variable}} used in every skill and playbook sample without leading slash", () => {
    const varRegex = /\{\{([a-zA-Z0-9_]+)\}\}/g;

    for (const skill of catalog.skills) {
      expect(skill.curated.samples.length).toBeGreaterThanOrEqual(1);
      for (const sample of skill.curated.samples) {
        expect(sample.template.trimStart().startsWith("/")).toBe(false);
        const declared = new Set(sample.variables.map((v) => v.key));
        const used = new Set(
          Array.from(sample.template.matchAll(varRegex), (m) => m[1] ?? ""),
        );
        for (const key of used) {
          expect(declared.has(key), `undeclared {{${key}}} in skill ${skill.slug}/${sample.id}`).toBe(true);
        }
        const rendered = interpolatePrompt(sample.template, {}, sample.variables);
        expect(rendered).not.toMatch(/\{\{[a-zA-Z0-9_]+\}\}/);
      }
    }

    for (const pb of catalog.playbooks) {
      const { sample } = pb.curated;
      expect(sample.template.trimStart().startsWith("/")).toBe(false);
      const declared = new Set(sample.variables.map((v) => v.key));
      for (const match of sample.template.matchAll(varRegex)) {
        const key = match[1] ?? "";
        expect(declared.has(key), `undeclared {{${key}}} in playbook ${pb.slug}`).toBe(true);
      }
      const rendered = interpolatePrompt(sample.template, {}, sample.variables);
      expect(rendered).not.toMatch(/\{\{[a-zA-Z0-9_]+\}\}/);
    }
  });

  it("rejects path traversal slugs in loadEntryDetail", () => {
    expect(loadEntryDetail("skill", "../catalog")).toBeNull();
    expect(loadEntryDetail("skill", "non-existent-skill-xyz")).toBeNull();
  });

  it("validates every skill/playbook slug referenced in guide cheat sheet and walkthroughs", () => {
    const skillSlugs = new Set(catalog.skills.map((s) => s.slug));
    const playbookSlugs = new Set(catalog.playbooks.map((p) => p.slug));
    for (const row of CHEAT_SHEET_ROWS) {
      expect(skillSlugs.has(row.primarySlug), `unknown cheat-sheet skill ${row.primarySlug}`).toBe(true);
      if (row.secondarySlug) {
        expect(skillSlugs.has(row.secondarySlug), `unknown secondary skill ${row.secondarySlug}`).toBe(true);
      }
    }
    for (const journey of WALKTHROUGH_JOURNEYS) {
      for (const slug of journey.stackSlugs) {
        expect(skillSlugs.has(slug), `unknown journey stack slug ${slug}`).toBe(true);
      }
      for (const step of journey.steps) {
        expect(skillSlugs.has(step.commandSlug), `unknown step skill ${step.commandSlug}`).toBe(true);
        if (step.playbookHint) {
          expect(playbookSlugs.has(step.playbookHint), `unknown playbook hint ${step.playbookHint}`).toBe(true);
        }
      }
    }
    for (const item of WHEN_NOT_TO_USE_POTETO_MODE) {
      expect(skillSlugs.has(item.useInsteadSlug)).toBe(true);
    }
    expect(catalog.meta.contextBenchmarks.typicalClaudeRunChars).toBeGreaterThan(
      catalog.meta.contextBenchmarks.typicalCursorRunChars,
    );
  });
});

describe("domain pure functions", () => {
  const catalog = getCatalog();

  it("formats prompts for Cursor, Claude Code, and universal harnesses", () => {
    expect(
      formatHarnessPrompt({
        commandSlug: "interrogate",
        body: "review this pr",
        target: "cursor",
      }),
    ).toBe("/interrogate review this pr");

    expect(
      formatHarnessPrompt({
        commandSlug: "interrogate",
        body: "review this pr",
        target: "claude-code",
      }),
    ).toBe("/pstack:interrogate review this pr");

    const universal = formatHarnessPrompt({
      commandSlug: "interrogate",
      body: "review this pr",
      target: "universal",
      sourcePath: "skills/interrogate/SKILL.md",
    });
    expect(universal).toContain("skills/interrogate/SKILL.md");
    expect(universal).toContain("review this pr");
  });

  it("interpolates overrides and falls back to defaults for empty fields", () => {
    const vars = [
      {
        key: "target",
        labelZh: "目標",
        labelEn: "Target",
        defaultValue: "src/auth.ts",
        placeholderZh: "src/auth.ts",
        placeholderEn: "src/auth.ts",
      },
      {
        key: "symptom",
        labelZh: "症狀",
        labelEn: "Symptom",
        defaultValue: "token expires early",
        placeholderZh: "token expires early",
        placeholderEn: "token expires early",
      },
    ];
    const out = interpolatePrompt("inspect {{target}} for {{symptom}}", { target: "  ", symptom: "race condition" }, vars);
    expect(out).toBe("inspect src/auth.ts for race condition");
  });

  it("round-trips shareable stack URL params and drops invalid slugs", () => {
    const encoded = encodeStackParam(["Poteto-Mode", "architect", "architect", "pb:feature"]);
    expect(encoded).toBe("poteto-mode,architect,pb:feature");

    const decoded = decodeStackParam(`${encoded},invalid-slug,<script>`, catalog.validStackSlugs);
    expect(decoded).toEqual(["poteto-mode", "architect", "pb:feature"]);
  });

  it("generates Markdown export with AGENTS.md block for universal target", () => {
    const md = formatStackExport({
      items: [
        {
          slug: "architect",
          title: "架構設計",
          summary: "先定型別",
          sourcePath: "skills/architect/SKILL.md",
          kind: "skill",
        },
      ],
      target: "universal",
      locale: "zh",
      shareUrl: "https://tenten.co/pstack/stack?stack=architect",
    });
    expect(md).toContain("## 貼進 AGENTS.md");
    expect(md).toContain("skills/architect/SKILL.md");
  });

  it("routes both English and Traditional Chinese queries to expected playbooks or skills", () => {
    const bugRoute = routeScenario({
      query: "列表靜置時有 bug 會偶發漂移，幫我重現修復",
      skills: catalog.skills,
      playbooks: catalog.playbooks,
      principles: catalog.principles,
    });
    expect(bugRoute.playbooks.some((p) => p.item.slug === "bug-fix")).toBe(true);

    const scrollBugRoute = routeScenario({
      query: "this pr has a subtle bug where the scroll drifts every 750ms even when idle. repro first, then fix and verify.",
      skills: catalog.skills,
      playbooks: catalog.playbooks,
      principles: catalog.principles,
    });
    expect(scrollBugRoute.playbooks[0]?.item.slug).toBe("bug-fix");
    expect(scrollBugRoute.skills[0]?.item.slug).not.toBe("maintain-formal-verification-skill");

    const reviewRoute = routeScenario({
      query: "interrogate adversarial review pr diff",
      skills: catalog.skills,
      playbooks: catalog.playbooks,
      principles: catalog.principles,
    });
    expect(reviewRoute.skills[0]?.item.slug).toBe("interrogate");
  });

  it("filters and sorts skills deterministically", () => {
    const featured = filterAndSortSkills(catalog.skills, {
      query: "",
      categories: new Set(),
      onlyAutoRouted: false,
      onlyMultiModel: false,
      onlyFeatured: true,
      sort: "featured",
    });
    expect(featured).toHaveLength(6);
    expect(featured[0]?.slug).toBe("poteto-mode");

    const multiModel = filterAndSortSkills(catalog.skills, {
      query: "",
      categories: new Set(),
      onlyAutoRouted: false,
      onlyMultiModel: true,
      onlyFeatured: false,
      sort: "name",
    });
    expect(multiModel.length).toBeGreaterThanOrEqual(4);
  });

  it("parses committed docs/decisions.tsv decision trail", () => {
    const { rows } = loadDecisionLog();
    expect(rows.length).toBeGreaterThanOrEqual(4);
    const sample = parseDecisionsTsv("ts\tphase\tdecision\twhy\tevidence\tresult\n2026-12-08T00:00:00Z\tframe\t'-quoted\treason\tfile.ts\tok\n");
    expect(sample[0]?.decision).toBe("-quoted");
  });
});
