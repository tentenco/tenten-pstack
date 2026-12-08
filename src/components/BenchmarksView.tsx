"use client";

import { ArrowRightIcon, CheckIcon, MinusIcon } from "@heroicons/react/24/outline";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Table } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import {
  BENCHMARK_PLATFORMS,
  VIRAL_MECHANISMS,
} from "@/data/benchmarks-and-experiment";

export function BenchmarksView() {
  const { locale } = useAppState();

  const renderCheck = (ok: boolean) => (
    <Icon
      icon={ok ? CheckIcon : MinusIcon}
      size="sm"
      color={ok ? "accent" : "disabled"}
      label={ok ? "Supported" : "Not supported"}
    />
  );

  return (
    <Stack as="section" paddingBlock={10}>
      <VStack gap={8} className="pstack-container">
        <Breadcrumbs variant="supporting" label="Breadcrumb">
          <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
          <BreadcrumbItem href="/">pstack</BreadcrumbItem>
          <BreadcrumbItem>{locale === "zh" ? "資源比較" : "Benchmarks"}</BreadcrumbItem>
        </Breadcrumbs>

        <VStack gap={3} maxWidth={800}>
          <HStack gap={2} align="center">
            <StatusDot variant="error" label="Benchmarks" />
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              RESOURCE COMPARISON · PLATFORMS &amp; FEATURES
            </Text>
          </HStack>
          <Heading level={1} type="display-1">
            {locale === "zh"
              ? "pstack 中文資源比較與平台功能對照"
              : "pstack resource comparison and platform feature matrix"}
          </Heading>
          <Text size="base" color="secondary" as="p">
            {locale === "zh"
              ? "我們把本站和 5 個同類平台（OpenFabrica pstack-guide、cursor.directory、skills.sh、prompts.chat、smithery.ai）以及上游 GitHub README 放在一起比較。下表列出各自支援的功能，接著說明本站已上線的 7 項功能與設計理由。"
              : "We compared this site with 5 similar platforms (OpenFabrica pstack-guide, cursor.directory, skills.sh, prompts.chat, smithery.ai) and the upstream GitHub README. The table below lists the features each one supports, followed by the 7 features shipped on this site and the reasoning behind each."}
          </Text>
        </VStack>

        <VStack gap={3}>
          <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
            FEATURE MATRIX
          </Text>
          <Stack className="pstack-table-scroll pstack-surface-box" padding={2}>
            <Table
              data={BENCHMARK_PLATFORMS.map((p) => ({ ...p }))}
              idKey="id"
              density="compact"
              hasHover
              columns={[
                {
                  key: "name",
                  header: locale === "zh" ? "平台" : "Platform",
                  renderCell: (row) => (
                    <VStack gap={0.5}>
                      <HStack gap={1.5} align="center">
                        <Link
                          href={row.id === "tenten-pstack" ? "/" : row.url}
                          color={row.id === "tenten-pstack" ? "accent" : "primary"}
                          weight="semibold"
                          size="sm"
                        >
                          {row.name}
                        </Link>
                      </HStack>
                      <Text size="2xs" color="secondary">
                        {locale === "zh" ? row.positioningZh : row.positioningEn}
                      </Text>
                    </VStack>
                  ),
                },
                {
                  key: "livePromptBuilder",
                  header: locale === "zh" ? "變數 Prompt" : "Live vars",
                  align: "center",
                  renderCell: (row) => renderCheck(row.features.livePromptBuilder),
                },
                {
                  key: "crossHarnessSyntax",
                  header: locale === "zh" ? "跨工具語法" : "Multi-tool",
                  align: "center",
                  renderCell: (row) => renderCheck(row.features.crossHarnessSyntax),
                },
                {
                  key: "scenarioRouter",
                  header: locale === "zh" ? "情境路由" : "Router",
                  align: "center",
                  renderCell: (row) => renderCheck(row.features.scenarioRouter),
                },
                {
                  key: "shareableStackUrl",
                  header: locale === "zh" ? "URL 曬 Stack" : "Stack URL",
                  align: "center",
                  renderCell: (row) => renderCheck(row.features.shareableStackUrl),
                },
                {
                  key: "commandPalette",
                  header: "⌘K",
                  align: "center",
                  renderCell: (row) => renderCheck(row.features.commandPalette),
                },
                {
                  key: "builtInExperiment",
                  header: locale === "zh" ? "實戰紀錄" : "Dogfood log",
                  align: "center",
                  renderCell: (row) => renderCheck(row.features.builtInExperiment),
                },
                {
                  key: "gap",
                  header: locale === "zh" ? "主要限制／取捨" : "Primary tradeoff",
                  renderCell: (row) => (
                    <Text size="xsm" color="secondary">
                      {locale === "zh" ? row.gapZh : row.gapEn}
                    </Text>
                  ),
                },
              ]}
            />
          </Stack>
        </VStack>

        <Divider />

        <VStack gap={4}>
          <VStack gap={1}>
            <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
              SHIPPED FEATURES
            </Text>
            <Heading level={2}>
              {locale === "zh"
                ? "本站已上線的 7 項功能"
                : "7 features shipped on this site"}
            </Heading>
          </VStack>
          <Stack className="pstack-cards-3">
            {VIRAL_MECHANISMS.map((mech, idx) => (
              <VStack key={mech.id} gap={3} padding={5} className="pstack-card-editorial">
                <HStack justify="between" align="center">
                  <Text size="2xs" color="accent" weight="semibold" className="pstack-mono">
                    {String(idx + 1).padStart(2, "0")}
                  </Text>
                  <Token size="sm" label={locale === "zh" ? "已上線" : "Shipped"} />
                </HStack>
                <Heading level={3}>
                  {locale === "zh" ? mech.titleZh : mech.titleEn}
                </Heading>
                <Text size="sm" color="secondary" as="p">
                  {locale === "zh" ? mech.whyStickyZh : mech.whyStickyEn}
                </Text>
                <VStack gap={0.5} className="pstack-red-rule pstack-card-grow">
                  <Text size="2xs" color="primary" weight="semibold">
                    {locale === "zh" ? "本站做法" : "How it works here"}
                  </Text>
                  <Text size="xsm" color="secondary" as="p">
                    {locale === "zh" ? mech.shippedHereZh : mech.shippedHereEn}
                  </Text>
                </VStack>
                <Button
                  label={locale === "zh" ? "直接體驗" : "Try it live"}
                  variant="secondary"
                  size="sm"
                  href={mech.route}
                  endContent={<Icon icon={ArrowRightIcon} size="xsm" />}
                />
              </VStack>
            ))}
          </Stack>
        </VStack>

        <Divider />

        <VStack gap={3} padding={6} className="pstack-muted-box">
          <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
            ROADMAP (REQUIRES BACKEND / ANALYTICS)
          </Text>
          <Heading level={2}>
            {locale === "zh" ? "後續規劃" : "Roadmap"}
          </Heading>
          <Stack className="pstack-cards-3">
            <VStack gap={1}>
              <Text size="sm" weight="semibold">
                {locale === "zh" ? "1. 即時 Copy 次數排行榜" : "1. Live copy leaderboard"}
              </Text>
              <Text size="xsm" color="secondary" as="p">
                {locale === "zh"
                  ? "透過 Cloudflare Workers KV / Upstash 記錄匿名複製次數，首頁自動顯示本週最常複製的 Top 5 指令。"
                  : "Track anonymous copy counts in Cloudflare KV or Upstash to surface weekly trending skills."}
              </Text>
            </VStack>
            <VStack gap={1}>
              <Text size="sm" weight="semibold">
                {locale === "zh" ? "2. GitHub Action 自動同步上游" : "2. Automated upstream sync PR"}
              </Text>
              <Text size="xsm" color="secondary" as="p">
                {locale === "zh"
                  ? "每日排程比對 cursor/plugins/pstack 新 commit，自動跑 pnpm extract 並開 diff PR，維持永遠是最新版。"
                  : "Run a daily workflow against cursor/plugins/pstack to execute pnpm extract and open a version-bump PR."}
              </Text>
            </VStack>
            <VStack gap={1}>
              <Text size="sm" weight="semibold">
                {locale === "zh" ? "3. 社群 Prompt 範例 PR 投稿" : "3. Community prompt PRs"}
              </Text>
              <Text size="xsm" color="secondary" as="p">
                {locale === "zh"
                  ? "開放工程師直接提交各語言（Next.js、Python、Go、iOS）的實戰 prompt 樣板並署名 X 帳號。"
                  : "Let engineers PR stack-specific prompt recipes with X/GitHub attribution on each skill card."}
              </Text>
            </VStack>
          </Stack>
        </VStack>
      </VStack>
    </Stack>
  );
}
