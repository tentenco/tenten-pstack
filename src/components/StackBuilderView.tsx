"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownTrayIcon,
  ArrowTopRightOnSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { Banner } from "@astryxdesign/core/Banner";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import { STARTER_STACKS } from "@/data/benchmarks-and-experiment";
import { useQueryParam } from "@/lib/useQueryParam";
import {
  decodeStackParam,
  encodeStackParam,
  type EnrichedPlaybook,
  type EnrichedPrinciple,
  type EnrichedSkill,
  formatStackExport,
  HarnessTargetSchema,
  OFFICIAL_SITE_URL,
} from "@/domain/pstack";

interface StackBuilderViewProps {
  readonly skills: readonly EnrichedSkill[];
  readonly principles: readonly EnrichedPrinciple[];
  readonly playbooks: readonly EnrichedPlaybook[];
}

export function StackBuilderView({
  skills,
  principles,
  playbooks,
}: StackBuilderViewProps) {
  const stackParam = useQueryParam("stack");
  const { locale, harness, setHarness, savedStack, toggleStackItem, replaceStack, clearStack, showToast } =
    useAppState();
  const [filter, setFilter] = useState("");
  const [importedBannerCount, setImportedBannerCount] = useState<number | null>(null);
  const appliedParamRef = useRef<string | null>(null);

  const validSlugs = useMemo(
    () =>
      new Set<string>([
        ...skills.map((s) => s.slug),
        ...principles.map((p) => p.slug),
        ...playbooks.map((b) => `pb:${b.slug}`),
      ]),
    [playbooks, principles, skills],
  );

  useEffect(() => {
    const raw = stackParam;
    if (!raw || appliedParamRef.current === raw) {
      return;
    }
    const decoded = decodeStackParam(raw, validSlugs);
    if (decoded.length > 0) {
      appliedParamRef.current = raw;
      replaceStack(decoded);
      setImportedBannerCount(decoded.length);
    }
  }, [replaceStack, stackParam, validSlugs]);

  const allItems = useMemo(
    () => [
      ...skills.map((s) => ({
        key: s.slug,
        slug: s.slug,
        kind: "skill" as const,
        titleZh: s.curated.titleZh,
        titleEn: s.name,
        summaryZh: s.curated.taglineZh,
        summaryEn: s.curated.taglineEn,
        command: harness === "claude-code" ? s.claudeCommand : s.slashCommand,
        sourcePath: s.sourcePath,
        charCount: s.charCount,
        estTokens: s.estTokens,
      })),
      ...playbooks.map((b) => ({
        key: `pb:${b.slug}`,
        slug: b.slug,
        kind: "playbook" as const,
        titleZh: b.curated.titleZh,
        titleEn: b.title,
        summaryZh: b.curated.summaryZh,
        summaryEn: b.summaryEn,
        command: `pb:${b.slug}`,
        sourcePath: b.sourcePath,
        charCount: b.charCount,
        estTokens: b.estTokens,
      })),
      ...principles.map((p) => ({
        key: p.slug,
        slug: p.slug,
        kind: "principle" as const,
        titleZh: p.curated.titleZh,
        titleEn: p.title,
        summaryZh: p.curated.ruleZh,
        summaryEn: p.ruleEn,
        command: p.shortName,
        sourcePath: p.sourcePath,
        charCount: p.charCount,
        estTokens: p.estTokens,
      })),
    ],
    [harness, playbooks, principles, skills],
  );

  const itemMap = useMemo(() => new Map(allItems.map((i) => [i.key, i])), [allItems]);

  const selectedItems = useMemo(
    () =>
      savedStack
        .map((k) => itemMap.get(k))
        .filter((i): i is (typeof allItems)[number] => i !== undefined),
    [itemMap, savedStack],
  );

  const selectedTotalChars = useMemo(
    () => selectedItems.reduce((sum, i) => sum + i.charCount, 0),
    [selectedItems],
  );
  const selectedTotalTokens = useMemo(
    () => selectedItems.reduce((sum, i) => sum + i.estTokens, 0),
    [selectedItems],
  );

  const filteredPickerSkills = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) {
      return skills;
    }
    return skills.filter((s) =>
      `${s.slug} ${s.curated.titleZh} ${s.curated.taglineZh} ${s.curated.taglineEn}`
        .toLowerCase()
        .includes(q),
    );
  }, [filter, skills]);

  const shareParam = encodeStackParam(selectedItems.map((i) => i.key));
  const shareUrl = shareParam
    ? `${OFFICIAL_SITE_URL}/stack?stack=${shareParam}`
    : `${OFFICIAL_SITE_URL}/stack`;

  const markdownBundle = useMemo(
    () =>
      formatStackExport({
        items: selectedItems.map((i) => ({
          slug: i.slug,
          title: locale === "zh" ? i.titleZh : i.titleEn,
          summary: locale === "zh" ? i.summaryZh : i.summaryEn,
          sourcePath: i.sourcePath,
          kind: i.kind,
        })),
        target: harness,
        locale,
        shareUrl,
      }),
    [harness, locale, selectedItems, shareUrl],
  );

  const sharePost =
    locale === "zh"
      ? `我目前日常用的 ${selectedItems.length} 個 pstack 技能組合（${selectedItems
          .slice(0, 5)
          .map((i) => i.command)
          .join(" ")}）：\n\n免登入直接開啟並一鍵複製：\n${shareUrl}`
      : `My daily pstack loadout (${selectedItems.length} items: ${selectedItems
          .slice(0, 5)
          .map((i) => i.command)
          .join(" ")}):\n\nOpen and copy directly:\n${shareUrl}`;

  const handleDownload = () => {
    const blob = new Blob([markdownBundle], { type: "text/markdown;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = "my-pstack-loadout.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
    showToast(locale === "zh" ? "已下載 my-pstack-loadout.md" : "Downloaded my-pstack-loadout.md");
  };

  return (
    <Stack as="section" paddingBlock={10}>
      <VStack gap={8} className="pstack-container">
        <Breadcrumbs variant="supporting" label="Breadcrumb">
          <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
          <BreadcrumbItem href="/">pstack</BreadcrumbItem>
          <BreadcrumbItem>{locale === "zh" ? "我的 Stack" : "Stack Builder"}</BreadcrumbItem>
        </Breadcrumbs>

        <VStack gap={3} maxWidth={780}>
          <HStack gap={2} align="center">
            <StatusDot variant="error" label="Stack builder" />
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              ZERO-LOGIN SHAREABLE LOADOUT
            </Text>
          </HStack>
          <Heading level={1} type="display-1">
            {locale === "zh" ? "打造並分享你的 pstack 組合" : "Build & share your pstack loadout"}
          </Heading>
          <Text size="base" color="secondary" as="p">
            {locale === "zh"
              ? "不用註冊帳號。勾選你常用的技能、Playbook 或原則，系統會直接把清單編碼進網址 ?stack=...，一鍵複製 Markdown、AGENTS.md 片段，或分享給團隊與社群。"
              : "No account required. Pick your daily skills, playbooks, and principles to generate a shareable ?stack= URL, export Markdown, or paste straight into AGENTS.md."}
          </Text>
        </VStack>

        {importedBannerCount !== null ? (
          <Banner
            status="success"
            title={
              locale === "zh"
                ? `已從分享網址載入 ${importedBannerCount} 項技能組合`
                : `Loaded ${importedBannerCount} items from shared URL`
            }
            description={
              locale === "zh"
                ? "你可以繼續微調勾選項目，並產生新的分享連結。"
                : "Adjust any item below to produce your own link."
            }
          />
        ) : null}

        <VStack gap={3}>
          <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
            {locale === "zh" ? "5 組官方場景預設組合" : "5 STARTER PRESETS"}
          </Text>
          <Stack className="pstack-cards-3">
            {STARTER_STACKS.map((preset) => (
              <VStack key={preset.id} gap={3} padding={4} className="pstack-card-editorial">
                <HStack justify="between" align="center">
                  <Text size="2xs" color="secondary">
                    {locale === "zh" ? preset.audienceZh : preset.audienceEn}
                  </Text>
                  <Token size="sm" label={`${preset.slugs.length}`} />
                </HStack>
                <Heading level={3}>
                  {locale === "zh" ? preset.nameZh : preset.nameEn}
                </Heading>
                <Text size="xsm" color="secondary" as="p" className="pstack-card-grow">
                  {locale === "zh" ? preset.summaryZh : preset.summaryEn}
                </Text>
                <HStack gap={1} wrap="wrap">
                  {preset.slugs.map((s) => (
                    <Token key={s} size="sm" label={`/${s}`} />
                  ))}
                </HStack>
                <Button
                  label={locale === "zh" ? "套用這組 Stack" : "Apply preset"}
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    replaceStack(preset.slugs);
                    showToast(
                      locale === "zh"
                        ? `已套用「${preset.nameZh}」`
                        : `Applied ${preset.nameEn}`,
                    );
                  }}
                />
              </VStack>
            ))}
          </Stack>
        </VStack>

        <Divider />

        <Stack className="pstack-detail-grid">
          <VStack gap={4}>
            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <Heading level={2}>
                {locale === "zh" ? "勾選工作流技能 (36)" : "Pick workflow skills (36)"}
              </Heading>
              <Stack width={260} maxWidth="100%">
                <TextInput
                  label={locale === "zh" ? "篩選技能" : "Filter skills"}
                  isLabelHidden
                  value={filter}
                  onChange={setFilter}
                  placeholder={locale === "zh" ? "快速篩選..." : "Filter..."}
                  size="sm"
                  inputMode="search"
                />
              </Stack>
            </HStack>
            <Stack className="pstack-cards-2">
              {filteredPickerSkills.map((skill) => {
                const checked = savedStack.includes(skill.slug);
                return (
                  <HStack
                    key={skill.slug}
                    padding={3}
                    gap={2}
                    align="start"
                    className={checked ? "pstack-surface-box" : "pstack-muted-box"}
                  >
                    <CheckboxInput
                      label={`${skill.slashCommand} · ${
                        locale === "zh" ? skill.curated.titleZh : skill.name
                      }`}
                      description={
                        locale === "zh" ? skill.curated.taglineZh : skill.curated.taglineEn
                      }
                      value={checked}
                      onChange={() => toggleStackItem(skill.slug)}
                      size="sm"
                    />
                  </HStack>
                );
              })}
            </Stack>
          </VStack>

          <VStack as="aside" gap={4} className="pstack-sidebar">
            <VStack gap={4} padding={5} className="pstack-surface-box">
              <HStack justify="between" align="center" wrap="wrap" gap={2}>
                <VStack gap={0}>
                  <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                    YOUR EXPORT
                  </Text>
                  <Heading level={2}>
                    {locale === "zh"
                      ? `已選 ${selectedItems.length} 項`
                      : `${selectedItems.length} selected`}
                  </Heading>
                  {selectedItems.length > 0 ? (
                    <Text size="2xs" color="secondary" className="pstack-mono">
                      {locale === "zh"
                        ? `全載入合計 ${selectedTotalChars.toLocaleString()} chars · ~${selectedTotalTokens.toLocaleString()} tok（按需讀入）`
                        : `Combined ${selectedTotalChars.toLocaleString()} chars · ~${selectedTotalTokens.toLocaleString()} tok (loaded on demand)`}
                    </Text>
                  ) : null}
                </VStack>
                {selectedItems.length > 0 ? (
                  <Button
                    label={locale === "zh" ? "清空" : "Clear"}
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={TrashIcon} size="xsm" />}
                    onClick={clearStack}
                  />
                ) : null}
              </HStack>

              <SegmentedControl
                label={locale === "zh" ? "匯出語法" : "Export syntax"}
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
                <SegmentedControlItem value="universal" label="AGENTS.md" />
              </SegmentedControl>

              {selectedItems.length === 0 ? (
                <EmptyState
                  title={locale === "zh" ? "請至少勾選 1 項" : "Select at least 1 item"}
                  description={
                    locale === "zh"
                      ? "從左側勾選或點擊上方預設組合。"
                      : "Pick skills on the left or choose a preset above."
                  }
                />
              ) : (
                <>
                  <HStack gap={1.5} wrap="wrap">
                    {selectedItems.map((item) => (
                      <Token key={item.key} size="sm" label={item.command} />
                    ))}
                  </HStack>

                  <HStack gap={2} wrap="wrap">
                    <CopyButton
                      text={shareUrl}
                      labelZh="複製分享網址"
                      labelEn="Copy share URL"
                      variant="primary"
                      size="sm"
                    />
                    <CopyButton
                      text={markdownBundle}
                      labelZh="複製 Markdown"
                      labelEn="Copy Markdown"
                      variant="secondary"
                      size="sm"
                    />
                    <Button
                      label=".md"
                      variant="secondary"
                      size="sm"
                      icon={<Icon icon={ArrowDownTrayIcon} size="xsm" />}
                      onClick={handleDownload}
                    />
                  </HStack>

                  <HStack gap={2} wrap="wrap">
                    <CopyButton
                      text={sharePost}
                      labelZh="複製社群貼文"
                      labelEn="Copy share post"
                      variant="ghost"
                      size="sm"
                    />
                    <Button
                      label={locale === "zh" ? "發到 X" : "Post on X"}
                      variant="ghost"
                      size="sm"
                      href={`https://x.com/intent/tweet?text=${encodeURIComponent(sharePost)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      endContent={<Icon icon={ArrowTopRightOnSquareIcon} size="xsm" />}
                    />
                  </HStack>

                  <CodeBlock
                    code={markdownBundle}
                    language="markdown"
                    title="my-pstack-loadout.md"
                    hasCopyButton
                    isWrapped
                    width="100%"
                    maxHeight={340}
                  />
                </>
              )}
            </VStack>
          </VStack>
        </Stack>
      </VStack>
    </Stack>
  );
}
