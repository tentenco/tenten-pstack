"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRightIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import { ROUTER_PRESETS } from "@/data/benchmarks-and-experiment";
import { useQueryParam } from "@/lib/useQueryParam";
import {
  type EnrichedPlaybook,
  type EnrichedPrinciple,
  type EnrichedSkill,
  formatHarnessPrompt,
  HarnessTargetSchema,
  routeScenario,
} from "@/domain/pstack";

interface RouterViewProps {
  readonly skills: readonly EnrichedSkill[];
  readonly playbooks: readonly EnrichedPlaybook[];
  readonly principles: readonly EnrichedPrinciple[];
}

export function RouterView({ skills, playbooks, principles }: RouterViewProps) {
  const queryParam = useQueryParam("q");
  const { locale, harness, setHarness } = useAppState();
  const [query, setQuery] = useState(ROUTER_PRESETS[0]?.query ?? "");

  useEffect(() => {
    if (queryParam && queryParam.trim().length > 0) {
      setQuery(queryParam);
    }
  }, [queryParam]);

  const result = useMemo(
    () =>
      routeScenario({
        query,
        skills,
        playbooks,
        principles,
      }),
    [playbooks, principles, query, skills],
  );

  const generatedPrompt = useMemo(
    () =>
      formatHarnessPrompt({
        commandSlug: result.suggestedCommandSlug,
        body: result.suggestedPromptBody,
        target: harness,
      }),
    [harness, result.suggestedCommandSlug, result.suggestedPromptBody],
  );

  const hasMatches = result.playbooks.length > 0 || result.skills.length > 0;

  return (
    <Stack as="section" paddingBlock={10}>
      <VStack gap={8} className="pstack-container">
        <Breadcrumbs variant="supporting" label="Breadcrumb">
          <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
          <BreadcrumbItem href="/">pstack</BreadcrumbItem>
          <BreadcrumbItem>{locale === "zh" ? "情境路由" : "Scenario Router"}</BreadcrumbItem>
        </Breadcrumbs>

        <VStack gap={3} maxWidth={780}>
          <HStack gap={2} align="center">
            <StatusDot variant="error" label="Interactive router" />
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              /POTETO-HELP SIMULATOR · ZERO MEMORIZATION
            </Text>
          </HStack>
          <Heading level={1} type="display-1">
            {locale === "zh" ? "情境路由器" : "Scenario router"}
          </Heading>
          <Text size="base" color="secondary" as="p">
            {locale === "zh"
              ? "不用先背 60 個 skill 名字。用中文或英文輸入你現在卡住的工程任務，即時配對最適合的 Playbook、子技能、底層原則，並產生可直接貼上的完整 Prompt。"
              : "Don't memorize 60 skill names. Describe your task in plain language to get the matching playbook, direct skills, principles, and a copy-ready prompt."}
          </Text>
        </VStack>

        <VStack gap={4} padding={6} className="pstack-surface-box">
          <TextArea
            label={locale === "zh" ? "描述你現在想解決的任務或問題" : "Describe your current engineering task"}
            value={query}
            onChange={setQuery}
            placeholder={
              locale === "zh"
                ? "例：這個 PR 的列表在靜置時每 750ms 會漂移，幫我先重現再查根因修復..."
                : "e.g. review this PR diff with multiple models and strip noisy comments..."
            }
            size="lg"
          />

          <VStack gap={2}>
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              {locale === "zh" ? "常見情境一鍵套用" : "TRY A REAL SCENARIO"}
            </Text>
            <HStack gap={2} wrap="wrap">
              {ROUTER_PRESETS.map((preset) => (
                <Button
                  key={preset.id}
                  label={locale === "zh" ? preset.labelZh : preset.labelEn}
                  variant={query === preset.query ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => setQuery(preset.query)}
                />
              ))}
            </HStack>
          </VStack>
        </VStack>

        <VStack gap={4} padding={6} className="pstack-card-editorial">
          <HStack justify="between" align="center" wrap="wrap" gap={3}>
            <HStack gap={2} align="center">
              <Icon icon={SparklesIcon} size="md" color="accent" />
              <VStack gap={0}>
                <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                  RECOMMENDED COMMAND
                </Text>
                <Heading level={2}>
                  {locale === "zh"
                    ? `建議入口：/${result.suggestedCommandSlug}`
                    : `Recommended entry: /${result.suggestedCommandSlug}`}
                </Heading>
              </VStack>
            </HStack>
            <SegmentedControl
              label={locale === "zh" ? "選擇工具語法" : "Target tool"}
              value={harness}
              onChange={(val) => {
                const parsed = HarnessTargetSchema.safeParse(val);
                if (parsed.success) {
                  setHarness(parsed.data);
                }
              }}
              size="sm"
            >
              <SegmentedControlItem value="cursor" label="Cursor" />
              <SegmentedControlItem value="claude-code" label="Claude Code" />
              <SegmentedControlItem
                value="universal"
                label={locale === "zh" ? "Codex / AGY" : "Universal"}
              />
            </SegmentedControl>
          </HStack>

          <pre className="pstack-prompt-preview">{generatedPrompt}</pre>

          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <Text size="xsm" color="secondary">
              {locale === "zh"
                ? "在 Cursor 可選取 /poteto-mode 後按 Option+Enter 鎖定為整個對話的 custom mode。"
                : "In Cursor, select /poteto-mode and press Option+Enter (Alt+Enter) to pin it across turns."}
            </Text>
            <CopyButton
              text={generatedPrompt}
              labelZh="複製推薦 Prompt"
              labelEn="Copy recommended prompt"
              variant="primary"
              size="md"
            />
          </HStack>
        </VStack>

        {!hasMatches ? (
          <EmptyState
            title={locale === "zh" ? "尚未匹配到特定關鍵詞" : "No specific match yet"}
            description={
              locale === "zh"
                ? "pstack 的預設做法是直接用 /poteto-mode 開始，或試試點選上方的預設情境，也可加上 bug、review、refactor、perf、pr、tdd 等字眼。"
                : "When unsure, start with /poteto-mode or add cues like bug, review, refactor, perf, pr, or tdd."
            }
          />
        ) : (
          <Stack className="pstack-cards-2">
            <VStack gap={4}>
              <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                MATCHED PLAYBOOKS ({result.playbooks.length})
              </Text>
              {result.playbooks.length === 0 ? (
                <Text size="sm" color="secondary">
                  {locale === "zh"
                    ? "此情境適合直接呼叫右側獨立技能，不必啟動整套 Playbook。"
                    : "Best handled directly by a single skill on the right."}
                </Text>
              ) : (
                result.playbooks.map(({ item, score }, idx) => (
                  <VStack key={item.slug} gap={3} padding={5} className="pstack-surface-box">
                    <HStack justify="between" align="center">
                      <Token
                        size="sm"
                        color={idx === 0 ? "red" : "default"}
                        label={
                          idx === 0
                            ? locale === "zh"
                              ? "最佳配對"
                              : "Top match"
                            : `#${idx + 1}`
                        }
                      />
                      <Text size="2xs" color="secondary" className="pstack-mono">
                        score {score} · {item.stepCount > 0 ? `${item.stepCount} steps` : `${item.lineCount}L`}
                      </Text>
                    </HStack>
                    <Link href={`/playbooks/${item.slug}`} color="primary">
                      <Heading level={3}>
                        {locale === "zh" ? item.curated.titleZh : item.title}
                      </Heading>
                    </Link>
                    <Text size="sm" color="secondary" as="p">
                      {locale === "zh" ? item.curated.summaryZh : item.summaryEn}
                    </Text>
                    <HStack justify="end">
                      <Button
                        label={locale === "zh" ? "查看完整 Playbook" : "Open playbook"}
                        variant="ghost"
                        size="sm"
                        href={`/playbooks/${item.slug}`}
                        endContent={<Icon icon={ArrowUpRightIcon} size="xsm" />}
                      />
                    </HStack>
                  </VStack>
                ))
              )}
            </VStack>

            <VStack gap={4}>
              <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                MATCHED SKILLS ({result.skills.length})
              </Text>
              {result.skills.length === 0 ? (
                <Text size="sm" color="secondary">
                  {locale === "zh"
                    ? "直接交由 /poteto-mode 依左側 Playbook 自動路由即可。"
                    : "Let /poteto-mode orchestrate the playbook on the left."}
                </Text>
              ) : (
                result.skills.map(({ item, score }) => (
                  <VStack key={item.slug} gap={2} padding={5} className="pstack-surface-box">
                    <HStack justify="between" align="center">
                      <Text size="xsm" color="accent" weight="semibold" className="pstack-mono">
                        {harness === "claude-code" ? item.claudeCommand : item.slashCommand}
                      </Text>
                      <Text size="2xs" color="secondary" className="pstack-mono">
                        score {score}
                      </Text>
                    </HStack>
                    <Link href={`/skills/${item.slug}`} color="primary">
                      <Heading level={3}>
                        {locale === "zh" ? item.curated.titleZh : item.name}
                      </Heading>
                    </Link>
                    <Text size="sm" color="secondary" as="p">
                      {locale === "zh" ? item.curated.taglineZh : item.curated.taglineEn}
                    </Text>
                    <HStack justify="end">
                      <Button
                        label={locale === "zh" ? "前往 Prompt 工作台" : "Open workbench"}
                        variant="ghost"
                        size="sm"
                        href={`/skills/${item.slug}`}
                        endContent={<Icon icon={ArrowUpRightIcon} size="xsm" />}
                      />
                    </HStack>
                  </VStack>
                ))
              )}
            </VStack>
          </Stack>
        )}

        {result.principles.length > 0 ? (
          <>
            <Divider />
            <VStack gap={3}>
              <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                {locale === "zh" ? "連帶觸發的工程原則" : "TRIGGERED PRINCIPLES"}
              </Text>
              <Stack className="pstack-cards-2">
                {result.principles.map((p) => (
                  <VStack key={p.slug} gap={1.5} padding={4} className="pstack-muted-box">
                    <Link href={`/principles#${p.slug}`} color="primary" weight="semibold" size="sm">
                      {p.shortName} · {locale === "zh" ? p.curated.titleZh : p.title}
                    </Link>
                    <Text size="xsm" color="secondary" as="p">
                      {locale === "zh" ? p.curated.ruleZh : p.ruleEn}
                    </Text>
                  </VStack>
                ))}
              </Stack>
            </VStack>
          </>
        ) : null}
      </VStack>
    </Stack>
  );
}
