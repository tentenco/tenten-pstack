"use client";

import { useMemo, useState } from "react";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import {
  formatHarnessPrompt,
  HarnessTargetSchema,
  interpolatePrompt,
  type PromptSample,
} from "@/domain/pstack";

interface PromptWorkbenchProps {
  readonly commandSlug: string;
  readonly sourcePath: string;
  readonly samples: readonly PromptSample[];
  readonly headingZh?: string;
  readonly headingEn?: string;
}

export function PromptWorkbench({
  commandSlug,
  sourcePath,
  samples,
  headingZh = "互動 Prompt 工作台",
  headingEn = "Interactive prompt workbench",
}: PromptWorkbenchProps) {
  const { locale, harness, setHarness } = useAppState();
  const firstSample = samples[0];
  const [activeId, setActiveId] = useState<string>(firstSample?.id ?? "default");
  const [valuesBySample, setValuesBySample] = useState<Record<string, Record<string, string>>>({});

  const activeSample = samples.find((s) => s.id === activeId) ?? firstSample;

  const currentValues = useMemo(
    () => (activeSample ? valuesBySample[activeSample.id] ?? {} : {}),
    [activeSample, valuesBySample],
  );

  const interpolatedBody = useMemo(() => {
    if (!activeSample) {
      return "";
    }
    return interpolatePrompt(activeSample.template, currentValues, activeSample.variables);
  }, [activeSample, currentValues]);

  const formattedPrompt = useMemo(
    () =>
      formatHarnessPrompt({
        commandSlug,
        body: interpolatedBody,
        target: harness,
        sourcePath,
      }),
    [commandSlug, harness, interpolatedBody, sourcePath],
  );

  if (!activeSample) {
    return null;
  }

  const handleFieldChange = (key: string, nextValue: string) => {
    setValuesBySample((prev) => ({
      ...prev,
      [activeSample.id]: {
        ...(prev[activeSample.id] ?? {}),
        [key]: nextValue,
      },
    }));
  };

  const handleReset = () => {
    setValuesBySample((prev) => ({
      ...prev,
      [activeSample.id]: {},
    }));
  };

  const handleHarnessChange = (next: string) => {
    const parsed = HarnessTargetSchema.safeParse(next);
    if (parsed.success) {
      setHarness(parsed.data);
    }
  };

  const hasCustomValues = Object.values(currentValues).some((v) => v.trim().length > 0);

  return (
    <VStack gap={4} padding={5} className="pstack-surface-box">
      <HStack justify="between" align="center" wrap="wrap" gap={3}>
        <VStack gap={0.5}>
          <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
            {locale === "zh" ? "COPY-READY PROMPT" : "COPY-READY PROMPT"}
          </Text>
          <Heading level={2}>{locale === "zh" ? headingZh : headingEn}</Heading>
        </VStack>
        <SegmentedControl
          label={locale === "zh" ? "選擇 Agent 工具語法" : "Select target agent harness"}
          value={harness}
          onChange={handleHarnessChange}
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

      {samples.length > 1 ? (
        <TabList value={activeSample.id} onChange={setActiveId} size="sm">
          {samples.map((sample, index) => (
            <Tab
              key={sample.id}
              value={sample.id}
              label={`${String(index + 1).padStart(2, "0")} · ${locale === "zh" ? sample.titleZh : sample.titleEn}`}
            />
          ))}
        </TabList>
      ) : null}

      <VStack gap={1} className="pstack-red-rule">
        <Text size="sm" weight="semibold" color="primary">
          {locale === "zh" ? activeSample.titleZh : activeSample.titleEn}
        </Text>
        <Text size="sm" color="secondary" as="p">
          {locale === "zh" ? activeSample.scenarioZh : activeSample.scenarioEn}
        </Text>
      </VStack>

      {activeSample.variables.length > 0 ? (
        <VStack gap={3}>
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <Text size="xsm" color="secondary" weight="medium">
              {locale === "zh"
                ? "填入你的專案脈絡（留空將使用預設範例值）"
                : "Customize placeholders (leave blank to keep defaults)"}
            </Text>
            {hasCustomValues ? (
              <Button
                label={locale === "zh" ? "重設預設值" : "Reset defaults"}
                variant="ghost"
                size="sm"
                icon={<Icon icon={ArrowPathIcon} size="sm" />}
                onClick={handleReset}
              />
            ) : null}
          </HStack>
          <VStack gap={3} className={activeSample.variables.length >= 2 ? "pstack-cards-2" : undefined}>
            {activeSample.variables.map((variable) => (
              <TextInput
                key={variable.key}
                label={locale === "zh" ? variable.labelZh : variable.labelEn}
                value={currentValues[variable.key] ?? ""}
                onChange={(val) => handleFieldChange(variable.key, val)}
                placeholder={
                  locale === "zh" ? variable.placeholderZh : variable.placeholderEn
                }
                size="md"
              />
            ))}
          </VStack>
        </VStack>
      ) : null}

      <VStack gap={2}>
        <HStack justify="between" align="center" wrap="wrap" gap={2}>
          <HStack gap={1.5} align="center" wrap="wrap">
            <Token
              size="sm"
              label={
                harness === "cursor"
                  ? `/${commandSlug}`
                  : harness === "claude-code"
                    ? `/pstack:${commandSlug}`
                    : sourcePath
              }
            />
            <Text size="2xs" color="secondary">
              {harness === "cursor"
                ? locale === "zh"
                  ? "Cursor 選單輸入 / 附加技能"
                  : "Pick from / menu in Cursor"
                : harness === "claude-code"
                  ? locale === "zh"
                    ? "Claude Code plugin 前綴語法"
                    : "Claude Code plugin prefix"
                  : locale === "zh"
                    ? "適用 Codex、Antigravity、GrabBot"
                    : "Works in Codex, Antigravity, GrabBot"}
            </Text>
          </HStack>
          <HStack gap={2}>
            <CopyButton
              text={interpolatedBody}
              labelZh="僅複製內文"
              labelEn="Body only"
              variant="ghost"
              size="sm"
            />
            <CopyButton
              text={formattedPrompt}
              labelZh="複製完整 Prompt"
              labelEn="Copy full prompt"
              variant="primary"
              size="sm"
            />
          </HStack>
        </HStack>

        <pre className="pstack-prompt-preview">{formattedPrompt}</pre>
      </VStack>

      <Divider />

      <VStack gap={1.5}>
        <Text size="xsm" weight="semibold" color="primary">
          {locale === "zh" ? "預期 Agent 產出" : "Expected output"}
        </Text>
        <Text size="sm" color="secondary" as="p">
          {locale === "zh" ? activeSample.expectedOutputZh : activeSample.expectedOutputEn}
        </Text>
        {(locale === "zh" ? activeSample.noteZh : activeSample.noteEn) ? (
          <Text size="xsm" color="secondary" as="p">
            {locale === "zh" ? `提示：${activeSample.noteZh}` : `Note: ${activeSample.noteEn}`}
          </Text>
        ) : null}
      </VStack>
    </VStack>
  );
}
