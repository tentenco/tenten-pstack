import type {
  EntryDetail,
  RawAgent,
  RawAutomation,
  RawCatalog,
  RawGuide,
  RawPlaybook,
  RawPrinciple,
  RawSkill,
} from "./pstack.schemas";

export type {
  EntryDetail,
  RawAgent,
  RawAutomation,
  RawCatalog,
  RawGuide,
  RawPlaybook,
  RawPrinciple,
  RawSkill,
};

export const LOCALES = ["zh", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const HARNESS_TARGETS = ["cursor", "claude-code", "universal"] as const;
export type HarnessTarget = (typeof HARNESS_TARGETS)[number];

export const SKILL_CATEGORY_IDS = [
  "entry",
  "frame",
  "understand",
  "design",
  "build",
  "review",
] as const;
export type SkillCategory = (typeof SKILL_CATEGORY_IDS)[number];

export const PRINCIPLE_GROUP_IDS = [
  "core",
  "architecture",
  "verification",
  "delegation",
  "meta",
] as const;
export type PrincipleGroup = (typeof PRINCIPLE_GROUP_IDS)[number];

export const PLAYBOOK_CATEGORY_IDS = [
  "diagnose",
  "build",
  "ship",
  "autonomous",
  "meta",
] as const;
export type PlaybookCategory = (typeof PLAYBOOK_CATEGORY_IDS)[number];

export const SORT_ORDERS = ["featured", "referenced", "shortest", "name"] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];

function isOneOf<T extends string>(options: readonly T[], value: unknown): value is T {
  return options.some((option) => option === value);
}

export function isLocale(value: unknown): value is Locale {
  return isOneOf(LOCALES, value);
}

export function isHarnessTarget(value: unknown): value is HarnessTarget {
  return isOneOf(HARNESS_TARGETS, value);
}

export function isSortOrder(value: unknown): value is SortOrder {
  return isOneOf(SORT_ORDERS, value);
}

export interface PromptVariable {
  readonly key: string;
  readonly labelZh: string;
  readonly labelEn: string;
  readonly defaultValue: string;
  readonly placeholderZh: string;
  readonly placeholderEn: string;
}

export interface PromptSample {
  readonly id: string;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly scenarioZh: string;
  readonly scenarioEn: string;
  readonly template: string;
  readonly variables: readonly PromptVariable[];
  readonly expectedOutputZh: string;
  readonly expectedOutputEn: string;
  readonly noteZh?: string;
  readonly noteEn?: string;
}

export interface CuratedSkillOverlay {
  readonly category: SkillCategory;
  readonly featuredRank?: number;
  readonly autoRoutedByPotetoMode: boolean;
  readonly cursorOnly?: boolean;
  readonly multiModel?: boolean;
  readonly titleZh: string;
  readonly taglineZh: string;
  readonly taglineEn: string;
  readonly whenToUseZh: string;
  readonly whatHappensZh: readonly string[];
  readonly whatHappensEn: readonly string[];
  readonly tags: readonly string[];
  readonly samples: readonly [PromptSample, ...PromptSample[]];
}

export interface CuratedPrincipleOverlay {
  readonly titleZh: string;
  readonly ruleZh: string;
  readonly whenToApplyZh: string;
  readonly insteadOfZh: string;
  readonly doThisZh: string;
  readonly insteadOfEn: string;
  readonly doThisEn: string;
  readonly promptTemplate: string;
  readonly usedInThisBuild?: boolean;
  readonly buildEvidenceZh?: string;
  readonly buildEvidenceEn?: string;
}

export interface CuratedPlaybookOverlay {
  readonly category: PlaybookCategory;
  readonly titleZh: string;
  readonly summaryZh: string;
  readonly triggerKeywords: readonly string[];
  readonly sample: PromptSample;
  readonly usedInThisBuild?: boolean;
}

export interface CuratedAgentOverlay {
  readonly titleZh: string;
  readonly roleZh: string;
  readonly roleEn: string;
  readonly summaryZh: string;
  readonly claudeName: string;
  readonly sample: PromptSample;
}

