import { z } from "zod";

export const LocaleSchema = z.enum(["zh", "en"]);
export type Locale = z.infer<typeof LocaleSchema>;

export const HarnessTargetSchema = z.enum(["cursor", "claude-code", "universal"]);
export type HarnessTarget = z.infer<typeof HarnessTargetSchema>;

export const SkillCategorySchema = z.enum([
  "entry",
  "frame",
  "understand",
  "design",
  "build",
  "review",
]);
export type SkillCategory = z.infer<typeof SkillCategorySchema>;

export const PrincipleGroupSchema = z.enum([
  "core",
  "architecture",
  "verification",
  "delegation",
  "meta",
]);
export type PrincipleGroup = z.infer<typeof PrincipleGroupSchema>;

export const PlaybookCategorySchema = z.enum([
  "diagnose",
  "build",
  "ship",
  "autonomous",
  "meta",
]);
export type PlaybookCategory = z.infer<typeof PlaybookCategorySchema>;

export const SortOrderSchema = z.enum(["featured", "referenced", "shortest", "name"]);
export type SortOrder = z.infer<typeof SortOrderSchema>;

const CrossRefSchema = z.object({
  skills: z.array(z.string()),
  principles: z.array(z.string()),
  playbooks: z.array(z.string()),
});

const ReferencedBySchema = z.object({
  skills: z.array(z.string()),
  playbooks: z.array(z.string()),
});

