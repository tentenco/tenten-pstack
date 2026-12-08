"use client";

import { useState } from "react";
import {
  ArrowLeftIcon,
  ArrowTopRightOnSquareIcon,
  BookmarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolidIcon } from "@heroicons/react/24/solid";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { Markdown } from "@astryxdesign/core/Markdown";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import { PageByline } from "@/components/PageByline";
import { PromptWorkbench } from "@/components/PromptWorkbench";
import { ShareCardBox } from "@/components/ShareCardBox";
import {
  type EnrichedSkill,
  type EntryDetail,
  formatHarnessPrompt,
  formatInstallCommand,
  HARNESS_TARGETS,
  type HarnessTarget,
  interpolatePrompt,
  type RawCatalog,
  SKILL_CATEGORIES,
} from "@/domain/pstack";
import { skillDefinition } from "@/lib/siteFacts";

interface LinkedEntry {
  readonly slug: string;
  readonly titleZh: string;
}

export interface SkillFieldNote {
  readonly whatWeDidZh: string;
  readonly whatWeDidEn: string;
  readonly frictionZh: string;
  readonly frictionEn: string;
  readonly evidencePath: string;
}

const HARNESS_LABEL: Readonly<Record<HarnessTarget, string>> = {
  cursor: "Cursor",
  "claude-code": "Claude Code",
  universal: "Codex / Antigravity",
};

interface SkillDetailViewProps {
  readonly skill: EnrichedSkill;
  readonly detail: EntryDetail;
  readonly relatedSkills: readonly LinkedEntry[];
  readonly relatedPrinciples: readonly {
    readonly slug: string;
    readonly shortName: string;
    readonly titleZh: string;
  }[];
  readonly relatedPlaybooks: readonly LinkedEntry[];
  readonly referencingPlaybooks: readonly LinkedEntry[];
  readonly prevSkill: LinkedEntry | null;
  readonly nextSkill: LinkedEntry | null;
  readonly fieldNote: SkillFieldNote | null;
  readonly meta: RawCatalog["meta"];
  readonly publishedDate: string;
  readonly modifiedDate: string;
}

