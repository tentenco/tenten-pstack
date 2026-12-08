"use client";

import { useMemo, useState } from "react";
import {
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  BookmarkIcon,
  CpuChipIcon,
} from "@heroicons/react/24/outline";
import { Banner } from "@astryxdesign/core/Banner";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Table } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import { PageByline } from "@/components/PageByline";
import {
  type ActionImpact,
  CHEAT_SHEET_ROWS,
  WALKTHROUGH_JOURNEYS,
  WHEN_NOT_TO_USE_POTETO_MODE,
} from "@/data/guide-content";
import {
  formatHarnessPrompt,
  isHarnessTarget,
  type RawCatalog,
  type RawGuide,
  type SkillSizeSummary,
} from "@/domain/pstack";
import { FIRST_RUN_STEPS, UPSTREAM_SETUP_GUIDE_URL } from "@/lib/siteFacts";

interface GuideViewProps {
  readonly meta: RawCatalog["meta"];
  readonly skills: readonly SkillSizeSummary[];
  readonly guides: readonly RawGuide[];
  readonly publishedDate: string;
  readonly modifiedDate: string;
}

export function GuideView({
  meta,
  skills,
  guides,
  publishedDate,
  modifiedDate,
}: GuideViewProps) {
  const { locale, harness, setHarness, replaceStack, setIsStackDrawerOpen, showToast } =
    useAppState();
  const [impactFilter, setImpactFilter] = useState<"all" | ActionImpact>("all");
  const [activeJourneyId, setActiveJourneyId] = useState(
    WALKTHROUGH_JOURNEYS[0]?.id ?? "duplicate-refund",
  );
  const [costSort, setCostSort] = useState<"light" | "heavy">("light");

  const skillBySlug = useMemo(
    () => new Map(skills.map((s) => [s.slug, s])),
    [skills],
  );

  const filteredCheatRows = useMemo(
    () =>
      CHEAT_SHEET_ROWS.filter(
        (row) => impactFilter === "all" || row.impact === impactFilter,
      ),
    [impactFilter],
  );

  const activeJourney =
    WALKTHROUGH_JOURNEYS.find((j) => j.id === activeJourneyId) ??
    WALKTHROUGH_JOURNEYS[0];

  const sortedByCost = useMemo(() => {
    const copy = [...skills];
    copy.sort((a, b) =>
      costSort === "light" ? a.charCount - b.charCount : b.charCount - a.charCount,
    );
    return copy;
  }, [costSort, skills]);

  const cb = meta.contextBenchmarks;
  const maxRunChars = Math.max(cb.typicalClaudeRunChars, 25000);
  const manualSkillCount = skills.filter((s) => s.disableModelInvocation).length;
  const autoSkillCount = skills.length - manualSkillCount;

  const impactMeta = (impact: ActionImpact) => {
    switch (impact) {
      case "readonly":
        return {
          label: locale === "zh" ? "唯讀分析" : "Read-only",
          variant: "success" as const,
        };
      case "edit":
        return {
          label: locale === "zh" ? "會修改檔案" : "Edits files",
          variant: "warning" as const,
        };
      case "multi-agent":
        return {
          label: locale === "zh" ? "多代理並行" : "Multi-agent",
          variant: "accent" as const,
        };
      default: {
        const _exhaustive: never = impact;
        return _exhaustive;
      }
    }
  };

  const formatTok = (chars: number) => `~${Math.ceil(chars / 4).toLocaleString()} tok`;

  return (
    <Stack as="section" paddingBlock={10}>
      <VStack gap={10} className="pstack-container">
        <VStack gap={4}>
          <Breadcrumbs variant="supporting" label="Breadcrumb">
            <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
            <BreadcrumbItem href="/">pstack</BreadcrumbItem>
            <BreadcrumbItem>{locale === "zh" ? "實戰指南" : "Field Guide"}</BreadcrumbItem>
          </Breadcrumbs>

          <HStack justify="between" align="end" wrap="wrap" gap={4}>
            <VStack gap={3} maxWidth={760}>
              <HStack gap={2} align="center">
                <StatusDot variant="error" label="Guide" />
                <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                  START HERE · CHEAT SHEET · WALKTHROUGHS · CONTEXT BUDGET
                </Text>
              </HStack>
              <Heading level={1} type="display-1">
                {locale === "zh" ? "pstack 教學與實戰指南" : "pstack tutorial and field guide"}
              </Heading>
              <Text size="base" color="secondary" as="p">
                {locale === "zh"
                  ? "這份 pstack 教學從第一次使用的 5 個步驟開始，接著說明三種呼叫方式為什麼不會占滿 Context、每種情境該用哪個指令、3 組多技能串聯演練，以及從上游原始檔量到的 Token 成本。"
                  : "This pstack tutorial starts with the 5 first-run steps, then covers the 3 invocation modes and their context footprint, which command fits each situation, 3 multi-skill walkthroughs, and token sizes measured from the upstream files."}
              </Text>
              <PageByline
                publishedDate={publishedDate}
                modifiedDate={modifiedDate}
                meta={meta}
              />
            </VStack>

            <VStack gap={1.5}>
              <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                {locale === "zh" ? "全頁指令語法" : "COMMAND SYNTAX"}
              </Text>
              <SegmentedControl
                label={locale === "zh" ? "選擇工具語法" : "Select harness syntax"}
                value={harness}
                onChange={(val) => {
                  if (isHarnessTarget(val)) {
                    setHarness(val);
                  }
                }}
                size="sm"
              >
                <SegmentedControlItem value="cursor" label="Cursor" />
                <SegmentedControlItem value="claude-code" label="Claude Code" />
                <SegmentedControlItem
                  value="universal"
                  label={locale === "zh" ? "Codex / Antigravity" : "Universal"}
                />
              </SegmentedControl>
            </VStack>
          </HStack>

          <HStack gap={2} wrap="wrap">
            <Button
              label={locale === "zh" ? "00 第一次使用" : "00 First run"}
              variant="secondary"
              size="sm"
              href="#first-run"
            />
            <Button
              label={locale === "zh" ? "01 開始之前" : "01 Before you start"}
              variant="secondary"
              size="sm"
              href="#start"
            />
            <Button
              label={locale === "zh" ? "02 按目的速查表" : "02 Cheat sheet"}
              variant="secondary"
              size="sm"
              href="#pick"
            />
            <Button
              label={locale === "zh" ? "03 完整串聯演練" : "03 Walkthroughs"}
              variant="secondary"
              size="sm"
              href="#walkthrough"
            />
            <Button
              label={locale === "zh" ? "04 省上下文與 Token 成本" : "04 Context budget"}
              variant="secondary"
              size="sm"
              href="#cost"
            />
            <Button
              label={locale === "zh" ? "05 官方 11 篇指南" : "05 Official docs"}
              variant="ghost"
              size="sm"
              href="#official-docs"
            />
          </HStack>
        </VStack>

        <Divider />

        <VStack gap={5} id="first-run">
          <VStack gap={1}>
            <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
              00 · FIRST RUN
            </Text>
            <Heading level={2}>
              {locale === "zh"
                ? `第一次使用 pstack 的 ${FIRST_RUN_STEPS.length} 個步驟`
                : `${FIRST_RUN_STEPS.length} steps for your first pstack run`}
            </Heading>
            <Text size="sm" color="secondary" as="p">
              {locale === "zh" ? "步驟整理自上游的 " : "Steps follow the upstream "}
              <Link href={UPSTREAM_SETUP_GUIDE_URL} color="accent" isExternalLink>
                {locale === "zh" ? "Set up pstack 指南" : "Set up pstack guide"}
              </Link>
              {locale === "zh" ? "。各工具的完整安裝方式見 " : ". Full install steps for each tool are in the "}
              <Link href="/install" color="accent">
                {locale === "zh" ? "pstack 安裝教學" : "pstack install guide"}
              </Link>
              {locale === "zh" ? "。" : "."}
            </Text>
          </VStack>
          <ol className="pstack-step-list">
            {FIRST_RUN_STEPS.map((step) => (
              <li key={step.id}>
                <VStack gap={1.5}>
                  <Heading level={3}>{step.title[locale]}</Heading>
                  <Text size="base" color="secondary" as="p">
                    {step.detail[locale]}
                  </Text>
                  {step.command ? (
                    <pre className="pstack-prompt-preview">{step.command}</pre>
                  ) : null}
                </VStack>
              </li>
            ))}
          </ol>
        </VStack>

        <Divider />

        <VStack gap={5} id="start">
          <VStack gap={1}>
            <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
              01 · BEFORE YOU START
            </Text>
            <Heading level={2}>
              {locale === "zh"
                ? "裝了 60 個 skills 會撐爆 Context 嗎？看三種呼叫方式"
                : "Will 60 skills bloat every prompt? The 3 invocation modes"}
            </Heading>
            <Text size="sm" color="secondary" as="p">
              {locale === "zh"
                ? `不會。YAML frontmatter 的 disable-model-invocation 欄位決定每個 skill 是否常駐。在上游 v${meta.version} 裡，60 個 skill 中有 59 個都設為手動按需載入，只有呼叫當下才讀入正文。`
                : `No. The YAML frontmatter field disable-model-invocation controls whether a skill stays resident. In upstream v${meta.version}, 59 of 60 skills load their body strictly on demand.`}
            </Text>
          </VStack>

          <Stack className="pstack-cards-3">
            <VStack gap={2} padding={5} className="pstack-card-editorial">
              <HStack justify="between" align="center">
                <HStack gap={1.5} align="center">
                  <StatusDot variant="success" label="Auto" />
                  <Text size="2xs" weight="semibold" className="pstack-eyebrow">
                    {locale === "zh" ? "自動觸發（常駐描述）" : "AUTO-INVOCABLE"}
                  </Text>
                </HStack>
                <Text size="sm" weight="semibold" className="pstack-mono">
                  {String(autoSkillCount).padStart(2, "0")}
                </Text>
              </HStack>
              <Heading level={3}>
                {locale === "zh" ? "未設 disable-model-invocation" : "Description stays in context"}
              </Heading>
              <Text size="sm" color="secondary" as="p" className="pstack-card-grow">
                {locale === "zh"
                  ? "模型在每次對話都會看到它的簡短描述，遇到相符需求可自行觸發。上游預設只留 setup-pstack 一個，把常駐開銷壓到最低。"
                  : "Model sees the short description every session and may auto-trigger it. Upstream keeps only setup-pstack here to minimize idle context cost."}
              </Text>
              <HStack gap={1} wrap="wrap">
                {cb.autoInvocableSkills.map((slug) => (
                  <Token key={slug} size="sm" href={`/skills/${slug}`} label={`/${slug}`} />
                ))}
              </HStack>
            </VStack>

            <VStack gap={2} padding={5} className="pstack-card-editorial">
              <HStack justify="between" align="center">
                <HStack gap={1.5} align="center">
                  <StatusDot variant="neutral" label="Manual" />
                  <Text size="2xs" weight="semibold" className="pstack-eyebrow">
                    {locale === "zh" ? "手動斜線呼叫" : "MANUAL SLASH"}
                  </Text>
                </HStack>
                <Text size="sm" weight="semibold" className="pstack-mono">
                  {String(manualSkillCount).padStart(2, "0")}
                </Text>
              </HStack>
              <Heading level={3}>
                {locale === "zh" ? "工作流技能（按需讀入）" : "Workflow skills (on demand)"}
              </Heading>
              <Text size="sm" color="secondary" as="p" className="pstack-card-grow">
                {locale === "zh"
                  ? "設為 disable-model-invocation: true。平時不佔對話視窗，只有你輸入 /skill（或 /poteto-mode 路由到它）時才讀入 SKILL.md 正文。"
                  : "Marked disable-model-invocation: true. Zero body tokens until you type /skill or /poteto-mode routes into it."}
              </Text>
              <Text size="2xs" color="secondary" className="pstack-mono">
                {locale === "zh" ? "例：/poteto-mode, /sharpen, /architect, /interrogate" : "e.g. /poteto-mode, /sharpen, /architect, /interrogate"}
              </Text>
            </VStack>

            <VStack gap={2} padding={5} className="pstack-card-editorial">
              <HStack justify="between" align="center">
                <HStack gap={1.5} align="center">
                  <StatusDot variant="accent" label="Principles" />
                  <Text size="2xs" weight="semibold" className="pstack-eyebrow">
                    {locale === "zh" ? "工程原則" : "PRINCIPLES"}
                  </Text>
                </HStack>
                <Text size="sm" weight="semibold" className="pstack-mono">
                  {meta.counts.principles}
                </Text>
              </HStack>
              <Heading level={3}>
                {locale === "zh" ? "24 條短篇工程規則" : "24 compact principle-* files"}
              </Heading>
              <Text size="sm" color="secondary" as="p" className="pstack-card-grow">
                {locale === "zh"
                  ? `平均每條僅 ${cb.avgPrincipleChars} 字元（${formatTok(cb.avgPrincipleChars)}）。由 poteto-mode 內嵌索引按需展開，也可手動輸入 /principle-名稱 要求審查。`
                  : `Average ${cb.avgPrincipleChars} chars (${formatTok(cb.avgPrincipleChars)}) each. Indexed inline by poteto-mode and opened only when triggered.`}
              </Text>
              <Link href="/principles" size="xsm" color="accent" weight="medium">
                {locale === "zh" ? "查看全部 24 條原則 →" : "Browse all 24 principles →"}
              </Link>
            </VStack>
          </Stack>

          <Banner
            status="info"
            title={
              locale === "zh"
                ? "社群進階技巧（如 OpenFabrica 精選版）"
                : "Community customization tip (from OpenFabrica fork)"
            }
            description={
              locale === "zh"
                ? "如果你希望 Agent 在你隨口問「為什麼這樣設計」或「這會弄壞哪裡」時自動觸發 /why 與 /blast-radius，可在自家 fork 移除這兩個檔案的 disable-model-invocation: true，代價僅多出約 2 行常駐描述。"
                : "If you want natural questions to auto-trigger /why and /blast-radius, remove disable-model-invocation: true in your own fork for those two files only."
            }
          />
        </VStack>

        <Divider />

        <VStack gap={5} id="pick">
          <HStack justify="between" align="end" wrap="wrap" gap={3}>
            <VStack gap={1}>
              <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                02 · PURPOSE CHEAT SHEET
              </Text>
              <Heading level={2}>
                {locale === "zh" ? "按目的速查表（22 種日常情境）" : "Pick a skill by goal (22 intents)"}
              </Heading>
              <Text size="sm" color="secondary">
                {locale === "zh"
                  ? "直接找「我想……」，看是否會改檔案、預估耗用多少 Context，一鍵複製範例 Prompt。"
                  : "Scan by intent, check read-only vs edit impact and token footprint, and copy a ready prompt."}
              </Text>
            </VStack>

            <TabList
              value={impactFilter}
              onChange={(val) => {
                if (val === "all" || val === "readonly" || val === "edit" || val === "multi-agent") {
                  setImpactFilter(val);
                }
              }}
              size="sm"
            >
              <Tab value="all" label={locale === "zh" ? `全部 (${CHEAT_SHEET_ROWS.length})` : `All (${CHEAT_SHEET_ROWS.length})`} />
              <Tab value="readonly" label={locale === "zh" ? "唯讀分析" : "Read-only"} />
              <Tab value="edit" label={locale === "zh" ? "會修改檔案" : "Edits files"} />
              <Tab value="multi-agent" label={locale === "zh" ? "多代理" : "Multi-agent"} />
            </TabList>
          </HStack>

          <Stack className="pstack-table-scroll pstack-surface-box" padding={2}>
            <Table
              data={filteredCheatRows.map((r) => ({ ...r }))}
              idKey="id"
              density="compact"
              hasHover
              columns={[
                {
                  key: "intent",
                  header: locale === "zh" ? "我想……" : "I want to...",
                  renderCell: (row) => (
                    <VStack gap={0.5}>
                      <Text size="xsm" weight="semibold">
                        {locale === "zh" ? row.intentZh : row.intentEn}
                      </Text>
                      <Text size="2xs" color="secondary">
                        {locale === "zh" ? `會得到：${row.outputZh}` : `Returns: ${row.outputEn}`}
                      </Text>
                    </VStack>
                  ),
                },
                {
                  key: "skill",
                  header: locale === "zh" ? "使用指令" : "Use",
                  renderCell: (row) => (
                    <HStack gap={1} wrap="wrap">
                      <Token
                        size="sm"
                        href={`/skills/${row.primarySlug}`}
                        label={
                          harness === "claude-code"
                            ? `/pstack:${row.primarySlug}`
                            : `/${row.primarySlug}`
                        }
                      />
                      {row.secondarySlug ? (
                        <Token
                          size="sm"
                          color="gray"
                          href={`/skills/${row.secondarySlug}`}
                          label={`/${row.secondarySlug}`}
                        />
                      ) : null}
                    </HStack>
                  ),
                },
                {
                  key: "impact",
                  header: locale === "zh" ? "屬性" : "Behavior",
                  renderCell: (row) => {
                    const metaInfo = impactMeta(row.impact);
                    return (
                      <HStack gap={1} align="center">
                        <StatusDot variant={metaInfo.variant} label={metaInfo.label} />
                        <Text size="2xs" color="secondary">
                          {metaInfo.label}
                        </Text>
                      </HStack>
                    );
                  },
                },
                {
                  key: "tokens",
                  header: locale === "zh" ? "SKILL.md 大小" : "Size",
                  align: "end",
                  renderCell: (row) => {
                    const sk = skillBySlug.get(row.primarySlug);
                    return (
                      <Text size="2xs" color="secondary" className="pstack-mono">
                        {sk ? `~${sk.estTokens.toLocaleString()} tok` : "—"}
                      </Text>
                    );
                  },
                },
                {
                  key: "copy",
                  header: locale === "zh" ? "複製範例" : "Copy",
                  align: "end",
                  renderCell: (row) => {
                    const sk = skillBySlug.get(row.primarySlug);
                    const prompt = formatHarnessPrompt({
                      commandSlug: row.primarySlug,
                      body: row.promptBody,
                      target: harness,
                      sourcePath: sk?.sourcePath,
                    });
                    return (
                      <CopyButton
                        text={prompt}
                        labelZh="複製"
                        labelEn="Copy"
                        variant="ghost"
                        size="sm"
                      />
                    );
                  },
                },
              ]}
            />
          </Stack>
        </VStack>

        <Divider />

        <VStack gap={5} id="walkthrough">
          <VStack gap={1}>
            <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
              03 · END-TO-END MULTI-SKILL WALKTHROUGHS
            </Text>
            <Heading level={2}>
              {locale === "zh" ? "完整串聯演練（看多個 skill 怎麼接力）" : "End-to-end multi-skill walkthroughs"}
            </Heading>
            <Text size="sm" color="secondary" as="p">
              {locale === "zh"
                ? "以下為教學用模擬情境，輸出為示意（本站真實執行紀錄與 TSV 稽核檔請看「實戰實驗」頁）。點選任一場景查看每步輸入與預期產出。"
                : "Simulated teaching scenarios to show how skills chain together (see Experiment for our real committed TSV build trail)."}
            </Text>
          </VStack>

          <TabList value={activeJourneyId} onChange={setActiveJourneyId} size="md">
            {WALKTHROUGH_JOURNEYS.map((j, i) => (
              <Tab
                key={j.id}
                value={j.id}
                label={`${String(i + 1).padStart(2, "0")} · ${locale === "zh" ? j.titleZh : j.titleEn}`}
              />
            ))}
          </TabList>

          {activeJourney ? (
            <VStack gap={4}>
              <VStack gap={3} padding={5} className="pstack-muted-box">
                <HStack justify="between" align="center" wrap="wrap" gap={3}>
                  <VStack gap={1} maxWidth={720}>
                    <HStack gap={2} align="center" wrap="wrap">
                      <Token
                        size="sm"
                        color="red"
                        label={locale === "zh" ? activeJourney.badgeZh : activeJourney.badgeEn}
                      />
                      <Text size="2xs" color="secondary">
                        {locale === "zh"
                          ? activeJourney.durationNoteZh
                          : activeJourney.durationNoteEn}
                      </Text>
                    </HStack>
                    <Heading level={3}>
                      {locale === "zh" ? activeJourney.titleZh : activeJourney.titleEn}
                    </Heading>
                    <Text size="sm" color="secondary" as="p">
                      {locale === "zh" ? activeJourney.scenarioZh : activeJourney.scenarioEn}
                    </Text>
                  </VStack>

                  <Button
                    label={
                      locale === "zh"
                        ? `把這 ${activeJourney.stackSlugs.length} 個技能載入我的 Stack`
                        : `Load all ${activeJourney.stackSlugs.length} skills to Stack`
                    }
                    variant="primary"
                    size="sm"
                    icon={<Icon icon={BookmarkIcon} size="sm" />}
                    onClick={() => {
                      replaceStack(activeJourney.stackSlugs);
                      showToast(
                        locale === "zh"
                          ? `已載入「${activeJourney.titleZh}」工作流組合`
                          : `Loaded ${activeJourney.titleEn} workflow`,
                      );
                      setIsStackDrawerOpen(true);
                    }}
                  />
                </HStack>

                <HStack gap={1.5} align="center" wrap="wrap">
                  {activeJourney.steps.map((step, idx) => (
                    <HStack key={step.stepNumber} gap={1} align="center">
                      <Token
                        size="sm"
                        href={`/skills/${step.commandSlug}`}
                        label={`${step.stepNumber}. /${step.commandSlug}`}
                      />
                      {idx < activeJourney.steps.length - 1 ? (
                        <Text size="2xs" color="secondary">
                          →
                        </Text>
                      ) : null}
                    </HStack>
                  ))}
                </HStack>
              </VStack>

              <VStack gap={3}>
                {activeJourney.steps.map((step) => {
                  const sk = skillBySlug.get(step.commandSlug);
                  const imp = impactMeta(step.impact);
                  const cmdText = formatHarnessPrompt({
                    commandSlug: step.commandSlug,
                    body: step.promptBody,
                    target: harness,
                    sourcePath: sk?.sourcePath,
                  });
                  return (
                    <VStack
                      key={step.stepNumber}
                      as="article"
                      gap={3}
                      padding={5}
                      className="pstack-surface-box"
                    >
                      <HStack justify="between" align="center" wrap="wrap" gap={2}>
                        <HStack gap={2} align="center" wrap="wrap">
                          <Token
                            size="sm"
                            color="red"
                            label={`STEP ${String(step.stepNumber).padStart(2, "0")}`}
                          />
                          <Heading level={3}>
                            {locale === "zh" ? step.titleZh : step.titleEn}
                          </Heading>
                          <Link
                            href={`/skills/${step.commandSlug}`}
                            color="accent"
                            weight="semibold"
                            size="sm"
                            className="pstack-mono"
                          >
                            {harness === "claude-code"
                              ? `/pstack:${step.commandSlug}`
                              : `/${step.commandSlug}`}
                          </Link>
                          {step.playbookHint ? (
                            <Token
                              size="sm"
                              color="blue"
                              href={`/playbooks/${step.playbookHint}`}
                              label={`pb:${step.playbookHint}`}
                            />
                          ) : null}
                        </HStack>
                        <HStack gap={2} align="center">
                          <HStack gap={1} align="center">
                            <StatusDot variant={imp.variant} label={imp.label} />
                            <Text size="2xs" color="secondary">
                              {imp.label}
                            </Text>
                          </HStack>
                          {sk ? (
                            <Text size="2xs" color="secondary" className="pstack-mono">
                              {sk.charCount.toLocaleString()} chars · ~{sk.estTokens.toLocaleString()} tok
                            </Text>
                          ) : null}
                        </HStack>
                      </HStack>

                      <Text size="sm" color="secondary" as="p">
                        {locale === "zh" ? step.whyNowZh : step.whyNowEn}
                      </Text>

                      <HStack justify="between" align="center" gap={3} wrap="wrap">
                        <pre className="pstack-prompt-preview pstack-card-grow">{cmdText}</pre>
                        <CopyButton
                          text={cmdText}
                          labelZh="複製這一步"
                          labelEn="Copy step"
                          variant="secondary"
                          size="sm"
                        />
                      </HStack>

                      <VStack gap={0.5} className="pstack-red-rule">
                        <Text size="2xs" color="primary" weight="semibold">
                          {locale === "zh" ? "你會得到" : "WHAT YOU GET BACK"}
                        </Text>
                        <Text size="xsm" color="secondary" as="p">
                          {locale === "zh" ? step.youGetZh : step.youGetEn}
                        </Text>
                      </VStack>
                    </VStack>
                  );
                })}
              </VStack>
            </VStack>
          ) : null}
        </VStack>

        <Divider />

        <VStack gap={6} id="cost">
          <VStack gap={1}>
            <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
              04 · MEASURED CONTEXT &amp; TOKEN BUDGET
            </Text>
            <Heading level={2}>
              {locale === "zh" ? "省上下文的用法與實測 Token 成本" : "Saving context & measured token cost"}
            </Heading>
            <Text size="sm" color="secondary" as="p">
              {locale === "zh"
                ? `所有字元數皆由 scripts/extract-pstack.mjs 直接量測上游 v${meta.version}（${meta.shortCommit}）原始 Markdown，以 1 token ≈ 4 chars 估算英文規則開銷。`
                : `Measured directly from upstream v${meta.version} (${meta.shortCommit}) raw Markdown by scripts/extract-pstack.mjs (estimated at 1 token ≈ 4 chars).`}
            </Text>
          </VStack>

          <Stack className="pstack-cards-2">
            <VStack gap={4} padding={5} className="pstack-surface-box">
              <HStack gap={2} align="center">
                <Icon icon={CpuChipIcon} size="md" color="accent" />
                <Heading level={3}>
                  {locale === "zh" ? "單次呼叫 Context 負載實測" : "Typical load per invocation"}
                </Heading>
              </HStack>

              <VStack gap={3}>
                <VStack gap={1}>
                  <HStack justify="between">
                    <Text size="xsm" weight="medium">
                      /bro ({locale === "zh" ? "最輕量" : "lightest"})
                    </Text>
                    <Text size="2xs" color="secondary" className="pstack-mono">
                      267 chars · {formatTok(267)}
                    </Text>
                  </HStack>
                  <ProgressBar label="/bro load" value={267} max={maxRunChars} isLabelHidden variant="success" />
                </VStack>

                <VStack gap={1}>
                  <HStack justify="between">
                    <Text size="xsm" weight="medium">
                      /why · /architect · /sharpen
                    </Text>
                    <Text size="2xs" color="secondary" className="pstack-mono">
                      551 – 816 chars · ~138 – 204 tok
                    </Text>
                  </HStack>
                  <ProgressBar label="light skills load" value={816} max={maxRunChars} isLabelHidden variant="success" />
                </VStack>

                <VStack gap={1}>
                  <HStack justify="between">
                    <Text size="xsm" weight="medium">
                      /poteto-mode {locale === "zh" ? "僅主檔" : "SKILL.md only"}
                    </Text>
                    <Text size="2xs" color="secondary" className="pstack-mono">
                      {cb.potetoModeChars.toLocaleString()} chars · {formatTok(cb.potetoModeChars)}
                    </Text>
                  </HStack>
                  <ProgressBar label="poteto-mode file" value={cb.potetoModeChars} max={maxRunChars} isLabelHidden variant="warning" />
                </VStack>

                <VStack gap={1}>
                  <HStack justify="between">
                    <Text size="xsm" weight="medium">
                      Cursor /poteto-mode ({locale === "zh" ? "含 worker + 1 playbook + 3 原則" : "+ worker + playbook + 3 principles"})
                    </Text>
                    <Text size="2xs" color="secondary" className="pstack-mono">
                      {cb.typicalCursorRunChars.toLocaleString()} chars · {formatTok(cb.typicalCursorRunChars)}
                    </Text>
                  </HStack>
                  <ProgressBar label="Cursor full run" value={cb.typicalCursorRunChars} max={maxRunChars} isLabelHidden variant="accent" />
                </VStack>

                <VStack gap={1}>
                  <HStack justify="between">
                    <Text size="xsm" weight="medium">
                      Claude Code /pstack:poteto-mode (+ claude-code.md {cb.claudeAdapterChars.toLocaleString()} chars)
                    </Text>
                    <Text size="2xs" color="accent" weight="semibold" className="pstack-mono">
                      {cb.typicalClaudeRunChars.toLocaleString()} chars · {formatTok(cb.typicalClaudeRunChars)}
                    </Text>
                  </HStack>
                  <ProgressBar label="Claude Code full run" value={cb.typicalClaudeRunChars} max={maxRunChars} isLabelHidden variant="error" />
                </VStack>
              </VStack>

              <Text size="xsm" color="secondary" as="p">
                {locale === "zh"
                  ? `細項：SKILL.md (${cb.potetoModeChars.toLocaleString()}) + worker.md (${cb.workerChars.toLocaleString()}) + 平均 Playbook (${cb.avgPlaybookChars.toLocaleString()}) + 3 條原則 (${(cb.avgPrincipleChars * 3).toLocaleString()})。Claude Code 另加適配表 (${cb.claudeAdapterChars.toLocaleString()}) ≈ 23.6k 字元。`
                  : `Breakdown: SKILL.md (${cb.potetoModeChars.toLocaleString()}) + worker.md (${cb.workerChars.toLocaleString()}) + avg playbook (${cb.avgPlaybookChars.toLocaleString()}) + 3 principles (${(cb.avgPrincipleChars * 3).toLocaleString()}). Claude Code adds adapter (${cb.claudeAdapterChars.toLocaleString()}) ≈ 23.6k chars.`}
              </Text>
            </VStack>

            <VStack gap={3} padding={5} className="pstack-card-editorial">
              <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                WHEN NOT TO USE /POTETO-MODE
              </Text>
              <Heading level={3}>
                {locale === "zh" ? "這 4 種情況直接叫單一 skill 更省" : "4 times to skip /poteto-mode"}
              </Heading>
              <VStack gap={3}>
                {WHEN_NOT_TO_USE_POTETO_MODE.map((item) => (
                  <VStack key={item.useInsteadSlug} gap={0.5} className="pstack-red-rule">
                    <HStack justify="between" align="center" wrap="wrap" gap={2}>
                      <Text size="xsm" weight="semibold">
                        {locale === "zh" ? item.titleZh : item.titleEn}
                      </Text>
                      <Token
                        size="sm"
                        href={`/skills/${item.useInsteadSlug}`}
                        label={locale === "zh" ? `改用 /${item.useInsteadSlug}` : `Use /${item.useInsteadSlug}`}
                      />
                    </HStack>
                    <Text size="xsm" color="secondary" as="p">
                      {locale === "zh" ? item.reasonZh : item.reasonEn}
                    </Text>
                  </VStack>
                ))}
              </VStack>
              <Divider />
              <Text size="xsm" color="secondary" as="p">
                {locale === "zh"
                  ? "多代理提醒：/arena、/swarm、/interrogate 會同時開多個獨立 subagent。它們不佔主對話視窗，但總計費 token 會乘以 worker 數量（預設審查面板為 3 席）。"
                  : "Multi-agent note: /arena, /swarm, and /interrogate spawn parallel subagents. They keep your main context clean, while multiplying total billed tokens by worker count."}
              </Text>
            </VStack>
          </Stack>

          <VStack gap={3}>
            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <Text size="sm" weight="semibold">
                {locale === "zh"
                  ? `全部 36 個工作流技能實測大小（合計 ${cb.totalWorkflowChars.toLocaleString()} chars / ${formatTok(cb.totalWorkflowChars)}）`
                  : `All 36 workflow skills measured size (${cb.totalWorkflowChars.toLocaleString()} chars total)`}
              </Text>
              <SegmentedControl
                label={locale === "zh" ? "依大小排序" : "Sort by size"}
                value={costSort}
                onChange={(val) => setCostSort(val === "heavy" ? "heavy" : "light")}
                size="sm"
              >
                <SegmentedControlItem value="light" label={locale === "zh" ? "最輕量優先" : "Lightest first"} />
                <SegmentedControlItem value="heavy" label={locale === "zh" ? "最重優先" : "Heaviest first"} />
              </SegmentedControl>
            </HStack>

            <Stack className="pstack-cards-3">
              {sortedByCost.slice(0, 12).map((sk) => (
                <HStack
                  key={sk.slug}
                  justify="between"
                  align="center"
                  padding={3}
                  gap={2}
                  className="pstack-surface-box"
                >
                  <VStack gap={0}>
                    <Link
                      href={`/skills/${sk.slug}`}
                      color="primary"
                      weight="semibold"
                      size="xsm"
                      className="pstack-mono"
                    >
                      /{sk.slug}
                    </Link>
                    <Text size="2xs" color="secondary">
                      {locale === "zh" ? sk.curated.titleZh : sk.name}
                    </Text>
                  </VStack>
                  <VStack gap={0} align="end">
                    <Text size="xsm" weight="semibold" className="pstack-mono">
                      ~{sk.estTokens.toLocaleString()} tok
                    </Text>
                    <Text size="2xs" color="secondary" className="pstack-mono">
                      {sk.charCount.toLocaleString()} chars
                    </Text>
                  </VStack>
                </HStack>
              ))}
            </Stack>
          </VStack>
        </VStack>

        <Divider />

        <VStack gap={4} id="official-docs">
          <VStack gap={1}>
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              05 · UPSTREAM OFFICIAL GUIDE ({guides.length} CHAPTERS)
            </Text>
            <Heading level={2}>
              {locale === "zh" ? "上游官方 docs/guide/ 原文章節" : "Upstream docs/guide/ chapters"}
            </Heading>
          </VStack>
          <Stack className="pstack-cards-3">
            {guides.map((g) => (
              <HStack
                key={g.slug}
                justify="between"
                align="center"
                padding={4}
                gap={2}
                className="pstack-surface-box"
              >
                <VStack gap={0.5}>
                  <Text size="2xs" color="secondary" className="pstack-mono">
                    {g.slug}.md · {g.lineCount}L
                  </Text>
                  <Link
                    href={g.githubUrl}
                    color="primary"
                    weight="medium"
                    size="sm"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {g.title}
                  </Link>
                </VStack>
                <Icon icon={ArrowTopRightOnSquareIcon} size="xsm" color="secondary" />
              </HStack>
            ))}
          </Stack>

          <HStack justify="end">
            <Button
              label={locale === "zh" ? "看本站真實建造實驗（非模擬）" : "See our real build experiment"}
              variant="secondary"
              size="sm"
              href="/experiment"
              endContent={<Icon icon={ArrowRightIcon} size="xsm" />}
            />
          </HStack>
        </VStack>
      </VStack>
    </Stack>
  );
}
