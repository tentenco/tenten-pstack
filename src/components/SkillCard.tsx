"use client";

import {
  ArrowUpRightIcon,
  BookmarkIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolidIcon } from "@heroicons/react/24/solid";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Link } from "@astryxdesign/core/Link";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import {
  formatHarnessPrompt,
  interpolatePrompt,
  SKILL_CATEGORIES,
  type SkillCardSummary,
} from "@/domain/pstack";

interface SkillCardProps {
  readonly skill: SkillCardSummary;
  readonly indexLabel?: string;
}

export function SkillCard({ skill, indexLabel }: SkillCardProps) {
  const { locale, harness, isSaved, toggleStackItem } = useAppState();
  const saved = isSaved(skill.slug);

  const categoryMeta = SKILL_CATEGORIES.find((c) => c.id === skill.curated.category);
  const firstSample = skill.curated.samples[0];
  const defaultBody = interpolatePrompt(firstSample.template, {}, firstSample.variables);
  const quickPrompt = formatHarnessPrompt({
    commandSlug: skill.slug,
    body: defaultBody,
    target: harness,
    sourcePath: skill.sourcePath,
  });

  const displayCommand =
    harness === "claude-code" ? skill.claudeCommand : skill.slashCommand;
  const refTotal =
    skill.referencedBy.skills.length + skill.referencedBy.playbooks.length;

  return (
    <VStack as="article" padding={5} gap={3} className="pstack-card-editorial">
      <HStack justify="between" align="center" gap={2}>
        <HStack gap={1.5} align="center">
          {indexLabel ? (
            <Text size="2xs" color="accent" weight="semibold" className="pstack-mono">
              {indexLabel}
            </Text>
          ) : null}
          <Text size="2xs" color="secondary" weight="medium" className="pstack-eyebrow">
            {categoryMeta
              ? locale === "zh"
                ? categoryMeta.labelZh
                : categoryMeta.labelEn
              : skill.curated.category}
          </Text>
        </HStack>
        <HStack gap={1.5} align="center">
          <Text size="2xs" color="secondary" className="pstack-mono">
            {skill.lineCount}L · ~{skill.estTokens}t
          </Text>
          <IconButton
            label={
              saved
                ? locale === "zh"
                  ? `從 Stack 移除 ${skill.slug}`
                  : `Remove ${skill.slug} from stack`
                : locale === "zh"
                  ? `收藏 ${skill.slug} 到 Stack`
                  : `Save ${skill.slug} to stack`
            }
            icon={
              <Icon
                icon={saved ? BookmarkSolidIcon : BookmarkIcon}
                size="sm"
                color={saved ? "accent" : "secondary"}
              />
            }
            variant="ghost"
            size="sm"
            onClick={() => toggleStackItem(skill.slug)}
          />
        </HStack>
      </HStack>

      <VStack gap={1.5} className="pstack-card-grow">
        <Link href={`/skills/${skill.slug}`} color="primary">
          <VStack gap={1.5}>
            <Text size="xsm" weight="semibold" color="accent" className="pstack-mono">
              {displayCommand}
            </Text>
            <Heading level={3}>
              {locale === "zh" ? skill.curated.titleZh : skill.name}
            </Heading>
          </VStack>
        </Link>
        <Text
          size="sm"
          color="secondary"
          as="p"
          className="pstack-card-copy-clamp"
        >
          {locale === "zh" ? skill.curated.taglineZh : skill.curated.taglineEn}
        </Text>
      </VStack>

      <HStack gap={1.5} wrap="wrap" align="center">
        {skill.curated.autoRoutedByPotetoMode ? (
          <HStack gap={1} align="center">
            <StatusDot variant="success" label="Auto-routed" />
            <Text size="2xs" color="secondary">
              {locale === "zh" ? "/poteto-mode 會呼叫" : "Called by /poteto-mode"}
            </Text>
          </HStack>
        ) : (
          <HStack gap={1} align="center">
            <StatusDot variant="neutral" label="Direct slash" />
            <Text size="2xs" color="secondary">
              {locale === "zh" ? "手動輸入指令" : "Typed by you"}
            </Text>
          </HStack>
        )}
        {skill.curated.multiModel ? (
          <Token size="sm" label={locale === "zh" ? "多模型" : "Multi-model"} />
        ) : null}
        {refTotal > 0 ? (
          <Text size="2xs" color="secondary" className="pstack-mono">
            · {refTotal} {locale === "zh" ? "引用" : "refs"}
          </Text>
        ) : null}
        <Text size="2xs" color="secondary" className="pstack-mono">
          · {skill.curated.sampleCount}{" "}
          {locale === "zh" ? "範例" : skill.curated.sampleCount > 1 ? "prompts" : "prompt"}
        </Text>
      </HStack>

      <Divider />

      <HStack justify="between" align="center" gap={2}>
        <Button
          label={locale === "zh" ? `${skill.slashCommand} 用法` : `${skill.slashCommand} usage`}
          variant="ghost"
          size="sm"
          href={`/skills/${skill.slug}`}
          endContent={<Icon icon={ArrowUpRightIcon} size="xsm" />}
        />
        <CopyButton
          text={quickPrompt}
          labelZh="複製 Prompt"
          labelEn="Copy prompt"
          copiedZh="已複製"
          copiedEn="Copied"
          variant="secondary"
          size="sm"
          toastText={
            locale === "zh"
              ? `已複製 ${displayCommand} 範例 Prompt`
              : `Copied ${displayCommand} prompt`
          }
        />
      </HStack>

      {saved ? (
        <HStack gap={1} align="center">
          <Icon icon={CheckIcon} size="xsm" color="accent" />
          <Text size="2xs" color="accent">
            {locale === "zh" ? "已在我的 Stack" : "In My Stack"}
          </Text>
        </HStack>
      ) : null}
    </VStack>
  );
}