export interface CuratedAutomationOverlay {
  readonly titleZh: string;
  readonly summaryZh: string;
  readonly setupStepsZh: readonly string[];
  readonly setupStepsEn: readonly string[];
  readonly sample: PromptSample;
}

export interface EnrichedSkill extends RawSkill {
  readonly curated: CuratedSkillOverlay;
}

export interface EnrichedPrinciple extends RawPrinciple {
  readonly curated: CuratedPrincipleOverlay;
}

export interface EnrichedPlaybook extends RawPlaybook {
  readonly curated: CuratedPlaybookOverlay;
}

export interface EnrichedAgent extends RawAgent {
  readonly curated: CuratedAgentOverlay;
}

export interface EnrichedAutomation extends RawAutomation {
  readonly curated: CuratedAutomationOverlay;
}

type CatalogProjection<
  Entry extends { readonly curated: object },
  Field extends Exclude<keyof Entry, "curated">,
  CuratedField extends keyof Entry["curated"],
> = Pick<Entry, Field> & { readonly curated: Pick<Entry["curated"], CuratedField> };

interface PrincipleRefs {
  readonly refs: Pick<RawSkill["refs"], "principles">;
}

export type PromptVariableDefault = Pick<PromptVariable, "key" | "defaultValue">;

export type PromptSampleDefaults = Pick<PromptSample, "template"> & {
  readonly variables: readonly PromptVariableDefault[];
};

export type FilterableSkill = CatalogProjection<
  EnrichedSkill,
  | "slug"
  | "slashCommand"
  | "claudeCommand"
  | "description"
  | "useWhenEn"
  | "lineCount"
  | "referencedBy",
  | "category"
  | "featuredRank"
  | "autoRoutedByPotetoMode"
  | "multiModel"
  | "titleZh"
  | "taglineZh"
  | "taglineEn"
  | "whenToUseZh"
  | "tags"
>;

export type RoutableSkill = CatalogProjection<
  EnrichedSkill,
  "slug" | "useWhenEn",
  "titleZh" | "taglineZh" | "whenToUseZh" | "tags"
> &
  PrincipleRefs;

export type RoutablePlaybook = CatalogProjection<
  EnrichedPlaybook,
  "slug" | "label" | "summaryEn",
  "titleZh" | "summaryZh" | "triggerKeywords"
> &
  PrincipleRefs;

export type RoutablePrinciple = Pick<EnrichedPrinciple, "slug">;

export type SkillCardSummary = FilterableSkill &
  Pick<EnrichedSkill, "name" | "estTokens" | "sourcePath"> & {
    readonly curated: {
      readonly samples: readonly [PromptSampleDefaults];
      readonly sampleCount: number;
    };
  };

export type SkillSizeSummary = CatalogProjection<
  EnrichedSkill,
  "slug" | "name" | "charCount" | "estTokens" | "disableModelInvocation" | "sourcePath",
  "titleZh"
>;

export type SkillStackSummary = CatalogProjection<
  EnrichedSkill,
  "slug" | "name" | "slashCommand" | "claudeCommand" | "sourcePath" | "charCount" | "estTokens",
  "titleZh" | "taglineZh" | "taglineEn"
>;

export type SkillRouteSummary = RoutableSkill &
  CatalogProjection<EnrichedSkill, "name" | "slashCommand" | "claudeCommand", "taglineEn">;

export type PlaybookCardSummary = CatalogProjection<
  EnrichedPlaybook,
  "slug" | "title" | "label" | "summaryEn" | "stepCount" | "lineCount" | "sourcePath",
  "category" | "titleZh" | "summaryZh" | "triggerKeywords" | "usedInThisBuild"
> & {
  readonly refs: Pick<EnrichedPlaybook["refs"], "skills">;
  readonly curated: { readonly sample: PromptSampleDefaults };
};

export type PlaybookStackSummary = CatalogProjection<
  EnrichedPlaybook,
  "slug" | "title" | "summaryEn" | "sourcePath" | "charCount" | "estTokens",
  "titleZh" | "summaryZh"
