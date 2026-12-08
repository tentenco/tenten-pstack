"use client";

import { useMemo, useState } from "react";
import { ArrowTopRightOnSquareIcon, BookmarkIcon } from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolidIcon } from "@heroicons/react/24/solid";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import {
  formatHarnessPrompt,
  PRINCIPLE_GROUPS,
  type PrincipleCardSummary,
} from "@/domain/pstack";

export function PrinciplesView({
  principles,
}: {
  readonly principles: readonly PrincipleCardSummary[];
}) {
  const { locale, harness, isSaved, toggleStackItem } = useAppState();
  const [groupTab, setGroupTab] = useState("all");
  const [onlyUsedHere, setOnlyUsedHere] = useState(false);

  const visibleGroups = useMemo(
    () =>
      PRINCIPLE_GROUPS.filter((g) => groupTab === "all" || g.id === groupTab).map((g) => ({
        group: g,
        items: principles.filter(
          (p) => p.group === g.id && (!onlyUsedHere || p.curated.usedInThisBuild === true),
        ),
      })),
    [groupTab, onlyUsedHere, principles],
  );

  const usedCount = useMemo(
    () => principles.filter((p) => p.curated.usedInThisBuild).length,
    [principles],
  );

  return (
    <Stack as="section" paddingBlock={10}>
      <VStack gap={8} className="pstack-container">
        <Breadcrumbs variant="supporting" label="Breadcrumb">
          <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
          <BreadcrumbItem href="/">pstack</BreadcrumbItem>
          <BreadcrumbItem>{locale === "zh" ? "24 原則" : "Principles"}</BreadcrumbItem>
        </Breadcrumbs>

        <VStack gap={3} maxWidth={780}>
          <HStack gap={2} align="center">
            <StatusDot variant="error" label="Principles" />
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              INLINE INDEX · 24 LEAF SKILLS
            </Text>
          </HStack>
          <Heading level={1} type="display-1">
            {locale === "zh" ? "24 項底層工程原則" : "24 Engineering principles"}
          </Heading>
          <Text size="base" color="secondary" as="p">
            {locale === "zh"
              ? "每一條原則都是獨立的短篇 SKILL.md（10–20 行），poteto-mode 規定「引用哪條原則，就必須先把那一份全文讀完」。下方附上反模式對照、實際引用次數，以及可直接貼給 Agent 的提醒 Prompt。"
              : "Twenty-four compact standalone leaf skills. poteto-mode requires reading the leaf SKILL.md in full before citing any principle. Includes anti-pattern comparisons, reference counts, and copyable prompts."}
          </Text>
        </VStack>

        <HStack justify="between" align="center" wrap="wrap" gap={3}>
          <TabList value={groupTab} onChange={setGroupTab} size="sm">
            <Tab
              value="all"
              label={locale === "zh" ? `全部 (${principles.length})` : `All (${principles.length})`}
            />
            {PRINCIPLE_GROUPS.map((g) => {
              const count = principles.filter((p) => p.group === g.id).length;
              return (
                <Tab
                  key={g.id}
                  value={g.id}
                  label={`${locale === "zh" ? g.labelZh : g.labelEn} (${count})`}
                />
              );
            })}
          </TabList>
          <CheckboxInput
            label={
              locale === "zh"
                ? `僅顯示本站建置實際套用 (${usedCount})`
                : `Used in building this site (${usedCount})`
            }
            value={onlyUsedHere}
            onChange={setOnlyUsedHere}
            size="sm"
          />
        </HStack>

        <VStack gap={10}>
          {visibleGroups
            .filter((entry) => entry.items.length > 0)
            .map(({ group, items }) => (
              <VStack key={group.id} gap={4}>
                <Divider />
                <HStack justify="between" align="end" wrap="wrap" gap={2}>
                  <VStack gap={1}>
                    <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                      {group.labelEn}
                    </Text>
                    <Heading level={2}>
                      {locale === "zh" ? group.labelZh : group.labelEn}
                    </Heading>
                    <Text size="sm" color="secondary">
                      {locale === "zh" ? group.descZh : group.descEn}
                    </Text>
                  </VStack>
                  <Text size="2xs" color="secondary" className="pstack-mono">
                    {String(items.length).padStart(2, "0")} PRINCIPLES
                  </Text>
                </HStack>

                <Stack className="pstack-cards-2">
                  {items.map((p) => {
                    const saved = isSaved(p.slug);
                    const totalRefs =
                      p.referencedBy.skills.length + p.referencedBy.playbooks.length;
                    const prompt = formatHarnessPrompt({
                      commandSlug: p.slug,
                      body: p.curated.promptTemplate,
                      target: harness,
                      sourcePath: p.sourcePath,
                    });
                    return (
                      <VStack
                        key={p.slug}
                        id={p.slug}
                        as="article"
                        padding={5}
                        gap={3}
                        className="pstack-card-editorial"
                      >
                        <HStack justify="between" align="center" gap={2}>
                          <HStack gap={1.5} align="center" wrap="wrap">
                            <Text size="xsm" color="accent" weight="semibold" className="pstack-mono">
                              {p.shortName}
                            </Text>
                            {p.curated.usedInThisBuild ? (
                              <Token
                                size="sm"
                                color="red"
                                label={locale === "zh" ? "本站套用" : "Used here"}
                              />
                            ) : null}
                          </HStack>
                          <HStack gap={1.5} align="center">
                            <Text size="2xs" color="secondary" className="pstack-mono">
                              {p.lineCount}L · {totalRefs} {locale === "zh" ? "引用" : "refs"}
                            </Text>
                            <IconButton
                              label={saved ? `Remove ${p.slug}` : `Save ${p.slug}`}
                              icon={
                                <Icon
                                  icon={saved ? BookmarkSolidIcon : BookmarkIcon}
                                  size="sm"
                                  color={saved ? "accent" : "secondary"}
                                />
                              }
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleStackItem(p.slug)}
                            />
                          </HStack>
                        </HStack>

                        <Heading level={3}>
                          {locale === "zh" ? p.curated.titleZh : p.title}
                        </Heading>
                        <Text size="base" color="primary" as="p">
                          {locale === "zh" ? p.curated.ruleZh : p.ruleEn}
                        </Text>

                        <Stack className="pstack-cards-2">
                          <VStack gap={0.5} padding={3} className="pstack-muted-box">
                            <Text size="2xs" color="secondary" weight="semibold">
                              {locale === "zh" ? "避免這樣做" : "INSTEAD OF"}
                            </Text>
                            <Text size="xsm" color="secondary" as="p">
                              {locale === "zh" ? p.curated.insteadOfZh : p.curated.insteadOfEn}
                            </Text>
                          </VStack>
                          <VStack gap={0.5} padding={3} className="pstack-surface-box">
                            <Text size="2xs" color="accent" weight="semibold">
                              {locale === "zh" ? "改成這樣做" : "DO THIS"}
                            </Text>
                            <Text size="xsm" color="primary" as="p">
                              {locale === "zh" ? p.curated.doThisZh : p.curated.doThisEn}
                            </Text>
                          </VStack>
                        </Stack>

                        {p.curated.usedInThisBuild &&
                        (locale === "zh" ? p.curated.buildEvidenceZh : p.curated.buildEvidenceEn) ? (
                          <VStack gap={0.5} className="pstack-red-rule">
                            <Text size="2xs" color="accent" weight="semibold">
                              {locale === "zh" ? "本站實作證據" : "EVIDENCE IN THIS BUILD"}
                            </Text>
                            <Text size="xsm" color="secondary" as="p">
                              {locale === "zh"
                                ? p.curated.buildEvidenceZh
                                : p.curated.buildEvidenceEn}
                            </Text>
                          </VStack>
                        ) : null}

                        {totalRefs > 0 ? (
                          <HStack gap={1} wrap="wrap" align="center">
                            <Text size="2xs" color="secondary">
                              {locale === "zh" ? "引用於：" : "Cited by:"}
                            </Text>
                            {p.referencedBy.skills.map((s) => (
                              <Token key={s} size="sm" href={`/skills/${s}`} label={`/${s}`} />
                            ))}
                            {p.referencedBy.playbooks.map((b) => (
                              <Token
                                key={b}
                                size="sm"
                                color="blue"
                                href={`/playbooks/${b}`}
                                label={`pb:${b}`}
                              />
                            ))}
                          </HStack>
                        ) : null}

                        <Divider />
                        <HStack justify="between" align="center" gap={2}>
                          <Button
                            label="SKILL.md"
                            variant="ghost"
                            size="sm"
                            href={p.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            endContent={<Icon icon={ArrowTopRightOnSquareIcon} size="xsm" />}
                          />
                          <CopyButton
                            text={prompt}
                            labelZh="複製提醒 Prompt"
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
            ))}
        </VStack>
      </VStack>
    </Stack>
  );
}
