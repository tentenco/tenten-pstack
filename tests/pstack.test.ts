import { describe, expect, it } from "vitest";
import { parseDecisionsTsv } from "@/data/benchmarks-and-experiment";
import {
  getCatalog,
  toPlaybookCardSummary,
  toPlaybookRouteSummary,
  toPlaybookStackSummary,
  toPrincipleCardSummary,
  toPrincipleRouteSummary,
  toPrincipleStackSummary,
  toSkillCardSummary,
  toSkillRouteSummary,
  toSkillSizeSummary,
  toSkillStackSummary,
} from "@/data/catalog";
import { loadDecisionLog, loadEntryDetail } from "@/data/details.server";
import {
  CHEAT_SHEET_ROWS,
  WALKTHROUGH_JOURNEYS,
  WHEN_NOT_TO_USE_POTETO_MODE,
} from "@/data/guide-content";
import { ROUTER_PRESETS } from "@/data/starter-stacks";
import {
  decodeStackParam,
  encodeStackParam,
  filterAndSortSkills,
  formatHarnessPrompt,
  formatStackExport,
  interpolatePrompt,
  type PromptSample,
  type PromptSampleDefaults,
  routeScenario,
  type SkillCategory,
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

describe("slim client summaries", () => {
  const catalog = getCatalog();

  function expectOnlyFields(
    value: object,
    required: readonly string[],
    optional: readonly string[] = [],
  ): void {
    const present = Object.keys(value);
    expect(present).toEqual(expect.arrayContaining([...required]));
    expect([...required, ...optional]).toEqual(expect.arrayContaining(present));
  }

  function expectDefaultsOnlySample(slim: PromptSampleDefaults, full: PromptSample): void {
    expectOnlyFields(slim, ["template", "variables"]);
    for (const variable of slim.variables) {
      expectOnlyFields(variable, ["key", "defaultValue"]);
    }
    expect(interpolatePrompt(slim.template, {}, slim.variables)).toBe(
      interpolatePrompt(full.template, {}, full.variables),
    );
  }

  it("keeps home skill cards to card fields, search fields and one defaults-only sample", () => {
    for (const skill of catalog.skills) {
      const card = toSkillCardSummary(skill);
      expectOnlyFields(card, [
        "slug",
        "name",
        "slashCommand",
        "claudeCommand",
        "description",
        "useWhenEn",
        "lineCount",
        "estTokens",
        "referencedBy",
        "sourcePath",
        "curated",
      ]);
      expectOnlyFields(
        card.curated,
        [
          "category",
          "autoRoutedByPotetoMode",
          "titleZh",
          "taglineZh",
          "taglineEn",
          "whenToUseZh",
          "tags",
          "samples",
          "sampleCount",
        ],
        ["featuredRank", "multiModel"],
      );
      expect(card.curated.samples).toHaveLength(1);
      expectDefaultsOnlySample(card.curated.samples[0], skill.curated.samples[0]);
      expect(card.curated.sampleCount).toBe(skill.curated.samples.length);

      expect({
        ...skill,
        curated: {
          ...skill.curated,
          samples: card.curated.samples,
          sampleCount: card.curated.sampleCount,
        },
      }).toMatchObject(card);
    }
  });

  it("drops samples and detail copy from guide, stack and router skill summaries", () => {
    for (const skill of catalog.skills) {
      const size = toSkillSizeSummary(skill);
      expectOnlyFields(size, [
        "slug",
        "name",
        "charCount",
        "estTokens",
        "disableModelInvocation",
        "sourcePath",
        "curated",
      ]);
      expectOnlyFields(size.curated, ["titleZh"]);
      expect(skill).toMatchObject(size);

      const stack = toSkillStackSummary(skill);
      expectOnlyFields(stack, [
        "slug",
        "name",
        "slashCommand",
        "claudeCommand",
        "sourcePath",
        "charCount",
        "estTokens",
        "curated",
      ]);
      expectOnlyFields(stack.curated, ["titleZh", "taglineZh", "taglineEn"]);
      expect(skill).toMatchObject(stack);

      const route = toSkillRouteSummary(skill);
      expectOnlyFields(route, [
        "slug",
        "name",
        "slashCommand",
        "claudeCommand",
        "useWhenEn",
        "refs",
        "curated",
      ]);
      expectOnlyFields(route.refs, ["principles"]);
      expectOnlyFields(route.curated, [
        "titleZh",
        "taglineZh",
        "taglineEn",
        "whenToUseZh",
        "tags",
      ]);
      expect(skill).toMatchObject(route);
    }
  });

  it("keeps playbook summaries to the fields each list reads", () => {
    for (const playbook of catalog.playbooks) {
      const card = toPlaybookCardSummary(playbook);
      expectOnlyFields(card, [
        "slug",
        "title",
        "label",
        "summaryEn",
        "stepCount",
        "lineCount",
        "sourcePath",
        "refs",
        "curated",
      ]);
      expectOnlyFields(card.refs, ["skills"]);
      expectOnlyFields(
        card.curated,
        ["category", "titleZh", "summaryZh", "triggerKeywords", "sample"],
        ["usedInThisBuild"],
      );
      expectDefaultsOnlySample(card.curated.sample, playbook.curated.sample);

      expect({
        ...playbook,
        curated: { ...playbook.curated, sample: card.curated.sample },
      }).toMatchObject(card);

      const stack = toPlaybookStackSummary(playbook);
      expectOnlyFields(stack, [
        "slug",
        "title",
        "summaryEn",
        "sourcePath",
        "charCount",
        "estTokens",
        "curated",
      ]);
      expectOnlyFields(stack.curated, ["titleZh", "summaryZh"]);
      expect(playbook).toMatchObject(stack);

      const route = toPlaybookRouteSummary(playbook);
      expectOnlyFields(route, [
        "slug",
        "title",
        "label",
        "summaryEn",
        "stepCount",
        "lineCount",
        "refs",
        "curated",
      ]);
      expectOnlyFields(route.refs, ["principles"]);
      expectOnlyFields(route.curated, ["titleZh", "summaryZh", "triggerKeywords"]);
      expect(playbook).toMatchObject(route);
    }
  });

  it("keeps principle summaries to the fields each list reads", () => {
    for (const principle of catalog.principles) {
      const card = toPrincipleCardSummary(principle);
      expectOnlyFields(card, [
        "slug",
        "shortName",
        "title",
        "group",
        "ruleEn",
        "lineCount",
        "referencedBy",
        "sourcePath",
        "githubUrl",
        "curated",
      ]);
      expectOnlyFields(
        card.curated,
        [
          "titleZh",
          "ruleZh",
          "insteadOfZh",
          "insteadOfEn",
          "doThisZh",
          "doThisEn",
          "promptTemplate",
        ],
        ["usedInThisBuild", "buildEvidenceZh", "buildEvidenceEn"],
      );
      expect(principle).toMatchObject(card);

      const route = toPrincipleRouteSummary(principle);
      expectOnlyFields(route, ["slug", "shortName", "title", "ruleEn", "curated"]);
      expectOnlyFields(route.curated, ["titleZh", "ruleZh"]);
      expect(principle).toMatchObject(route);

      const stack = toPrincipleStackSummary(principle);
      expectOnlyFields(stack, [
        "slug",
        "shortName",
        "title",
        "ruleEn",
        "sourcePath",
        "charCount",
        "estTokens",
        "curated",
      ]);
      expectOnlyFields(stack.curated, ["titleZh", "ruleZh"]);
      expect(principle).toMatchObject(stack);
    }
  });

  it("filters and sorts skill card summaries to the same slugs as full skills", () => {
    const cards = catalog.skills.map(toSkillCardSummary);
    const unfiltered = {
      query: "",
      categories: new Set<SkillCategory>(),
      onlyAutoRouted: false,
      onlyMultiModel: false,
      onlyFeatured: false,
    };
    const filters: readonly Parameters<typeof filterAndSortSkills>[1][] = [
      { ...unfiltered, query: "review", sort: "featured" },
      { ...unfiltered, query: "bug", sort: "referenced" },
      { ...unfiltered, query: "效能", sort: "shortest" },
      { ...unfiltered, query: "/interrogate", sort: "name" },
      {
        ...unfiltered,
        categories: new Set<SkillCategory>(["build", "review"]),
        onlyAutoRouted: true,
        sort: "shortest",
      },
      { ...unfiltered, onlyMultiModel: true, sort: "referenced" },
      { ...unfiltered, onlyFeatured: true, sort: "featured" },
    ];

    for (const filter of filters) {
      const fullSlugs = filterAndSortSkills(catalog.skills, filter).map((skill) => skill.slug);
      const cardSlugs = filterAndSortSkills(cards, filter).map((skill) => skill.slug);
      expect(fullSlugs.length, `no skills matched ${JSON.stringify(filter)}`).toBeGreaterThan(0);
      expect(cardSlugs).toEqual(fullSlugs);
    }
  });

  it("routes summaries to the same playbooks, skills, principles and prompt as full entries", () => {
    const summaries = {
      skills: catalog.skills.map(toSkillRouteSummary),
      playbooks: catalog.playbooks.map(toPlaybookRouteSummary),
      principles: catalog.principles.map(toPrincipleRouteSummary),
    };
    const fullEntries = {
      skills: catalog.skills,
      playbooks: catalog.playbooks,
      principles: catalog.principles,
    };
    const queries = [
      ...ROUTER_PRESETS.map((preset) => preset.query),
      "列表靜置時有 bug 會偶發漂移，幫我重現修復",
    ];

    function outcome(result: ReturnType<typeof routeScenario>) {
      return {
        playbooks: result.playbooks.map(({ item, score }) => ({ slug: item.slug, score })),
        skills: result.skills.map(({ item, score }) => ({ slug: item.slug, score })),
        principles: result.principles.map((principle) => principle.slug),
        suggestedCommandSlug: result.suggestedCommandSlug,
        suggestedPromptBody: result.suggestedPromptBody,
      };
    }

    for (const query of queries) {
      const fromFull = outcome(routeScenario({ query, ...fullEntries }));
      const fromSummaries = outcome(routeScenario({ query, ...summaries }));
      expect(
        fromFull.playbooks.length + fromFull.skills.length,
        `nothing routed for ${query}`,
      ).toBeGreaterThan(0);
      expect(fromSummaries).toEqual(fromFull);
    }
  });
});
