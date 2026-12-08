import { getCatalog, type PstackCatalog } from "@/data/catalog";
import { loadEntryDetail } from "@/data/details.server";
import { CHEAT_SHEET_ROWS } from "@/data/guide-content";
import { PLAYBOOK_STEPS_ZH } from "@/data/playbook-steps-zh";
import {
  type EnrichedPlaybook,
  type EnrichedSkill,
  formatHarnessPrompt,
  HARNESS_TARGETS,
  type HarnessTarget,
  interpolatePrompt,
  OFFICIAL_SITE_URL,
  PRINCIPLE_GROUPS,
  type PromptSample,
  SKILL_CATEGORIES,
} from "@/domain/pstack";
import { bilingualTitle, contentModifiedDate, markdownTwinUrl, pageUrl } from "@/lib/seo";
import {
  faqEntries,
  FIRST_RUN_STEPS,
  FIRST_TASK_PROMPT,
  INSTALL_TARGETS,
  LINUX_DISAMBIGUATION,
  pstackDefinition,
  SITE_RELATIONSHIP,
  skillDefinition,
} from "@/lib/siteFacts";

type CatalogMeta = PstackCatalog["meta"];

const HARNESS_LABEL: Readonly<Record<HarnessTarget, string>> = {
  cursor: "Cursor",
  "claude-code": "Claude Code",
  universal: "Codex / Antigravity",
};
const SITE_LINK_TARGET = /\]\((\/(?:skills|playbooks|principles)[^)\s]*)\)/g;

function frontMatter(title: string, path: string, meta: CatalogMeta): string {
  return [
    "---",
    `title: ${JSON.stringify(title)}`,
    `canonical: ${pageUrl(path)}`,
    "language: zh-Hant",
    `upstream: pstack v${meta.version} (${meta.shortCommit})`,
    `updated: ${contentModifiedDate(meta)}`,
    "publisher: Tenten (https://tenten.co/)",
    "---",
    "",
  ].join("\n");
}

function codeBlock(text: string): string {
  return ["```text", text, "```"].join("\n");
}

function indentedCodeBlock(text: string): string {
  return codeBlock(text)
    .split("\n")
    .map((line) => `   ${line}`)
    .join("\n");
}

function twinLink(label: string, path: string): string {
  return `[${label}](${markdownTwinUrl(path)})`;
}

function absoluteSiteLinks(markdown: string): string {
  return markdown.replace(SITE_LINK_TARGET, (_match, route: string) => {
    const [path = "", fragment] = route.split("#");
    return fragment ? `](${pageUrl(path)}#${fragment})` : `](${markdownTwinUrl(path)})`;
  });
}

function installSection(): string {
  return [
    "## 安裝 pstack",
    "",
    ...INSTALL_TARGETS.flatMap((target) => [
      `### ${target.name}${target.isUpstreamSupported ? "" : "（本站整理的通用做法，非上游官方安裝方式）"}`,
      "",
      codeBlock(target.command),
      "",
      ...target.steps.map((step, index) => `${index + 1}. ${step.zh}`),
      "",
    ]),
  ].join("\n");
}

function promptSampleSection(
  sample: PromptSample,
  index: number,
  commandSlug: string,
  sourcePath: string,
): string {
  const body = interpolatePrompt(sample.template, {}, sample.variables);
  return [
    `### ${String(index + 1).padStart(2, "0")} · ${sample.titleZh}`,
    "",
    `情境：${sample.scenarioZh}`,
    "",
    ...HARNESS_TARGETS.flatMap((target) => [
      `${HARNESS_LABEL[target]}：`,
      "",
      codeBlock(formatHarnessPrompt({ commandSlug, body, target, sourcePath })),
      "",
    ]),
    `預期產出：${sample.expectedOutputZh}`,
    "",
  ].join("\n");
}

