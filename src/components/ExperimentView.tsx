"use client";

import { useState } from "react";
import { ArrowDownTrayIcon, BeakerIcon } from "@heroicons/react/24/outline";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Table } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import {
  type DecisionLogRow,
  EXPERIMENT_SKILL_RESULTS,
  HARNESS_ADAPTER_ROWS,
} from "@/data/benchmarks-and-experiment";

interface ExperimentViewProps {
  readonly rows: readonly DecisionLogRow[];
  readonly rawTsv: string;
  readonly version: string;
  readonly shortCommit: string;
}

export function ExperimentView({
  rows,
  rawTsv,
  version,
  shortCommit,
}: ExperimentViewProps) {
  const { locale, showToast } = useAppState();
  const [logView, setLogView] = useState("table");

  const fullCount = EXPERIMENT_SKILL_RESULTS.filter((r) => r.applied === "full").length;
  const adaptedCount = EXPERIMENT_SKILL_RESULTS.filter((r) => r.applied === "adapted").length;
  const skippedCount = EXPERIMENT_SKILL_RESULTS.filter((r) => r.applied === "skipped").length;

  const handleDownloadTsv = () => {
    const blob = new Blob([rawTsv], { type: "text/tab-separated-values;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pstack-build-decisions.tsv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(locale === "zh" ? "已下載 decisions.tsv" : "Downloaded decisions.tsv");
  };

  const appliedLabel = (status: "full" | "adapted" | "skipped") => {
    if (status === "full") {
      return {
        text: locale === "zh" ? "完整套用" : "Applied",
        variant: "success" as const,
      };
    }
    if (status === "adapted") {
      return {
        text: locale === "zh" ? "跨工具轉譯" : "Adapted",
        variant: "warning" as const,
      };
    }
    return {
      text: locale === "zh" ? "刻意略過" : "Skipped",
      variant: "neutral" as const,
    };
  };

  return (
    <Stack as="section" paddingBlock={10}>
      <VStack gap={8} className="pstack-container">
        <Breadcrumbs variant="supporting" label="Breadcrumb">
          <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
          <BreadcrumbItem href="/">pstack</BreadcrumbItem>
          <BreadcrumbItem>{locale === "zh" ? "實戰實驗" : "Experiment"}</BreadcrumbItem>
        </Breadcrumbs>

        <VStack gap={3} maxWidth={820}>
          <HStack gap={2} align="center">
            <StatusDot variant="error" label="Dogfooding experiment" />
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              FIELD EXPERIMENT · DOGFOODING PSTACK V{version} ({shortCommit})
            </Text>
          </HStack>
          <Heading level={1} type="display-1">
            {locale === "zh"
              ? "用 pstack 打造 pstack 網站：真實實驗報告"
              : "Building this site with pstack: field report"}
          </Heading>
          <Text size="base" color="secondary" as="p">
            {locale === "zh"
              ? "我們挑出適合的 pstack skills 與原則，在 Antigravity 裡用來規劃、建置與驗證 tenten.co/pstack。以下內容都來自本 repo 實際提交的檔案與 decisions.tsv，也列出跨工具時遇到的摩擦。"
              : "We picked the pstack skills and principles that fit and used them inside Antigravity to plan, build, and verify tenten.co/pstack. Everything below comes from the files committed to this repo and from decisions.tsv, including the friction we hit when moving between tools."}
          </Text>
        </VStack>

        <Stack className="pstack-cards-3">
          <VStack gap={1} padding={5} className="pstack-card-editorial">
            <Text size="2xs" color="secondary" className="pstack-eyebrow">
              {locale === "zh" ? "完整套用" : "APPLIED DIRECTLY"}
            </Text>
            <Text className="pstack-stat-figure">{String(fullCount).padStart(2, "0")}</Text>
            <Text size="xsm" color="secondary">
              {locale === "zh"
                ? "sharpen、architect、build-the-lever、typescript、prove-it-works"
                : "sharpen, architect, build-the-lever, typescript, prove-it-works"}
            </Text>
          </VStack>

          <VStack gap={1} padding={5} className="pstack-card-editorial">
            <Text size="2xs" color="secondary" className="pstack-eyebrow">
              {locale === "zh" ? "跨工具轉譯" : "ADAPTED FOR NON-CURSOR"}
            </Text>
            <Text className="pstack-stat-figure">{String(adaptedCount).padStart(2, "0")}</Text>
            <Text size="xsm" color="secondary">
              {locale === "zh"
                ? "feature playbook、show-me-your-work、unslop、no-comments"
                : "feature playbook, show-me-your-work, unslop, no-comments"}
            </Text>
          </VStack>

          <VStack gap={1} padding={5} className="pstack-card-editorial">
            <Text size="2xs" color="secondary" className="pstack-eyebrow">
              {locale === "zh" ? "TSV 決策筆數" : "LOGGED DECISIONS"}
            </Text>
            <Text className="pstack-stat-figure">{String(rows.length).padStart(2, "0")}</Text>
            <Text size="xsm" color="secondary">
              {locale === "zh"
                ? `刻意略過 ${skippedCount} 項（arena），由 docs/decisions.tsv 即時載入`
                : `${skippedCount} skipped (arena); rendered live from docs/decisions.tsv`}
            </Text>
          </VStack>
        </Stack>

        <VStack gap={3} padding={6} className="pstack-muted-box">
          <HStack gap={2} align="center">
            <Icon icon={BeakerIcon} size="md" color="accent" />
            <Heading level={2}>
              {locale === "zh" ? "一句話結論：真的有用嗎？" : "Bottom line: did it actually help?"}
            </Heading>
          </HStack>
          <Text size="base" color="primary" as="p">
            {locale === "zh"
              ? "有用，而且高報酬集中在「極短的前置思考與驗證閘門」：sharpen（16 行）、architect（11 行）、principle-build-the-lever（14 行）與 principle-prove-it-works（11 行）合計不到 60 行，卻直接決定了我們寫出可重跑的抽取腳本、拆開 98.8 KB 索引與詳情檔、並抓出 YAML 折行字串的真實 edge case。反過來說，綁死 Cursor 專屬 model slug 與 subagent_type 的段落，在 Claude Code、Codex 或 Antigravity 上必須先轉譯。"
              : "Yes, with the biggest payoff coming from four short files totaling under 60 lines: sharpen (16L), architect (11L), principle-build-the-lever (14L), and principle-prove-it-works (11L). They drove the deterministic extractor, caught YAML folded scalars, split the 98.8 KB index from raw markdown payloads, and enforced live verification. Cursor-specific model slugs and subagent_type hooks required manual adaptation outside Cursor."}
          </Text>
        </VStack>

        <VStack gap={4}>
          <VStack gap={1}>
            <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
              PER-SKILL EVALUATION
            </Text>
            <Heading level={2}>
              {locale === "zh" ? "逐項技能實測結果與摩擦點" : "Per-skill results & real friction"}
            </Heading>
          </VStack>

          <Stack className="pstack-cards-2">
            {EXPERIMENT_SKILL_RESULTS.map((item) => {
              const badge = appliedLabel(item.applied);
              const href =
                item.kind === "playbook"
                  ? `/playbooks/${item.slug}`
                  : item.kind === "principle"
                    ? `/principles#${item.slug}`
                    : `/skills/${item.slug}`;
              return (
                <VStack key={item.slug} gap={3} padding={5} className="pstack-surface-box">
                  <HStack justify="between" align="center" wrap="wrap" gap={2}>
                    <Link href={href} color="accent" weight="semibold" className="pstack-mono">
                      {item.kind === "playbook" ? `pb:${item.slug}` : `/${item.slug}`}
                    </Link>
                    <HStack gap={2} align="center">
                      <HStack gap={1} align="center">
                        <StatusDot variant={badge.variant} label={badge.text} />
                        <Text size="2xs" color="secondary">
                          {badge.text}
                        </Text>
                      </HStack>
                      <Token
                        size="sm"
                        color={item.impact === "high" ? "red" : "gray"}
                        label={`ROI: ${item.impact.toUpperCase()}`}
                      />
                    </HStack>
                  </HStack>
                  <Text size="base" color="primary" as="p">
                    {locale === "zh" ? item.whatWeDidZh : item.whatWeDidEn}
                  </Text>
                  <VStack gap={0.5} className="pstack-red-rule">
                    <Text size="2xs" color="secondary" weight="semibold">
                      {locale === "zh" ? "實際摩擦／代價" : "FRICTION / TRADEOFF"}
                    </Text>
                    <Text size="xsm" color="secondary" as="p">
                      {locale === "zh" ? item.frictionZh : item.frictionEn}
                    </Text>
                  </VStack>
                  <Text size="2xs" color="secondary" className="pstack-mono">
                    {locale === "zh" ? "證據路徑" : "Evidence"}: {item.evidencePath}
                  </Text>
                </VStack>
              );
            })}
          </Stack>
        </VStack>

        <Divider />

        <VStack gap={4}>
          <HStack justify="between" align="end" wrap="wrap" gap={3}>
            <VStack gap={1}>
              <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                /SHOW-ME-YOUR-WORK · LIVE AUDIT TRAIL
              </Text>
              <Heading level={2}>
                {locale === "zh"
                  ? `真實決策軌跡：docs/decisions.tsv（${rows.length} 筆）`
                  : `Live decision trail: docs/decisions.tsv (${rows.length} rows)`}
              </Heading>
              <Text size="sm" color="secondary">
                {locale === "zh"
                  ? "使用 pstack 內附的 show-me-your-work/scripts/log.sh 以 append-only 寫入，頁面直接讀取本 repo 實體檔案。"
                  : "Written append-only via pstack's own show-me-your-work/scripts/log.sh helper and read directly from the repo."}
              </Text>
            </VStack>
            <HStack gap={2} wrap="wrap">
              <TabList value={logView} onChange={setLogView} size="sm">
                <Tab value="table" label={locale === "zh" ? "表格檢視" : "Table"} />
                <Tab value="raw" label="Raw TSV" />
              </TabList>
              <CopyButton
                text={rawTsv}
                labelZh="複製 TSV"
                labelEn="Copy TSV"
                variant="secondary"
                size="sm"
              />
              <Button
                label=".tsv"
                variant="secondary"
                size="sm"
                icon={<Icon icon={ArrowDownTrayIcon} size="xsm" />}
                onClick={handleDownloadTsv}
              />
            </HStack>
          </HStack>

          {logView === "table" ? (
            <Stack className="pstack-table-scroll pstack-surface-box" padding={2}>
              <Table
                data={rows.map((r, idx) => ({ ...r, id: `${r.ts}-${idx}` }))}
                idKey="id"
                density="compact"
                hasHover
                columns={[
                  {
                    key: "ts",
                    header: locale === "zh" ? "時間" : "Time",
                    renderCell: (row) => (
                      <Text size="2xs" color="secondary" className="pstack-mono">
                        {row.ts}
                      </Text>
                    ),
                  },
                  {
                    key: "phase",
                    header: locale === "zh" ? "階段" : "Phase",
                    renderCell: (row) => <Token size="sm" label={row.phase} />,
                  },
                  {
                    key: "decision",
                    header: locale === "zh" ? "決策 / 動作" : "Decision",
                    renderCell: (row) => (
                      <Text size="xsm" weight="medium">
                        {row.decision}
                      </Text>
                    ),
                  },
                  {
                    key: "why",
                    header: locale === "zh" ? "原因" : "Why",
                    renderCell: (row) => (
                      <Text size="xsm" color="secondary">
                        {row.why}
                      </Text>
                    ),
                  },
                  {
                    key: "evidence",
                    header: locale === "zh" ? "證據指標" : "Evidence",
                    renderCell: (row) => (
                      <Text size="2xs" className="pstack-mono">
                        {row.evidence}
                      </Text>
                    ),
                  },
                  {
                    key: "result",
                    header: locale === "zh" ? "結果" : "Result",
                    renderCell: (row) => (
                      <Text size="xsm" color="primary">
                        {row.result}
                      </Text>
                    ),
                  },
                ]}
              />
            </Stack>
          ) : (
            <CodeBlock
              code={rawTsv}
              language="plaintext"
              title="docs/decisions.tsv"
              hasLineNumbers
              hasCopyButton
              isWrapped
              width="100%"
            />
          )}
        </VStack>

        <Divider />

        <VStack gap={4}>
          <VStack gap={1}>
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              CROSS-HARNESS MAPPING · DOCS/HARNESS/CLAUDE-CODE.MD
            </Text>
            <Heading level={2}>
              {locale === "zh"
                ? "跨工具轉譯對照表（Cursor ↔ Claude Code ↔ Codex / Antigravity）"
                : "Cross-harness adapter matrix"}
            </Heading>
          </VStack>
          <Stack className="pstack-table-scroll pstack-surface-box" padding={2}>
            <Table
              data={HARNESS_ADAPTER_ROWS.map((r, i) => ({ ...r, id: String(i) }))}
              idKey="id"
              density="compact"
              hasHover
              columns={[
                {
                  key: "aspect",
                  header: locale === "zh" ? "項目" : "Concept",
                  renderCell: (row) => (
                    <Text size="xsm" weight="semibold">
                      {locale === "zh" ? row.aspectZh : row.aspectEn}
                    </Text>
                  ),
                },
                {
                  key: "cursor",
                  header: "Cursor",
                  renderCell: (row) => (
                    <Text size="2xs" className="pstack-mono">
                      {row.cursor}
                    </Text>
                  ),
                },
                {
                  key: "claudeCode",
                  header: "Claude Code",
                  renderCell: (row) => (
                    <Text size="2xs" className="pstack-mono">
                      {row.claudeCode}
                    </Text>
                  ),
                },
                {
                  key: "universal",
                  header: "Codex / Antigravity / GrabBot",
                  renderCell: (row) => (
                    <Text size="xsm" color="secondary">
                      {row.universal}
                    </Text>
                  ),
                },
              ]}
            />
          </Stack>
        </VStack>
      </VStack>
    </Stack>
  );
}
