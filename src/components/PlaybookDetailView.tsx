"use client";

import { useState } from "react";
import {
  ArrowLeftIcon,
  ArrowTopRightOnSquareIcon,
  BookmarkIcon,
} from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolidIcon } from "@heroicons/react/24/solid";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Markdown } from "@astryxdesign/core/Markdown";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import { PromptWorkbench } from "@/components/PromptWorkbench";
import { ShareCardBox } from "@/components/ShareCardBox";
import {
  type EnrichedPlaybook,
  type EntryDetail,
  PLAYBOOK_CATEGORIES,
} from "@/domain/pstack";

interface PlaybookDetailViewProps {
  readonly playbook: EnrichedPlaybook;
  readonly detail: EntryDetail;
}

export function PlaybookDetailView({ playbook, detail }: PlaybookDetailViewProps) {
  const { locale, isSaved, toggleStackItem } = useAppState();
  const [sourceTab, setSourceTab] = useState("rendered");
  const stackKey = `pb:${playbook.slug}`;
  const saved = isSaved(stackKey);
  const cat = PLAYBOOK_CATEGORIES.find((c) => c.id === playbook.curated.category);

  return (
    <Stack as="section" paddingBlock={8}>
      <VStack gap={8} className="pstack-container">
        <HStack justify="between" align="center" wrap="wrap" gap={2}>
          <Breadcrumbs variant="supporting" label="Breadcrumb">
            <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
            <BreadcrumbItem href="/">pstack</BreadcrumbItem>
            <BreadcrumbItem href="/playbooks">Playbooks</BreadcrumbItem>
            <BreadcrumbItem>{playbook.slug}</BreadcrumbItem>
          </Breadcrumbs>
          <Button
            label={locale === "zh" ? "返回 Playbooks" : "All playbooks"}
            variant="ghost"
            size="sm"
            href="/playbooks"
            icon={<Icon icon={ArrowLeftIcon} size="xsm" />}
          />
        </HStack>

        <Stack className="pstack-detail-grid">
          <VStack gap={6}>
            <VStack gap={3}>
              <HStack gap={2} align="center" wrap="wrap">
                <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                  PLAYBOOK · {cat ? (locale === "zh" ? cat.labelZh : cat.labelEn) : playbook.curated.category}
                </Text>
                {playbook.curated.usedInThisBuild ? (
                  <Token
                    size="sm"
                    color="red"
                    label={locale === "zh" ? "本站實際套用" : "Used in this build"}
                  />
                ) : null}
              </HStack>
              <Heading level={1} type="display-2">
                {locale === "zh" ? playbook.curated.titleZh : playbook.title}
              </Heading>
              <Text size="lg" color="secondary" as="p">
                {locale === "zh" ? playbook.curated.summaryZh : playbook.summaryEn}
              </Text>
              <HStack gap={2} wrap="wrap">
                <Button
                  label={
                    saved
                      ? locale === "zh"
                        ? "已收藏"
                        : "Saved"
                      : locale === "zh"
                        ? "加入我的 Stack"
                        : "Save to Stack"
                  }
                  variant={saved ? "primary" : "secondary"}
                  size="sm"
                  icon={<Icon icon={saved ? BookmarkSolidIcon : BookmarkIcon} size="sm" />}
                  onClick={() => toggleStackItem(stackKey)}
                />
                <CopyButton
                  text={detail.rawMarkdown}
                  labelZh="複製完整 Playbook MD"
                  labelEn="Copy raw MD"
                  variant="secondary"
                  size="sm"
                />
                <Button
                  label={locale === "zh" ? "在 GitHub 開啟" : "View on GitHub"}
                  variant="ghost"
                  size="sm"
                  href={playbook.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  endContent={<Icon icon={ArrowTopRightOnSquareIcon} size="xsm" />}
                />
              </HStack>
            </VStack>

            <PromptWorkbench
              commandSlug="poteto-mode"
              sourcePath={playbook.sourcePath}
              samples={[playbook.curated.sample]}
              headingZh="觸發此 Playbook 的 Prompt"
              headingEn="Prompt to trigger this playbook"
            />

            <VStack gap={4} padding={5} className="pstack-surface-box">
              <HStack justify="between" align="center" wrap="wrap" gap={2}>
                <VStack gap={0}>
                  <Heading level={2}>
                    {locale === "zh" ? "完整執行步驟（上游原文）" : "Full playbook steps"}
                  </Heading>
                  <Text size="2xs" color="secondary" className="pstack-mono">
                    {playbook.sourcePath} · {playbook.lineCount}L · {playbook.wordCount}W
                  </Text>
                </VStack>
                <TabList value={sourceTab} onChange={setSourceTab} size="sm">
                  <Tab value="rendered" label={locale === "zh" ? "排版閱讀" : "Rendered"} />
                  <Tab value="raw" label="Raw MD" />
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
                  title={playbook.sourcePath}
                  hasLineNumbers
                  hasCopyButton
                  isWrapped
                  width="100%"
                  maxHeight={560}
                />
              )}
            </VStack>
          </VStack>

          <VStack as="aside" gap={4} className="pstack-sidebar">
            <VStack gap={3} padding={4} className="pstack-card-editorial">
              <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                {locale === "zh" ? "涉及技能與原則" : "SKILLS & PRINCIPLES"}
              </Text>
              <VStack gap={2}>
                <Text size="xsm" weight="semibold">
                  {locale === "zh" ? "呼叫的子技能" : "Routed skills"}
                </Text>
                <HStack gap={1.5} wrap="wrap">
                  <Token size="sm" href="/skills/poteto-mode" label="/poteto-mode" />
                  {playbook.refs.skills.map((slug) => (
                    <Token key={slug} size="sm" href={`/skills/${slug}`} label={`/${slug}`} />
                  ))}
                </HStack>
              </VStack>
              {playbook.refs.principles.length > 0 ? (
                <>
                  <Divider />
                  <VStack gap={2}>
                    <Text size="xsm" weight="semibold">
                      {locale === "zh" ? "引用的工程原則" : "Cited principles"}
                    </Text>
                    <HStack gap={1.5} wrap="wrap">
                      {playbook.refs.principles.map((slug) => (
                        <Token
                          key={slug}
                          size="sm"
                          color="gray"
                          href={`/principles#${slug}`}
                          label={slug.replace(/^principle-/, "")}
                        />
                      ))}
                    </HStack>
                  </VStack>
                </>
              ) : null}
              <Divider />
              <VStack gap={1.5}>
                <Text size="xsm" weight="semibold">
                  {locale === "zh" ? "觸發關鍵詞" : "Trigger signals"}
                </Text>
                <HStack gap={1} wrap="wrap">
                  {playbook.curated.triggerKeywords.map((kw) => (
                    <Token key={kw} size="sm" label={kw} />
                  ))}
                </HStack>
              </VStack>
            </VStack>

            <ShareCardBox
              path={`/playbooks/${playbook.slug}`}
              title={locale === "zh" ? playbook.curated.titleZh : playbook.title}
              command={`/poteto-mode (${playbook.label})`}
              summary={locale === "zh" ? playbook.curated.summaryZh : playbook.summaryEn}
            />
          </VStack>
        </Stack>
      </VStack>
    </Stack>
  );
}