function skillTwin(skill: EnrichedSkill, meta: CatalogMeta): string | null {
  const detail = loadEntryDetail("skill", skill.slug);
  if (!detail) {
    return null;
  }
  const path = `/skills/${skill.slug}`;
  const title = `${skill.slashCommand}：${skill.curated.titleZh}`;
  return [
    frontMatter(title, path, meta),
    `# ${title}`,
    "",
    skillDefinition(skill).zh,
    "",
    `- English: ${skill.curated.taglineEn}`,
    `- Cursor 指令：\`${skill.slashCommand}\``,
    `- Claude Code 指令：\`${skill.claudeCommand}\``,
    `- 上游原始檔：${skill.githubUrl}`,
    `- 完整互動頁面：${pageUrl(path)}`,
    "",
    "## 何時使用",
    "",
    skill.curated.whenToUseZh,
    "",
    "## 執行後會發生什麼",
    "",
    ...skill.curated.whatHappensZh.map((step, index) => `${index + 1}. ${step}`),
    "",
    "## Prompt 範例",
    "",
    ...skill.curated.samples.map((sample, index) =>
      promptSampleSection(sample, index, skill.slug, skill.sourcePath),
    ),
    `還沒安裝？見 ${twinLink("pstack 安裝教學", "/install")}。`,
    "",
    "## 上游 SKILL.md 原文（英文，Agent 實際執行的內容）",
    "",
    absoluteSiteLinks(detail.bodyMarkdown),
    "",
  ].join("\n");
}

function playbookTwin(playbook: EnrichedPlaybook, meta: CatalogMeta): string | null {
  const detail = loadEntryDetail("playbook", playbook.slug);
  if (!detail) {
    return null;
  }
  const path = `/playbooks/${playbook.slug}`;
  const title = `${bilingualTitle(playbook.curated.titleZh, playbook.title)} Playbook`;
  const steps = PLAYBOOK_STEPS_ZH[playbook.slug] ?? [];
  return [
    frontMatter(title, path, meta),
    `# ${title}`,
    "",
    `「${playbook.curated.titleZh}」是 pstack /poteto-mode 內建的 Playbook。${playbook.curated.summaryZh}`,
    "",
    `- English: ${playbook.summaryEn}`,
    `- 上游原始檔：${playbook.githubUrl}`,
    `- 完整互動頁面：${pageUrl(path)}`,
    "",
    ...(steps.length > 0
      ? [
          playbook.stepCount > 0 ? "## 步驟導讀（繁體中文）" : "## 重點導讀（繁體中文）",
          "",
          ...steps.map((step, index) => `${index + 1}. **${step.title}**：${step.detail}`),
          "",
        ]
      : []),
    "## 觸發這套 Playbook 的 Prompt",
    "",
    promptSampleSection(playbook.curated.sample, 0, "poteto-mode", playbook.sourcePath),
    "## 上游 Playbook 原文（英文，Agent 實際執行的內容）",
    "",
    absoluteSiteLinks(detail.bodyMarkdown),
    "",
  ].join("\n");
}

function homeTwin(catalog: PstackCatalog): string {
  const { meta, skills, playbooks } = catalog;
  const title = "pstack 中文指南：Lauren Tan 的 Coding Agent 技能套件";
  return [
    frontMatter(title, "", meta),
    `# ${title}`,
    "",
    pstackDefinition(meta).zh,
    "",
    SITE_RELATIONSHIP.zh,
    "",
    LINUX_DISAMBIGUATION.zh,
    "",
    installSection(),
    `完整步驟見 ${twinLink("pstack 安裝教學", "/install")}。`,
    "",
    ...SKILL_CATEGORIES.flatMap((category) => {
      const inCategory = skills.filter((skill) => skill.curated.category === category.id);
      return inCategory.length === 0
        ? []
        : [
            `## ${category.labelZh}`,
            "",
            ...inCategory.map(
              (skill) =>
                `- ${twinLink(`${skill.slashCommand} ${skill.curated.titleZh}`, `/skills/${skill.slug}`)}：${skill.curated.taglineZh}`,
            ),
            "",
          ];
    }),
    `## Playbooks（${playbooks.length}）`,
    "",
    ...playbooks.map(
      (playbook) =>
        `- ${twinLink(bilingualTitle(playbook.curated.titleZh, playbook.title), `/playbooks/${playbook.slug}`)}：${playbook.curated.summaryZh}`,
    ),
    "",
    "## 其他頁面",
    "",
    `- ${twinLink("實戰上手指南與情境速查表", "/guide")}`,
    `- ${twinLink("24 條工程原則", "/principles")}`,
    `- ${twinLink("安裝教學", "/install")}`,
    "",
    "## 常見問題",
    "",
    ...faqEntries(meta).flatMap((entry) => [`### ${entry.question.zh}`, "", entry.answer.zh, ""]),
  ].join("\n");
}