>;

export type PlaybookRouteSummary = RoutablePlaybook &
  Pick<EnrichedPlaybook, "title" | "stepCount" | "lineCount">;

export type PrincipleCardSummary = CatalogProjection<
  EnrichedPrinciple,
  | "slug"
  | "shortName"
  | "title"
  | "group"
  | "ruleEn"
  | "lineCount"
  | "referencedBy"
  | "sourcePath"
  | "githubUrl",
  | "titleZh"
  | "ruleZh"
  | "insteadOfZh"
  | "insteadOfEn"
  | "doThisZh"
  | "doThisEn"
  | "promptTemplate"
  | "usedInThisBuild"
  | "buildEvidenceZh"
  | "buildEvidenceEn"
>;

export type PrincipleRouteSummary = CatalogProjection<
  EnrichedPrinciple,
  "slug" | "shortName" | "title" | "ruleEn",
  "titleZh" | "ruleZh"
>;

export type PrincipleStackSummary = PrincipleRouteSummary &
  Pick<EnrichedPrinciple, "sourcePath" | "charCount" | "estTokens">;

export const SKILL_CATEGORIES: readonly {
  readonly id: SkillCategory;
  readonly labelZh: string;
  readonly labelEn: string;
  readonly eyebrowEn: string;
  readonly descZh: string;
  readonly descEn: string;
}[] = [
  {
    id: "entry",
    labelZh: "入口與模式設定",
    labelEn: "Entry & routing",
    eyebrowEn: "ENTRY & SETUP",
    descZh: "從這裡開始。由主路由器挑 Playbook、設定各角色模型，或把你自己的習慣抽成專屬模式。",
    descEn: "Start here. Route tasks to playbooks, map models per role, or distill your own workflow mode.",
  },
  {
    id: "frame",
    labelZh: "需求釐清與提詞",
    labelEn: "Framing & prompts",
    eyebrowEn: "PROMPT CLARITY",
    descZh: "動手寫程式碼前先把問題定義對。加深 prompt、借用專家術語、請 Agent 先覆述目標。",
    descEn: "Sharpen the problem before writing code. Deepen prompts, find expert vocabulary, verify intent.",
  },
  {
    id: "understand",
    labelZh: "理解與脈絡追蹤",
    labelEn: "Codebase & context",
    eyebrowEn: "UNDERSTANDING",
    descZh: "拆解子系統怎麼運作、從 Git 紀錄查當初為何這樣設計、重建脈絡與估算改動爆炸半徑。",
    descEn: "Walk through subsystems, trace historical rationale, catch up quickly, and measure blast radius.",
  },
  {
    id: "design",
    labelZh: "架構與平行探索",
    labelEn: "Architecture & parallelism",
    eyebrowEn: "DESIGN & SCALE",
    descZh: "跨函式邊界前先定資料形狀與介面，或同時派多個 Worker 做分片執行與多模型對決。",
    descEn: "Settle types and boundaries before code, or fan out parallel workers and competing attempts.",
  },
  {
    id: "build",
    labelZh: "實作、驗證與證明",
    labelEn: "Build & verification",
    eyebrowEn: "VERIFICATION-FIRST",
    descZh: "以紅綠燈 TDD、型別紀律、自動化驗證技能、基準檢核與 TLA+/Lean 4 形式驗證交付證據。",
    descEn: "Prove behavior with TDD, strict TypeScript, local verification skills, benchmarks, and formal specs.",
  },
  {
    id: "review",
    labelZh: "審查、去噪與沉澱",
    labelEn: "Review & cleanup",
    eyebrowEn: "REVIEW & DISTILL",
    descZh: "多模型對抗審查、砍掉廢話註解與 AI 腔文字、留存 TSV 決策軌跡，把踩坑沉澱成結構規則。",
    descEn: "Adversarial review, comment purging, AI-tell removal, TSV audit trails, and encoding lessons.",
  },
];