export const RawSkillSchema = z.object({
  kind: z.literal("skill"),
  slug: z.string().min(1),
  name: z.string().min(1),
  slashCommand: z.string().min(2),
  claudeCommand: z.string().min(2),
  description: z.string(),
  useWhenEn: z.string(),
  readmeExample: z.string().nullable(),
  disableModelInvocation: z.boolean(),
  icon: z.string().nullable(),
  color: z.string().nullable(),
  paths: z.array(z.string()),
  lineCount: z.number().int().positive(),
  charCount: z.number().int().positive(),
  estTokens: z.number().int().positive(),
  wordCount: z.number().int().nonnegative(),
  extraFileCount: z.number().int().nonnegative(),
  refs: CrossRefSchema,
  referencedBy: ReferencedBySchema,
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawSkill = z.infer<typeof RawSkillSchema>;

export const RawPrincipleSchema = z.object({
  kind: z.literal("principle"),
  slug: z.string().min(1),
  shortName: z.string().min(1),
  title: z.string().min(1),
  group: PrincipleGroupSchema,
  ruleEn: z.string(),
  description: z.string(),
  slashCommand: z.string().min(2),
  claudeCommand: z.string().min(2),
  disableModelInvocation: z.boolean(),
  lineCount: z.number().int().positive(),
  charCount: z.number().int().positive(),
  estTokens: z.number().int().positive(),
  wordCount: z.number().int().nonnegative(),
  refs: CrossRefSchema,
  referencedBy: ReferencedBySchema,
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawPrinciple = z.infer<typeof RawPrincipleSchema>;

export const RawPlaybookSchema = z.object({
  kind: z.literal("playbook"),
  slug: z.string().min(1),
  title: z.string().min(1),
  label: z.string().min(1),
  summaryEn: z.string(),
  stepCount: z.number().int().nonnegative(),
  lineCount: z.number().int().positive(),
  charCount: z.number().int().positive(),
  estTokens: z.number().int().positive(),
  wordCount: z.number().int().nonnegative(),
  refs: CrossRefSchema,
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawPlaybook = z.infer<typeof RawPlaybookSchema>;

export const RawAgentSchema = z.object({
  kind: z.literal("agent"),
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  model: z.string().nullable(),
  isBackground: z.boolean(),
  lineCount: z.number().int().positive(),
  charCount: z.number().int().positive(),
  estTokens: z.number().int().positive(),
  wordCount: z.number().int().nonnegative(),
  refs: CrossRefSchema,
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawAgent = z.infer<typeof RawAgentSchema>;

export const RawAutomationSchema = z.object({
  kind: z.literal("automation"),
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  cursorOnly: z.boolean(),
  fileCount: z.number().int().positive(),
  lineCount: z.number().int().positive(),
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawAutomation = z.infer<typeof RawAutomationSchema>;

export const RawGuideSchema = z.object({
  slug: z.string().min(1),
  order: z.number().int().nonnegative(),
  title: z.string().min(1),
  lineCount: z.number().int().positive(),
  charCount: z.number().int().positive(),
  estTokens: z.number().int().positive(),
  wordCount: z.number().int().nonnegative(),
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawGuide = z.infer<typeof RawGuideSchema>;

export const RawCatalogSchema = z.object({
  meta: z.object({
    name: z.string(),
    displayName: z.string(),
    version: z.string(),
    description: z.string(),
    author: z.string(),
    authorHandle: z.string(),
    license: z.string(),
    homepage: z.string().url(),
    repository: z.string().url(),
    commit: z.string(),
    shortCommit: z.string(),
    commitDate: z.string(),
    counts: z.object({
      totalSkills: z.number().int(),
      workflowSkills: z.number().int(),
      principles: z.number().int(),
      playbooks: z.number().int(),
      agents: z.number().int(),
      automations: z.number().int(),
      guides: z.number().int(),
    }),
    contextBenchmarks: z.object({
      potetoModeChars: z.number().int().nonnegative(),
      workerChars: z.number().int().nonnegative(),
      claudeAdapterChars: z.number().int().nonnegative(),
      avgPlaybookChars: z.number().int().nonnegative(),
      avgPrincipleChars: z.number().int().nonnegative(),
      totalWorkflowChars: z.number().int().nonnegative(),
      autoInvocableSkills: z.array(z.string()),
      typicalCursorRunChars: z.number().int().nonnegative(),
      typicalClaudeRunChars: z.number().int().nonnegative(),
    }),
  }),
  skills: z.array(RawSkillSchema),
  principles: z.array(RawPrincipleSchema),
  playbooks: z.array(RawPlaybookSchema),
  agents: z.array(RawAgentSchema),
  automations: z.array(RawAutomationSchema),
  guides: z.array(RawGuideSchema),
});
export type RawCatalog = z.infer<typeof RawCatalogSchema>;

export const EntryDetailSchema = z.object({
  kind: z.enum(["skill", "principle", "playbook", "agent", "automation"]),
  slug: z.string(),
  sourcePath: z.string(),
  githubUrl: z.string().url(),
  rawMarkdown: z.string(),
  bodyMarkdown: z.string(),
  headings: z.array(z.object({ level: z.number().int(), text: z.string() })),
  steps: z.array(z.string()).optional(),
  subfiles: z.object({
    total: z.number().int().nonnegative(),
    preview: z.array(z.string()),
    groups: z.array(z.object({ name: z.string(), count: z.number().int() })),
  }),
});
export type EntryDetail = z.infer<typeof EntryDetailSchema>;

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
    descZh: "動手寫扣前先把問題定義對。加深 prompt、借用專家術語、請 Agent 先覆述目標。",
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
  variables: readonly PromptVariable[],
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

export function filterAndSortSkills(
  skills: readonly EnrichedSkill[],
  options: {
    readonly query: string;
    readonly categories: ReadonlySet<SkillCategory>;
    readonly onlyAutoRouted: boolean;
    readonly onlyMultiModel: boolean;
    readonly onlyFeatured: boolean;
    readonly sort: SortOrder;
  },
): EnrichedSkill[] {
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

export interface RouterRecommendation {
  readonly playbooks: readonly { readonly item: EnrichedPlaybook; readonly score: number }[];
  readonly skills: readonly { readonly item: EnrichedSkill; readonly score: number }[];
  readonly principles: readonly EnrichedPrinciple[];
  readonly suggestedCommandSlug: string;
  readonly suggestedPromptBody: string;
}

export function routeScenario(input: {
  readonly query: string;
  readonly skills: readonly EnrichedSkill[];
  readonly playbooks: readonly EnrichedPlaybook[];
  readonly principles: readonly EnrichedPrinciple[];
}): RouterRecommendation {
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