function installTwin(meta: CatalogMeta): string {
  const title = "pstack 安裝教學：Cursor、Claude Code、Codex 與 Antigravity";
  return [
    frontMatter(title, "/install", meta),
    `# ${title}`,
    "",
    pstackDefinition(meta).zh,
    "",
    "| 工具 | 安裝指令 | 指令寫法 | 模型設定 | 更新方式 |",
    "|---|---|---|---|---|",
    ...INSTALL_TARGETS.map(
      (target) =>
        `| ${target.name} | \`${target.command.replace(/\n/g, "` 然後 `")}\` | ${target.commandSyntax.zh} | ${target.modelSetup.zh} | ${target.update.zh} |`,
    ),
    "",
    installSection(),
    "## 裝好之後的兩個步驟",
    "",
    "1. 執行 /setup-pstack（Claude Code 是 /pstack:setup-pstack），選擇推理預算與要使用的模型。",
    "2. 需要嚴謹處理的任務，一律從 /poteto-mode 開始：寫下目標和怎麼驗證，它會挑一套 Playbook 並依步驟呼叫其他技能。",
    "",
    "第一個任務的範例 Prompt（取自上游 README）：",
    "",
    codeBlock(FIRST_TASK_PROMPT),
    "",
    `下一步：${twinLink("/setup-pstack 設定說明", "/skills/setup-pstack")}、${twinLink("/poteto-mode 用法與範例", "/skills/poteto-mode")}、${twinLink("情境速查表", "/guide")}。`,
    "",
    "## 常見問題",
    "",
    ...faqEntries(meta).flatMap((entry) => [`### ${entry.question.zh}`, "", entry.answer.zh, ""]),
  ].join("\n");
}

function guideTwin(catalog: PstackCatalog): string {
  const { meta, skills } = catalog;
  const title = "pstack 教學：第一次使用 5 步、情境速查表與 Token 成本";
  const skillBySlug = new Map(skills.map((skill) => [skill.slug, skill]));
  const lightestFirst = [...skills].sort((a, b) => a.estTokens - b.estTokens);
  return [
    frontMatter(title, "/guide", meta),
    `# ${title}`,
    "",
    `## 第一次使用 pstack 的 ${FIRST_RUN_STEPS.length} 個步驟`,
    "",
    ...FIRST_RUN_STEPS.flatMap((step, index) => [
      `${index + 1}. **${step.title.zh}**：${step.detail.zh}`,
      ...(step.command ? ["", indentedCodeBlock(step.command), ""] : []),
    ]),
    "",
    `各工具的完整安裝方式見 ${twinLink("pstack 安裝教學", "/install")}。`,
    "",
    `## ${CHEAT_SHEET_ROWS.length} 種情境該用哪個指令`,
    "",
    ...CHEAT_SHEET_ROWS.flatMap((row) => {
      const skill = skillBySlug.get(row.primarySlug);
      return [
        `### ${row.intentZh}`,
        "",
        `- 使用：${skill ? twinLink(`${skill.slashCommand} ${skill.curated.titleZh}`, `/skills/${skill.slug}`) : `/${row.primarySlug}`}`,
        `- 會得到：${row.outputZh}`,
        "",
        ...HARNESS_TARGETS.flatMap((target) => [
          `${HARNESS_LABEL[target]}：`,
          "",
          codeBlock(
            formatHarnessPrompt({
              commandSlug: row.primarySlug,
              body: row.promptBody,
              target,
              sourcePath: skill?.sourcePath,
            }),
          ),
          "",
        ]),
      ];
    }),
    `## ${skills.length} 個工作流技能的實測大小`,
    "",
    "Token 數以 SKILL.md 字元數除以 4 估算，資料取自上游原始檔。",
    "",
    "| 指令 | 中文名稱 | 字元數 | 估計 Token |",
    "|---|---|---:|---:|",
    ...lightestFirst.map(
      (skill) =>
        `| ${skill.slashCommand} | ${skill.curated.titleZh} | ${skill.charCount} | ${skill.estTokens} |`,
    ),
    "",
  ].join("\n");
}