export const PRINCIPLE_GROUPS: readonly {
  readonly id: PrincipleGroup;
  readonly labelZh: string;
  readonly labelEn: string;
  readonly descZh: string;
  readonly descEn: string;
}[] = [
  {
    id: "core",
    labelZh: "核心思維",
    labelEn: "Core",
    descZh: "動手前先做減法、定好資料形狀、打造可重跑的工具槓桿，並把使用者體驗擺在實作方便之前。",
    descEn: "Subtract before adding, pick the right data shape first, build reusable levers, and put UX first.",
  },
  {
    id: "architecture",
    labelZh: "系統架構",
    labelEn: "Architecture",
    descZh: "把規則編進型別與領域結構，邊界集中驗證、操作保持冪等、遷移後直接刪舊 API。",
    descEn: "Encode invariants in types and domain structures, validate at boundaries, keep operations idempotent.",
  },
  {
    id: "verification",
    labelZh: "驗證證據",
    labelEn: "Verification",
    descZh: "用真實產出與行為測試證明有效，追到第一個出錯的根因，每次改動都拆成可驗證的小單元。",
    descEn: "Verify the real artifact, fix root causes, test observable behavior, and slice into verifiable units.",
  },
  {
    id: "delegation",
    labelZh: "委派與自治",
    labelEn: "Delegation",
    descZh: "把大量輸出導給 subagent 保護主對話視窗，可逆工作直接推進不卡在反覆詢問。",
    descEn: "Protect the main context window with subagents and avoid stalling on reversible decisions.",
  },
  {
    id: "meta",
    labelZh: "元規則",
    labelEn: "Meta",
    descZh: "重複糾正兩次的規則不該再寫成更多文字，直接升級成 lint、型別、檢查腳本或中繼資料。",
    descEn: "Replace repeated prose instructions with lints, metadata flags, runtime checks, or scripts.",
  },
];

export const PLAYBOOK_CATEGORIES: readonly {
  readonly id: PlaybookCategory;
  readonly labelZh: string;
  readonly labelEn: string;
}[] = [
  { id: "diagnose", labelZh: "調查與除錯", labelEn: "Diagnose & debug" },
  { id: "build", labelZh: "開發與設計", labelEn: "Build & design" },
  { id: "ship", labelZh: "PR 與上線", labelEn: "PR & shipping" },
  { id: "autonomous", labelZh: "長程與接手", labelEn: "Autonomous & handoff" },
  { id: "meta", labelZh: "技能與評測", labelEn: "Skills & evals" },
];

export const OFFICIAL_SITE_URL = "https://tenten.co/pstack";
export const GA_MEASUREMENT_ID = "G-735HX2WYWK";

export function interpolatePrompt(
  template: string,
  values: Readonly<Record<string, string>>,
  variables: readonly PromptVariableDefault[],
): string {
  const defaults = new Map(variables.map((v) => [v.key, v.defaultValue]));
  return template.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_match, key: string) => {
    const provided = Object.hasOwn(values, key) ? values[key]?.trim() : undefined;
    if (provided && provided.length > 0) {
      return provided;
    }
    return defaults.get(key) ?? `[${key}]`;
  });
}

export function formatHarnessPrompt(input: {
  readonly commandSlug: string;
  readonly body: string;
  readonly target: HarnessTarget;
  readonly sourcePath?: string;
}): string {
  const cleanBody = input.body.trim();
  switch (input.target) {
    case "cursor":
      return cleanBody ? `/${input.commandSlug} ${cleanBody}` : `/${input.commandSlug}`;
    case "claude-code":
      return cleanBody
        ? `/pstack:${input.commandSlug} ${cleanBody}`
        : `/pstack:${input.commandSlug}`;
    case "universal": {
      const refPath = input.sourcePath ?? `skills/${input.commandSlug}/SKILL.md`;
      return cleanBody
        ? `Read and follow pstack skill \`${input.commandSlug}\` (${refPath}) strictly for this task:\n\n${cleanBody}`
        : `Read and follow pstack skill \`${input.commandSlug}\` (${refPath}) strictly on the current working state.`;
    }
    default: {
      const _exhaustive: never = input.target;
      return _exhaustive;
    }
  }
}