export function SkillDetailView({
  skill,
  detail,
  relatedSkills,
  relatedPrinciples,
  relatedPlaybooks,
  referencingPlaybooks,
  prevSkill,
  nextSkill,
  fieldNote,
  meta,
  publishedDate,
  modifiedDate,
}: SkillDetailViewProps) {
  const { locale, harness, isSaved, toggleStackItem } = useAppState();
  const [sourceTab, setSourceTab] = useState("rendered");
  const [showAllSubfiles, setShowAllSubfiles] = useState(false);

  const saved = isSaved(skill.slug);
  const category = SKILL_CATEGORIES.find((c) => c.id === skill.curated.category);
  const displayCommand =
    harness === "claude-code" ? skill.claudeCommand : skill.slashCommand;
  const installCmd = formatInstallCommand(harness);
  const definition = skillDefinition(skill);
  const playbookLabel = (entry: LinkedEntry) =>
    locale === "zh" ? `${entry.titleZh} Playbook` : `${entry.slug} playbook`;

  return (
    <Stack as="section" paddingBlock={8}>
      <VStack gap={8} className="pstack-container">
        <HStack justify="between" align="center" wrap="wrap" gap={2}>
          <Breadcrumbs variant="supporting" label="Breadcrumb">
            <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
            <BreadcrumbItem href="/">pstack</BreadcrumbItem>
            <BreadcrumbItem>{skill.slashCommand}</BreadcrumbItem>
          </Breadcrumbs>
          <Button
            label={locale === "zh" ? "返回技能目錄" : "Back to catalog"}
            variant="ghost"
            size="sm"
            href="/"
            icon={<Icon icon={ArrowLeftIcon} size="xsm" />}
          />
        </HStack>

        <Stack className="pstack-detail-grid">
          <VStack gap={6}>
            <VStack gap={3}>
              <HStack gap={2} align="center" wrap="wrap">
                <StatusDot
                  variant={skill.curated.autoRoutedByPotetoMode ? "success" : "neutral"}
                  label="Invocation mode"
                />
                <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                  {category
                    ? `${category.eyebrowEn} · ${locale === "zh" ? category.labelZh : category.labelEn}`
                    : skill.curated.category}
                </Text>
                {skill.curated.multiModel ? (
                  <Token size="sm" label={locale === "zh" ? "多模型協作" : "Multi-model"} />
                ) : null}
                {skill.curated.cursorOnly ? (
                  <Token size="sm" color="red" label="Cursor-focused" />
                ) : null}
              </HStack>

              <Heading level={1} type="display-2">
                <span className="pstack-heading-command">{displayCommand}</span>{" "}
                {locale === "zh" ? skill.curated.titleZh : null}
              </Heading>

              <Text size="lg" color="secondary" as="p">
                {definition[locale]}
              </Text>

              <PageByline
                publishedDate={publishedDate}
                modifiedDate={modifiedDate}
                meta={meta}
              />

              <HStack gap={2} wrap="wrap" paddingBlockStart={1}>
                <Button
                  label={
                    saved
                      ? locale === "zh"
                        ? "已收藏於我的 Stack"
                        : "Saved in My Stack"
                      : locale === "zh"
                        ? "加入我的 Stack"
                        : "Save to My Stack"
                  }
                  variant={saved ? "primary" : "secondary"}
                  size="sm"
                  icon={<Icon icon={saved ? BookmarkSolidIcon : BookmarkIcon} size="sm" />}
                  onClick={() => toggleStackItem(skill.slug)}
                />
                <CopyButton
                  text={detail.rawMarkdown}
                  labelZh="複製完整 SKILL.md"
                  labelEn="Copy raw SKILL.md"
                  variant="secondary"
                  size="sm"
                />
                <Button
                  label={locale === "zh" ? "在 GitHub 開啟" : "View on GitHub"}
                  variant="ghost"
                  size="sm"
                  href={skill.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  endContent={<Icon icon={ArrowTopRightOnSquareIcon} size="xsm" />}
                />
              </HStack>
            </VStack>

            <PromptWorkbench
              commandSlug={skill.slug}
              sourcePath={skill.sourcePath}
              samples={skill.curated.samples}
              headingZh={`${skill.slashCommand} Prompt 範例`}
              headingEn={`${skill.slashCommand} prompt examples`}
            />

            <details className="pstack-details">
              <summary>
                {locale === "zh"
                  ? `一次看完 ${skill.curated.samples.length} 個範例的 Cursor、Claude Code、Codex 寫法`
                  : `All ${skill.curated.samples.length} examples in Cursor, Claude Code and Codex syntax`}
              </summary>
              <VStack gap={5} paddingBlockStart={4}>
                {skill.curated.samples.map((sample) => {
                  const body = interpolatePrompt(sample.template, {}, sample.variables);
                  return (
                    <VStack key={sample.id} gap={2}>
                      <Heading level={3}>
                        {locale === "zh" ? sample.titleZh : sample.titleEn}
                      </Heading>
                      <Text size="sm" color="secondary" as="p">
                        {locale === "zh" ? sample.scenarioZh : sample.scenarioEn}
                      </Text>
                      {HARNESS_TARGETS.map((target) => (
                        <VStack key={target} gap={1}>
                          <Text size="xsm" weight="semibold" color="primary">
                            {HARNESS_LABEL[target]}
                          </Text>
                          <pre className="pstack-prompt-preview">
                            {formatHarnessPrompt({
                              commandSlug: skill.slug,
                              body,
                              target,
                              sourcePath: skill.sourcePath,
                            })}
                          </pre>
                        </VStack>
                      ))}
                      <Text size="sm" color="secondary" as="p">
                        {locale === "zh"
                          ? `預期產出：${sample.expectedOutputZh}`
                          : `Expected output: ${sample.expectedOutputEn}`}
                      </Text>
                    </VStack>
                  );
                })}
              </VStack>
            </details>

            <Stack className="pstack-cards-2">
              <VStack gap={3} padding={5} className="pstack-card-editorial">
                <Heading level={2}>
                  {locale === "zh"
                    ? `何時使用 ${skill.slashCommand}`
                    : `When to use ${skill.slashCommand}`}
                </Heading>
                <Text size="base" color="primary" as="p">
                  {locale === "zh" ? skill.curated.whenToUseZh : skill.useWhenEn}
                </Text>
                {locale === "zh" ? (
                  <Text size="xsm" color="secondary" as="p">
                    {skill.useWhenEn}
                  </Text>
                ) : null}
              </VStack>

              <VStack gap={3} padding={5} className="pstack-card-editorial">
                <Heading level={2}>
                  {locale === "zh"
                    ? `${skill.slashCommand} 執行後會發生什麼`
                    : `What ${skill.slashCommand} does`}
                </Heading>
                <List density="compact" listStyle="decimal">
                  {(locale === "zh"
                    ? skill.curated.whatHappensZh
                    : skill.curated.whatHappensEn
                  ).map((step, idx) => (
                    <ListItem key={idx} itemKey={idx} label={<Text size="base">{step}</Text>} />
                  ))}
                </List>
              </VStack>
            </Stack>

            {fieldNote ? (
              <VStack gap={3} padding={5} className="pstack-surface-box">
                <Heading level={2}>
                  {locale === "zh"
                    ? `Tenten 實測筆記：${skill.slashCommand}`
                    : `Tenten field notes: ${skill.slashCommand}`}
                </Heading>
                <Text size="base" color="primary" as="p">
                  {locale === "zh"
                    ? `我們用 pstack 建置這個網站時實際跑過 ${skill.slashCommand}。${fieldNote.whatWeDidZh}`
                    : `We ran ${skill.slashCommand} while building this site with pstack. ${fieldNote.whatWeDidEn}`}
                </Text>
                <Text size="base" color="secondary" as="p">
                  {locale === "zh"
                    ? `遇到的摩擦：${fieldNote.frictionZh}`
                    : `Friction: ${fieldNote.frictionEn}`}
                </Text>
                <HStack gap={3} align="center" wrap="wrap">
                  <Text size="xsm" color="secondary" className="pstack-mono">
                    {fieldNote.evidencePath}
                  </Text>
                  <Link href="/experiment" size="sm" color="accent" weight="medium">
                    {locale === "zh" ? "看完整實驗紀錄 →" : "Read the full experiment log →"}
                  </Link>
                </HStack>
              </VStack>
            ) : null}

            {skill.readmeExample ? (
              <VStack gap={2} padding={4} className="pstack-muted-box">
                <HStack justify="between" align="center" wrap="wrap" gap={2}>
                  <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                    {locale === "zh" ? "上游 README 官方範例" : "OFFICIAL README EXAMPLE"}
                  </Text>
                  <CopyButton
                    text={skill.readmeExample}
                    labelZh="複製官方範例"
                    labelEn="Copy official"
                    variant="ghost"
                    size="sm"
                  />
                </HStack>
                <pre className="pstack-prompt-preview">{skill.readmeExample}</pre>
              </VStack>
            ) : null}

            {(relatedSkills.length > 0 ||
              relatedPrinciples.length > 0 ||
              relatedPlaybooks.length > 0 ||
              skill.referencedBy.skills.length > 0 ||
              skill.referencedBy.playbooks.length > 0) ? (
              <VStack gap={4} padding={5} className="pstack-surface-box">
                <VStack gap={0.5}>
                  <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                    SKILL GRAPH
                  </Text>
                  <Heading level={2}>
                    {locale === "zh" ? "上下游依賴與引用關聯" : "Cross-references & dependencies"}
                  </Heading>
                </VStack>

                <Stack className="pstack-cards-2">
                  <VStack gap={2}>
                    <Text size="xsm" weight="semibold" color="primary">
                      {locale === "zh" ? "本技能呼叫／提及" : "References"}
                    </Text>
                    {relatedSkills.length === 0 &&
                    relatedPrinciples.length === 0 &&
                    relatedPlaybooks.length === 0 ? (
                      <Text size="xsm" color="secondary">
                        {locale === "zh" ? "無直接外部技能依賴（可獨立執行）。" : "Standalone (no direct skill refs)."}
                      </Text>
                    ) : (
                      <HStack gap={1.5} wrap="wrap">
                        {relatedSkills.map((s) => (
                          <Token
                            key={s.slug}
                            size="sm"
                            href={`/skills/${s.slug}`}
                            label={`/${s.slug}`}
                          />
                        ))}
                        {relatedPlaybooks.map((p) => (
                          <Token
                            key={p.slug}
                            size="sm"
                            color="blue"
                            href={`/playbooks/${p.slug}`}
                            label={playbookLabel(p)}
                          />
                        ))}
                        {relatedPrinciples.map((p) => (
                          <Token
                            key={p.slug}
                            size="sm"
                            color="gray"
                            href={`/principles#${p.slug}`}
                            label={p.shortName}
                          />
                        ))}
                      </HStack>
                    )}
                  </VStack>

                  <VStack gap={2}>
                    <Text size="xsm" weight="semibold" color="primary">
                      {locale === "zh" ? "被哪些流程引用" : "Referenced by"}
                    </Text>
                    {skill.referencedBy.skills.length === 0 &&
                    referencingPlaybooks.length === 0 ? (
                      <Text size="xsm" color="secondary">
                        {locale === "zh" ? "由使用者直接以 / 指令觸發。" : "Invoked directly by the operator."}
                      </Text>
                    ) : (
                      <HStack gap={1.5} wrap="wrap">
                        {skill.referencedBy.skills.map((slug) => (
                          <Token
                            key={slug}
                            size="sm"
                            href={`/skills/${slug}`}
                            label={`/${slug}`}
                          />
                        ))}
                        {referencingPlaybooks.map((p) => (
                          <Token
                            key={p.slug}
                            size="sm"
                            color="blue"
                            href={`/playbooks/${p.slug}`}
                            label={playbookLabel(p)}
                          />
                        ))}
                      </HStack>
                    )}
                  </VStack>
                </Stack>
              </VStack>
            ) : null}

            <VStack gap={4} padding={5} className="pstack-surface-box">
              <HStack justify="between" align="center" wrap="wrap" gap={3}>
                <HStack gap={2} align="center">
                  <Icon icon={DocumentTextIcon} size="md" color="secondary" />
                  <VStack gap={0}>
                    <Heading level={2}>
                      {locale === "zh" ? "原始 SKILL.md 內容" : "Verbatim SKILL.md source"}
                    </Heading>
                    <Text size="2xs" color="secondary" className="pstack-mono">
                      {skill.sourcePath} · {skill.lineCount} lines · {skill.wordCount} words
                    </Text>
                  </VStack>
                </HStack>
                <TabList value={sourceTab} onChange={setSourceTab} size="sm">
                  <Tab
                    value="rendered"
                    label={locale === "zh" ? "排版閱讀" : "Rendered"}
                  />
                  <Tab value="raw" label={locale === "zh" ? "Raw Markdown" : "Raw"} />
                </TabList>
              </HStack>

              {sourceTab === "rendered" ? (
                <Markdown
                  contentWidth="100%"
                  headingLevelStart={3}
                  density="compact"
                  autolink="gfm"
                >
                  {detail.bodyMarkdown}
                </Markdown>
              ) : (
                <CodeBlock
                  code={detail.rawMarkdown}
                  language="markdown"
                  title={skill.sourcePath}
                  hasLineNumbers
                  hasCopyButton
                  isWrapped
                  width="100%"
                  maxHeight={560}
                />
              )}

              {detail.subfiles.total > 0 ? (
                <VStack gap={2} paddingBlockStart={2}>
                  <Divider />
                  <HStack justify="between" align="center">
                    <Text size="xsm" weight="semibold" color="primary">
                      {locale === "zh"
                        ? `附帶參考檔案（共 ${detail.subfiles.total} 個）`
                        : `Bundled extra files (${detail.subfiles.total})`}
                    </Text>
                    <Button
                      label={
                        showAllSubfiles
                          ? locale === "zh"
                            ? "收合清單"
                            : "Hide list"
                          : locale === "zh"
                            ? "展開清單"
                            : "Show list"
                      }
                      variant="ghost"
                      size="sm"
                      endContent={
                        <Icon
                          icon={showAllSubfiles ? ChevronUpIcon : ChevronDownIcon}
                          size="xsm"
                        />
                      }
                      onClick={() => setShowAllSubfiles((p) => !p)}
                    />
                  </HStack>
                  <HStack gap={1.5} wrap="wrap">
                    {detail.subfiles.groups.map((g) => (
                      <Token key={g.name} size="sm" label={`${g.name} (${g.count})`} />
                    ))}
                  </HStack>
                  {showAllSubfiles ? (
                    <pre className="pstack-prompt-preview">
                      {detail.subfiles.preview.join("\n")}
                      {detail.subfiles.total > detail.subfiles.preview.length
                        ? `\n... +${detail.subfiles.total - detail.subfiles.preview.length} more files on GitHub`
                        : ""}
                    </pre>
                  ) : null}
                </VStack>
              ) : null}
            </VStack>

            <HStack justify="between" align="center" wrap="wrap" gap={3}>
              {prevSkill ? (
                <Button
                  label={`← /${prevSkill.slug}`}
                  variant="secondary"
                  size="sm"
                  href={`/skills/${prevSkill.slug}`}
                />
              ) : (
                <Text size="xsm" color="secondary">
                  {locale === "zh" ? "已是第一個技能" : "First skill"}
                </Text>
              )}
              {nextSkill ? (
                <Button
                  label={`/${nextSkill.slug} →`}
                  variant="secondary"
                  size="sm"
                  href={`/skills/${nextSkill.slug}`}
                />
              ) : (
                <Text size="xsm" color="secondary">
                  {locale === "zh" ? "已是最後一個技能" : "Last skill"}
                </Text>
              )}
            </HStack>
          </VStack>

          <VStack as="aside" gap={4} className="pstack-sidebar">
            <VStack gap={3} padding={4} className="pstack-card-editorial">
              <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                {locale === "zh" ? "指令與中繼資料" : "SKILL METADATA"}
              </Text>
              <VStack gap={2}>
                <HStack justify="between">
                  <Text size="xsm" color="secondary">
                    Cursor
                  </Text>
                  <Text size="xsm" weight="semibold" className="pstack-mono">
                    {skill.slashCommand}
                  </Text>
                </HStack>
                <Divider />
                <HStack justify="between">
                  <Text size="xsm" color="secondary">
                    Claude Code
                  </Text>
                  <Text size="xsm" weight="semibold" className="pstack-mono">
                    {skill.claudeCommand}
                  </Text>
                </HStack>
                <Divider />
                <HStack justify="between">
                  <Text size="xsm" color="secondary">
                    {locale === "zh" ? "觸發方式" : "Invocation"}
                  </Text>
                  <Text size="xsm">
                    {skill.disableModelInvocation
                      ? locale === "zh"
                        ? "顯式呼叫"
                        : "Explicit slash"
                      : locale === "zh"
                        ? "模型可自動觸發"
                        : "Model-invocable"}
                  </Text>
                </HStack>
                <Divider />
                <HStack justify="between">
                  <Text size="xsm" color="secondary">
                    {locale === "zh" ? "檔案大小" : "Size"}
                  </Text>
                  <Text size="xsm" className="pstack-mono">
                    {skill.lineCount}L · {skill.charCount.toLocaleString()}c
                  </Text>
                </HStack>
                <Divider />
                <HStack justify="between">
                  <Text size="xsm" color="secondary">
                    {locale === "zh" ? "預估 Context" : "Est. context"}
                  </Text>
                  <Text size="xsm" weight="medium" className="pstack-mono">
                    ~{skill.estTokens.toLocaleString()} tok
                  </Text>
                </HStack>
                <Divider />
                <HStack justify="between">
                  <Text size="xsm" color="secondary">
                    {locale === "zh" ? "附帶檔案" : "Extra files"}
                  </Text>
                  <Text size="xsm" className="pstack-mono">
                    {skill.extraFileCount}
                  </Text>
                </HStack>
                {skill.paths.length > 0 ? (
                  <>
                    <Divider />
                    <HStack justify="between" gap={2}>
                      <Text size="xsm" color="secondary">
                        Paths
                      </Text>
                      <Text size="2xs" className="pstack-mono">
                        {skill.paths.join(", ")}
                      </Text>
                    </HStack>
                  </>
                ) : null}
              </VStack>
              <HStack gap={1.5} wrap="wrap" paddingBlockStart={1}>
                {skill.curated.tags.map((tag) => (
                  <Token key={tag} size="sm" label={tag} />
                ))}
              </HStack>
            </VStack>

            <VStack gap={3} padding={4} className="pstack-muted-box">
              <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                {locale === "zh" ? "快速安裝" : "INSTALL"}
              </Text>
              <pre className="pstack-prompt-preview">{installCmd}</pre>
              <CopyButton
                text={installCmd}
                labelZh="複製安裝指令"
                labelEn="Copy install"
                variant="secondary"
                size="sm"
              />
              <Link href="/install" size="xsm" color="accent" weight="medium">
                {locale === "zh" ? "pstack 完整安裝教學 →" : "Full pstack install guide →"}
              </Link>
            </VStack>

            <ShareCardBox
              path={`/skills/${skill.slug}`}
              title={locale === "zh" ? skill.curated.titleZh : skill.name}
              command={displayCommand}
              summary={locale === "zh" ? skill.curated.taglineZh : skill.curated.taglineEn}
            />

            <VStack gap={1.5} padding={4} className="pstack-card-editorial">
              <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                {locale === "zh" ? "不確定該用哪個？" : "NOT SURE?"}
              </Text>
              <Text size="xsm" color="secondary">
                {locale === "zh"
                  ? "用情境路由器輸入你的問題，會同時推薦適合的 Playbook 與技能組合。"
                  : "Describe your situation in the router to get the right playbook and skill combo."}
              </Text>
              <Link href="/router" size="xsm" color="accent" weight="medium">
                {locale === "zh" ? "用情境路由器找適合的技能 →" : "Find the right skill in the router →"}
              </Link>
            </VStack>
          </VStack>
        </Stack>
      </VStack>
    </Stack>
  );
}