function playbooksTwin(catalog: PstackCatalog): string {
  const { meta, playbooks } = catalog;
  const title = `pstack 的 ${playbooks.length} 套 Playbooks`;
  return [
    frontMatter(title, "/playbooks", meta),
    `# ${title}`,
    "",
    `/poteto-mode 會依任務挑選下列 ${playbooks.length} 套 Playbook 之一，並把它的步驟寫進待辦清單。`,
    "",
    ...playbooks.map(
      (playbook) =>
        `- ${twinLink(bilingualTitle(playbook.curated.titleZh, playbook.title), `/playbooks/${playbook.slug}`)}（${playbook.stepCount} 個步驟）：${playbook.curated.summaryZh}`,
    ),
    "",
  ].join("\n");
}

function principlesTwin(catalog: PstackCatalog): string {
  const { meta, principles } = catalog;
  const title = `pstack 的 ${principles.length} 條工程原則`;
  return [
    frontMatter(title, "/principles", meta),
    `# ${title}`,
    "",
    "每條原則都是可以單獨呼叫的 skill，其他技能與 Playbook 會在需要時引用它們。",
    "",
    ...PRINCIPLE_GROUPS.flatMap((group) => {
      const inGroup = principles.filter((principle) => principle.group === group.id);
      return inGroup.length === 0
        ? []
        : [
            `## ${group.labelZh}`,
            "",
            ...inGroup.flatMap((principle) => [
              `### ${principle.curated.titleZh}（${principle.title}）`,
              "",
              `- 原則：${principle.curated.ruleZh}`,
              `- 何時套用：${principle.curated.whenToApplyZh}`,
              `- 避免：${principle.curated.insteadOfZh}`,
              `- 改成：${principle.curated.doThisZh}`,
              `- 指令：\`${principle.slashCommand}\`（Claude Code：\`${principle.claudeCommand}\`）`,
              `- 上游原始檔：${principle.githubUrl}`,
              "",
            ]),
          ];
    }),
  ].join("\n");
}

export function markdownTwinPaths(): readonly string[] {
  const { skills, playbooks } = getCatalog();
  return [
    "",
    "/install",
    "/guide",
    "/playbooks",
    "/principles",
    ...skills.map((skill) => `/skills/${skill.slug}`),
    ...playbooks.map((playbook) => `/playbooks/${playbook.slug}`),
  ];
}

export function renderMarkdownTwin(path: string): string | null {
  const catalog = getCatalog();
  switch (path) {
    case "":
      return homeTwin(catalog);
    case "/install":
      return installTwin(catalog.meta);
    case "/guide":
      return guideTwin(catalog);
    case "/playbooks":
      return playbooksTwin(catalog);
    case "/principles":
      return principlesTwin(catalog);
    default: {
      const [, section, slug] = path.split("/");
      if (section === "skills") {
        const skill = catalog.skills.find((candidate) => candidate.slug === slug);
        return skill ? skillTwin(skill, catalog.meta) : null;
      }
      if (section === "playbooks") {
        const playbook = catalog.playbooks.find((candidate) => candidate.slug === slug);
        return playbook ? playbookTwin(playbook, catalog.meta) : null;
      }
      return null;
    }
  }
}

export function markdownTwinFile(path: string): string {
  return `${path === "" ? "/index" : path}.md`.slice(1);
}

export function markdownTwinIndex(): readonly { readonly path: string; readonly url: string }[] {
  return markdownTwinPaths().map((path) => ({ path, url: `${OFFICIAL_SITE_URL}/${markdownTwinFile(path)}` }));
}