export function formatInstallCommand(target: HarnessTarget): string {
  switch (target) {
    case "cursor":
      return `/add-plugin pstack`;
    case "claude-code":
      return `/plugin marketplace add cursor/plugins\n/plugin install pstack@cursor-plugins`;
    case "universal":
      return [
        "git clone --depth 1 --filter=blob:none --sparse https://github.com/cursor/plugins.git .pstack-src",
        "git -C .pstack-src sparse-checkout set pstack",
        "cp -R .pstack-src/pstack/skills/* .agents/skills/",
      ].join("\n");
    default: {
      const _exhaustive: never = target;
      return _exhaustive;
    }
  }
}

export function encodeStackParam(slugs: readonly string[]): string {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const slug of slugs) {
    const normalized = slug.trim().toLowerCase();
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      ordered.push(normalized);
    }
  }
  return ordered.join(",");
}

export function decodeStackParam(
  raw: string | null | undefined,
  validSlugs: ReadonlySet<string>,
): string[] {
  if (!raw) {
    return [];
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(",")) {
    const slug = part.trim().toLowerCase();
    if (slug && validSlugs.has(slug) && !seen.has(slug)) {
      seen.add(slug);
      out.push(slug);
    }
  }
  return out;
}

export function formatStackExport(input: {
  readonly items: readonly {
    readonly slug: string;
    readonly title: string;
    readonly summary: string;
    readonly sourcePath: string;
    readonly kind: "skill" | "principle" | "playbook";
  }[];
  readonly target: HarnessTarget;
  readonly locale: Locale;
  readonly shareUrl: string;
}): string {
  const header =
    input.locale === "zh"
      ? `# 我的 pstack 常用組合（${input.items.length} 項）`
      : `# My pstack loadout (${input.items.length} items)`;
  const install = formatInstallCommand(input.target);
  const lines = input.items.map((item) => {
    const cmd =
      item.kind === "playbook"
        ? input.target === "claude-code"
          ? `/pstack:poteto-mode`
          : input.target === "cursor"
            ? `/poteto-mode`
            : item.sourcePath
        : input.target === "claude-code"
          ? `/pstack:${item.slug}`
          : input.target === "cursor"
            ? `/${item.slug}`
            : item.sourcePath;
    return `- \`${cmd}\` — **${item.title}**: ${item.summary}`;
  });

  const agentSnippet =
    input.target === "universal"
      ? [
          "",
          input.locale === "zh" ? "## 貼進 AGENTS.md" : "## Add to AGENTS.md",
          "```markdown",
          "Start non-trivial tasks by reading the relevant pstack skill file before editing code:",
          ...input.items.map((i) => `- ${i.slug}: ${i.sourcePath}`),
          "```",
        ]
      : [];

  return [
    header,
    "",
    `${input.locale === "zh" ? "分享連結" : "Share URL"}: ${input.shareUrl}`,
    "",
    input.locale === "zh" ? "## 安裝指令" : "## Install",
    "```bash",
    install,
    "```",
    "",
    input.locale === "zh" ? "## 精選項目" : "## Selected items",
    ...lines,
    ...agentSnippet,
  ].join("\n");
}

