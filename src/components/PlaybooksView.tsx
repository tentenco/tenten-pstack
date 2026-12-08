"use client";

import { useMemo, useState } from "react";
import {
  ArrowTopRightOnSquareIcon,
  ArrowUpRightIcon,
  BookmarkIcon,
} from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolidIcon } from "@heroicons/react/24/solid";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import {
  type EnrichedAgent,
  type EnrichedAutomation,
  formatHarnessPrompt,
  interpolatePrompt,
  PLAYBOOK_CATEGORIES,
  type PlaybookCardSummary,
} from "@/domain/pstack";

interface PlaybooksViewProps {
  readonly playbooks: readonly PlaybookCardSummary[];
  readonly agents: readonly EnrichedAgent[];
  readonly automations: readonly EnrichedAutomation[];
}

export function PlaybooksView({ playbooks, agents, automations }: PlaybooksViewProps) {
  const { locale, harness, isSaved, toggleStackItem } = useAppState();
  const [categoryTab, setCategoryTab] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return playbooks.filter((pb) => {
      if (categoryTab !== "all" && pb.curated.category !== categoryTab) {
        return false;
      }
      if (!q) {
        return true;
      }
      const hay = [
        pb.slug,
        pb.title,
        pb.label,
        pb.summaryEn,
        pb.curated.titleZh,
        pb.curated.summaryZh,
        ...pb.curated.triggerKeywords,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [categoryTab, playbooks, query]);

  return (
    <Stack as="section" paddingBlock={10}>
      <VStack gap={8} className="pstack-container">
        <Breadcrumbs variant="supporting" label="Breadcrumb">
          <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
          <BreadcrumbItem href="/">pstack</BreadcrumbItem>
          <BreadcrumbItem>Playbooks</BreadcrumbItem>
        </Breadcrumbs>

        <VStack gap={3} maxWidth={760}>
          <HStack gap={2} align="center">
            <StatusDot variant="error" label="Playbooks" />
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              POTETO-MODE ROUTING · 22 PLAYBOOKS
            </Text>
          </HStack>
          <Heading level={1} type="display-1">
            {locale === "zh" ? "22 套 Playbooks 與子代理" : "22 Playbooks & Subagents"}
          </Heading>
          <Text size="base" color="secondary" as="p">
            {locale === "zh"
              ? "每次呼叫 /poteto-mode 時，它會把你的任務對應到其中一份 Playbook，先把步驟原封不動寫進 Todo 清單，再依序呼叫子技能與工程原則。"
              : "Every /poteto-mode invocation matches your task to one of these playbooks, opens a verbatim todo list, and routes to supporting skills."}
          </Text>
        </VStack>

        <VStack gap={4}>
          <Heading level={2}>
            {locale === "zh"
              ? `依任務類型瀏覽 ${playbooks.length} 套 Playbooks`
              : `Browse the ${playbooks.length} playbooks by task type`}
          </Heading>
          <HStack justify="between" align="center" wrap="wrap" gap={3}>
            <TabList value={categoryTab} onChange={setCategoryTab} size="sm">
              <Tab
                value="all"
                label={locale === "zh" ? `全部 (${playbooks.length})` : `All (${playbooks.length})`}
              />
              {PLAYBOOK_CATEGORIES.map((cat) => (
                <Tab
                  key={cat.id}
                  value={cat.id}
                  label={locale === "zh" ? cat.labelZh : cat.labelEn}
                />
              ))}
            </TabList>
            <Stack width={320} maxWidth="100%">
              <TextInput
                label={locale === "zh" ? "搜尋 Playbook" : "Search playbooks"}
                isLabelHidden
                value={query}
                onChange={setQuery}
                placeholder={locale === "zh" ? "搜尋 bug、pr、perf、overnight..." : "Filter playbooks..."}
                size="sm"
                inputMode="search"
              />
            </Stack>
          </HStack>

          <Stack className="pstack-cards-3">
            {filtered.map((pb) => {
              const stackKey = `pb:${pb.slug}`;
              const saved = isSaved(stackKey);
              const body = interpolatePrompt(
                pb.curated.sample.template,
                {},
                pb.curated.sample.variables,
              );
              const prompt = formatHarnessPrompt({
                commandSlug: "poteto-mode",
                body,
                target: harness,
                sourcePath: pb.sourcePath,
              });
              const cat = PLAYBOOK_CATEGORIES.find((c) => c.id === pb.curated.category);

              return (
                <VStack key={pb.slug} as="article" padding={5} gap={3} className="pstack-card-editorial">
                  <HStack justify="between" align="center" gap={2}>
                    <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                      {cat ? (locale === "zh" ? cat.labelZh : cat.labelEn) : pb.curated.category}
                    </Text>
                    <HStack gap={1.5} align="center">
                      {pb.curated.usedInThisBuild ? (
                        <Token
                          size="sm"
                          color="red"
                          label={locale === "zh" ? "本站使用" : "Used here"}
                        />
                      ) : null}
                      <Text size="2xs" color="secondary" className="pstack-mono">
                        {pb.stepCount > 0 ? `${pb.stepCount} steps` : `${pb.lineCount}L`}
                      </Text>
                      <IconButton
                        label={saved ? `Remove ${pb.slug}` : `Save ${pb.slug}`}
                        icon={
                          <Icon
                            icon={saved ? BookmarkSolidIcon : BookmarkIcon}
                            size="sm"
                            color={saved ? "accent" : "secondary"}
                          />
                        }
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleStackItem(stackKey)}
                      />
                    </HStack>
                  </HStack>

                  <VStack gap={1.5} className="pstack-card-grow">
                    <Link href={`/playbooks/${pb.slug}`} color="primary">
                      <Text size="2xs" color="accent" weight="semibold" className="pstack-mono">
                        playbooks/{pb.slug}.md
                      </Text>
                    </Link>
                    <Link href={`/playbooks/${pb.slug}`} color="primary">
                      <Heading level={3}>
                        {locale === "zh" ? pb.curated.titleZh : pb.title}
                      </Heading>
                    </Link>
                    <Text size="sm" color="secondary" as="p" className="pstack-card-copy-clamp">
                      {locale === "zh" ? pb.curated.summaryZh : pb.summaryEn}
                    </Text>
                  </VStack>

                  <HStack gap={1} wrap="wrap">
                    {pb.refs.skills.slice(0, 3).map((s) => (
                      <Token key={s} size="sm" href={`/skills/${s}`} label={`/${s}`} />
                    ))}
                    {pb.refs.skills.length > 3 ? (
                      <Text size="2xs" color="secondary" className="pstack-mono">
                        +{pb.refs.skills.length - 3}
                      </Text>
                    ) : null}
                  </HStack>

                  <Divider />

                  <HStack justify="between" align="center" gap={2}>
                    <Button
                      label={locale === "zh" ? "看步驟與範例" : "Steps & prompt"}
                      variant="ghost"
                      size="sm"
                      href={`/playbooks/${pb.slug}`}
                      endContent={<Icon icon={ArrowUpRightIcon} size="xsm" />}
                    />
                    <CopyButton
                      text={prompt}
                      labelZh="複製 Prompt"
                      labelEn="Copy prompt"
                      variant="secondary"
                      size="sm"
                    />
                  </HStack>
                </VStack>
              );
            })}
          </Stack>
        </VStack>

        <Divider />

        <VStack gap={5} id="subagents">
          <VStack gap={1}>
            <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
              BUNDLED SUBAGENTS
            </Text>
            <Heading level={2}>
              {locale === "zh" ? "2 個專屬 Subagents" : "2 Dedicated Subagents"}
            </Heading>
          </VStack>
          <Stack className="pstack-cards-2">
            {agents.map((agent) => {
              const sampleBody = interpolatePrompt(
                agent.curated.sample.template,
                {},
                agent.curated.sample.variables,
              );
              const cmd =
                agent.slug === "comment-sicko" ? "no-comments" : "poteto-mode";
              const prompt = formatHarnessPrompt({
                commandSlug: cmd,
                body: sampleBody,
                target: harness,
                sourcePath: agent.sourcePath,
              });
              return (
                <VStack key={agent.slug} gap={3} padding={5} className="pstack-card-editorial">
                  <HStack justify="between" align="center" wrap="wrap" gap={2}>
                    <Text size="xsm" color="accent" weight="semibold" className="pstack-mono">
                      subagent_type: &quot;{agent.slug}&quot;
                    </Text>
                    <Token size="sm" label={`Claude: ${agent.curated.claudeName}`} />
                  </HStack>
                  <Heading level={3}>
                    {locale === "zh" ? agent.curated.titleZh : agent.name}
                  </Heading>
                  <Text size="sm" color="secondary" as="p">
                    {locale === "zh" ? agent.curated.summaryZh : agent.description}
                  </Text>
                  <HStack gap={2} wrap="wrap">
                    <Token
                      size="sm"
                      label={locale === "zh" ? agent.curated.roleZh : agent.curated.roleEn}
                    />
                    {agent.model ? (
                      <Token size="sm" color="gray" label={`model: ${agent.model}`} />
                    ) : null}
                    {agent.isBackground ? (
                      <Token size="sm" color="blue" label="is_background: true" />
                    ) : null}
                  </HStack>
                  <pre className="pstack-prompt-preview">{prompt}</pre>
                  <HStack justify="between" align="center">
                    <Button
                      label="GitHub"
                      variant="ghost"
                      size="sm"
                      href={agent.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      endContent={<Icon icon={ArrowTopRightOnSquareIcon} size="xsm" />}
                    />
                    <CopyButton
                      text={prompt}
                      labelZh="複製呼叫範例"
                      labelEn="Copy prompt"
                      variant="secondary"
                      size="sm"
                    />
                  </HStack>
                </VStack>
              );
            })}
          </Stack>
        </VStack>

        <Divider />

        <VStack gap={4} id="automations">
          <VStack gap={1}>
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              DORMANT AUTOMATION PACK · CURSOR-ONLY
            </Text>
            <Heading level={2}>
              {locale === "zh" ? "Benny 自動化套件" : "Benny Automation Pack"}
            </Heading>
          </VStack>
          {automations.map((auto) => {
            const sampleText = interpolatePrompt(
              auto.curated.sample.template,
              {},
              auto.curated.sample.variables,
            );
            return (
              <VStack key={auto.slug} gap={4} padding={6} className="pstack-surface-box">
                <HStack justify="between" align="center" wrap="wrap" gap={2}>
                  <Heading level={3}>
                    {locale === "zh" ? auto.curated.titleZh : auto.name}
                  </Heading>
                  <HStack gap={2}>
                    <Token size="sm" color="red" label="Cursor Automations only" />
                    <Token size="sm" label={`${auto.fileCount} files`} />
                  </HStack>
                </HStack>
                <Text size="sm" color="secondary" as="p">
                  {locale === "zh" ? auto.curated.summaryZh : auto.description}
                </Text>
                <List density="compact" listStyle="decimal">
                  {(locale === "zh"
                    ? auto.curated.setupStepsZh
                    : auto.curated.setupStepsEn
                  ).map((step, i) => (
                    <ListItem key={i} itemKey={i} label={<Text size="sm">{step}</Text>} />
                  ))}
                </List>
                <HStack justify="between" align="center" gap={3} wrap="wrap">
                  <pre className="pstack-prompt-preview pstack-card-grow">{sampleText}</pre>
                  <HStack gap={2}>
                    <CopyButton
                      text={sampleText}
                      labelZh="複製安裝 Prompt"
                      labelEn="Copy setup prompt"
                      variant="primary"
                      size="sm"
                    />
                    <Button
                      label="GitHub"
                      variant="secondary"
                      size="sm"
                      href={auto.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      endContent={<Icon icon={ArrowTopRightOnSquareIcon} size="xsm" />}
                    />
                  </HStack>
                </HStack>
              </VStack>
            );
          })}
        </VStack>
      </VStack>
    </Stack>
  );
}