export function filterAndSortSkills<Skill extends FilterableSkill>(
  skills: readonly Skill[],
  options: {
    readonly query: string;
    readonly categories: ReadonlySet<SkillCategory>;
    readonly onlyAutoRouted: boolean;
    readonly onlyMultiModel: boolean;
    readonly onlyFeatured: boolean;
    readonly sort: SortOrder;
  },
): Skill[] {
  const q = options.query.trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

  const filtered = skills.filter((skill) => {
    if (options.categories.size > 0 && !options.categories.has(skill.curated.category)) {
      return false;
    }
    if (options.onlyAutoRouted && !skill.curated.autoRoutedByPotetoMode) {
      return false;
    }
    if (options.onlyMultiModel && !skill.curated.multiModel) {
      return false;
    }
    if (options.onlyFeatured && skill.curated.featuredRank === undefined) {
      return false;
    }
    if (tokens.length === 0) {
      return true;
    }
    const haystack = [
      skill.slug,
      skill.slashCommand,
      skill.claudeCommand,
      skill.description,
      skill.useWhenEn,
      skill.curated.titleZh,
      skill.curated.taglineZh,
      skill.curated.taglineEn,
      skill.curated.whenToUseZh,
      ...skill.curated.tags,
    ]
      .join(" ")
      .toLowerCase();
    return tokens.every((t) => haystack.includes(t));
  });

  const sorted = [...filtered];
  switch (options.sort) {
    case "featured":
      sorted.sort((a, b) => {
        const ra = a.curated.featuredRank ?? 999;
        const rb = b.curated.featuredRank ?? 999;
        if (ra !== rb) {
          return ra - rb;
        }
        const refDiff =
          b.referencedBy.skills.length +
          b.referencedBy.playbooks.length -
          (a.referencedBy.skills.length + a.referencedBy.playbooks.length);
        if (refDiff !== 0) {
          return refDiff;
        }
        return a.slug.localeCompare(b.slug);
      });
      break;
    case "referenced":
      sorted.sort((a, b) => {
        const diff =
          b.referencedBy.skills.length +
          b.referencedBy.playbooks.length -
          (a.referencedBy.skills.length + a.referencedBy.playbooks.length);
        return diff !== 0 ? diff : a.slug.localeCompare(b.slug);
      });
      break;
    case "shortest":
      sorted.sort((a, b) =>
        a.lineCount !== b.lineCount ? a.lineCount - b.lineCount : a.slug.localeCompare(b.slug),
      );
      break;
    case "name":
      sorted.sort((a, b) => a.slug.localeCompare(b.slug));
      break;
    default: {
      const _exhaustive: never = options.sort;
      return _exhaustive;
    }
  }
  return sorted;
}

export interface RouterRecommendation<
  Skill extends RoutableSkill,
  Playbook extends RoutablePlaybook,
  Principle extends RoutablePrinciple,
> {
  readonly playbooks: readonly { readonly item: Playbook; readonly score: number }[];
  readonly skills: readonly { readonly item: Skill; readonly score: number }[];
  readonly principles: readonly Principle[];
  readonly suggestedCommandSlug: string;
  readonly suggestedPromptBody: string;
}

export function routeScenario<
  Skill extends RoutableSkill,
  Playbook extends RoutablePlaybook,
  Principle extends RoutablePrinciple,
>(input: {
  readonly query: string;
  readonly skills: readonly Skill[];
  readonly playbooks: readonly Playbook[];
  readonly principles: readonly Principle[];
}): RouterRecommendation<Skill, Playbook, Principle> {
  const raw = input.query.trim().slice(0, 500);
  const normalized = raw.toLowerCase();
  const STOP_WORDS = new Set([
    "this",
    "that",
    "with",
    "from",
    "then",
    "when",
    "where",
    "even",
    "have",
    "has",
    "the",
    "and",
    "for",
    "first",
    "want",
    "need",
    "into",
    "every",
    "your",
    "make",
  ]);
  const words = normalized
    .split(/[\s,，。、；;/?？!！()（）]+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  const cjkChunks = raw.match(/[\u4e00-\u9fff]{2,}/g) ?? [];
  const terms = Array.from(new Set([...words, ...cjkChunks.map((c) => c.toLowerCase())]));

  const hasWord = (hay: string, term: string): boolean => {
    if (/^[a-z0-9-]+$/.test(term)) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(hay);
    }
    return hay.includes(term);
  };

  const scoreText = (fields: readonly { text: string; weight: number }[]): number => {
    if (!normalized) {
      return 0;
    }
    let score = 0;
    for (const field of fields) {
      const hay = field.text.toLowerCase();
      if (normalized.length >= 3 && hay.includes(normalized)) {
        score += field.weight * 3;
      }
      for (const term of terms) {
        if (hasWord(hay, term)) {
          score += field.weight;
        }
      }
      if (hay.length >= 3 && hasWord(normalized, hay)) {
        score += field.weight * 2;
      }
    }
    return score;
  };

  const formalQuery = /\b(tla|tlc|lean|formal|statechart|invariant|race|proof|mermaid)\b|形式驗證|狀態機|證明/.test(
    normalized,
  );

  const scoredPlaybooks = input.playbooks
    .map((item) => {
      const kwScore = item.curated.triggerKeywords.reduce((acc, kw) => {
        const k = kw.toLowerCase();
        if (hasWord(normalized, k)) {
          return acc + 12;
        }
        return terms.some((t) => t.length >= 3 && hasWord(k, t)) ? acc + 5 : acc;
      }, 0);
      const textScore = scoreText([
        { text: item.slug.replace(/-/g, " "), weight: 6 },
        { text: item.curated.titleZh, weight: 6 },
        { text: item.curated.summaryZh, weight: 3 },
        { text: item.summaryEn, weight: 3 },
      ]);
      return { item, score: kwScore + textScore };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const scoredSkills = input.skills
    .map((item) => {
      if (
        !formalQuery &&
        (item.slug.includes("formal-verification") || item.slug === "statechart")
      ) {
        return { item, score: 0 };
      }
      const tagScore = item.curated.tags.reduce((acc, tag) => {
        const k = tag.toLowerCase();
        if (hasWord(normalized, k)) {
          return acc + 10;
        }
        return terms.some((t) => t.length >= 3 && hasWord(k, t)) ? acc + 4 : acc;
      }, 0);
      const textScore = scoreText([
        { text: item.slug.replace(/-/g, " "), weight: 8 },
        { text: item.curated.titleZh, weight: 7 },
        { text: item.curated.taglineZh, weight: 4 },
        { text: item.curated.whenToUseZh, weight: 3 },
        { text: item.useWhenEn, weight: 3 },
      ]);
      return { item, score: tagScore + textScore };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const principleSlugs = new Set<string>();
  for (const pb of scoredPlaybooks) {
    for (const p of pb.item.refs.principles) {
      principleSlugs.add(p);
    }
  }
  for (const sk of scoredSkills) {
    for (const p of sk.item.refs.principles) {
      principleSlugs.add(p);
    }
  }
  const matchedPrinciples = input.principles
    .filter((p) => principleSlugs.has(p.slug))
    .slice(0, 4);

  const topPlaybook = scoredPlaybooks[0]?.item;
  const topSkill = scoredSkills[0]?.item;

  const directSkillWins =
    topSkill &&
    (!topPlaybook || (scoredSkills[0]?.score ?? 0) >= (scoredPlaybooks[0]?.score ?? 0) + 6) &&
    topSkill.slug !== "poteto-mode";

  const suggestedCommandSlug = directSkillWins ? topSkill.slug : "poteto-mode";
  const suggestedPromptBody =
    raw.length > 0
      ? directSkillWins
        ? raw
        : topPlaybook
          ? `${raw} (use the ${topPlaybook.label} playbook, verify with real output before reporting done)`
          : raw
      : "describe your task here. repro or inspect first, propose the data shape, then implement and verify.";

  return {
    playbooks: scoredPlaybooks,
    skills: scoredSkills,
    principles: matchedPrinciples,
    suggestedCommandSlug,
    suggestedPromptBody,
  };
}

export function buildSharePost(input: {
  readonly title: string;
  readonly command: string;
  readonly summary: string;
  readonly url: string;
  readonly locale: Locale;
}): string {
  if (input.locale === "zh") {
    return [
      `${input.title}（${input.command}）`,
      input.summary,
      `從 @poteto 的 pstack 整理，支援 Cursor / Claude Code / Codex / Antigravity 直接複製 prompt：`,
      input.url,
    ].join("\n\n");
  }
  return [
    `${input.title} (${input.command})`,
    input.summary,
    `From @poteto's pstack collection with copy-ready prompts for Cursor, Claude Code, Codex, and Antigravity:`,
    input.url,
  ].join("\n\n");
}
