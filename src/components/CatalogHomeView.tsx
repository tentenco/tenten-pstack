"use client";

import { useMemo, useState } from "react";
import {
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  ArrowUpRightIcon,
  BeakerIcon,
  BookOpenIcon,
  SparklesIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import { FaqSection } from "@/components/FaqSection";
import { PageByline } from "@/components/PageByline";
import { SkillCard } from "@/components/SkillCard";
import { STARTER_STACKS } from "@/data/starter-stacks";
import {
  filterAndSortSkills,
  formatInstallCommand,
  isHarnessTarget,
  type RawCatalog,
  SKILL_CATEGORIES,
  type SkillCardSummary,
  type SkillCategory,
  type SortOrder,
  isSortOrder,
} from "@/domain/pstack";
import {
  faqEntries,
  LINUX_DISAMBIGUATION,
  pstackDefinition,
  SITE_RELATIONSHIP,
} from "@/lib/siteFacts";

interface CatalogHomeViewProps {
  readonly meta: RawCatalog["meta"];
  readonly skills: readonly SkillCardSummary[];
  readonly principleCount: number;
  readonly playbookCount: number;
  readonly agentCount: number;
  readonly automationCount: number;
  readonly publishedDate: string;
  readonly modifiedDate: string;
}

export function CatalogHomeView({
  meta,
  skills,
  principleCount,
  playbookCount,
  agentCount,
  automationCount,
  publishedDate,
  modifiedDate,
}: CatalogHomeViewProps) {
  const { locale, harness, setHarness, replaceStack, setIsStackDrawerOpen, showToast } =
    useAppState();
  const [query, setQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<Set<SkillCategory>>(new Set());
  const [onlyAutoRouted, setOnlyAutoRouted] = useState(false);
  const [onlyMultiModel, setOnlyMultiModel] = useState(false);
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [sort, setSort] = useState<SortOrder>("featured");

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategories.size > 0 ||
    onlyAutoRouted ||
    onlyMultiModel ||
    onlyFeatured;

  const categoryCounts = useMemo(() => {
    const counts = new Map<SkillCategory, number>();
    for (const s of skills) {
      counts.set(s.curated.category, (counts.get(s.curated.category) ?? 0) + 1);
    }
    return counts;
  }, [skills]);

  const featuredSkills = useMemo(
    () =>
      skills
        .filter((s) => s.curated.featuredRank !== undefined)
        .sort((a, b) => (a.curated.featuredRank ?? 99) - (b.curated.featuredRank ?? 99)),
    [skills],
  );

  const visibleSkills = useMemo(
    () =>
      filterAndSortSkills(skills, {
        query,
        categories: selectedCategories,
        onlyAutoRouted,
        onlyMultiModel,
        onlyFeatured,
        sort,
      }),
    [onlyAutoRouted, onlyFeatured, onlyMultiModel, query, selectedCategories, skills, sort],
  );

  const toggleCategory = (cat: SkillCategory) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  };

  const clearAllFilters = () => {
    setQuery("");
    setSelectedCategories(new Set());
    setOnlyAutoRouted(false);
    setOnlyMultiModel(false);
    setOnlyFeatured(false);
    setSort("featured");
  };

  const installCmd = formatInstallCommand(harness);
  const definition = pstackDefinition(meta);

  const sortOptions = useMemo(
    () => [
      { value: "featured", label: locale === "zh" ? "推薦順序" : "Featured" },
      { value: "referenced", label: locale === "zh" ? "被引用最多" : "Most referenced" },
      { value: "shortest", label: locale === "zh" ? "行數最精簡" : "Shortest first" },
      { value: "name", label: locale === "zh" ? "指令名稱 A-Z" : "Name A-Z" },
    ],
    [locale],
  );

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <VStack gap={0}>
      <Stack as="section" paddingBlock={10}>
        <VStack gap={6} className="pstack-container">
          <Breadcrumbs variant="supporting" label="Breadcrumb">
            <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
            <BreadcrumbItem>pstack</BreadcrumbItem>
          </Breadcrumbs>

          <Stack className="pstack-hero-grid">
            <VStack gap={5}>
              <HStack gap={2} align="center">
                <StatusDot variant="error" label="Collection badge" />
                <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                  THE AGENT SKILLS COLLECTION · V{meta.version}
                </Text>
              </HStack>

              <p className="pstack-hero-title" aria-hidden="true">
                pstack
                <Text color="accent" type="inherit" weight="normal">
                  .
                </Text>
              </p>

              <VStack gap={3} maxWidth={680}>
                <Heading level={1} weight="medium" textWrap="balance">
                  {locale === "zh"
                    ? "pstack 中文指南：Lauren Tan 的 Coding Agent 技能套件"
                    : "pstack guide: Lauren Tan's coding-agent skill set"}
                </Heading>
                <Text size="base" color="primary" as="p">
                  {definition[locale]}
                </Text>
                <Text size="sm" color="secondary" as="p">
                  {SITE_RELATIONSHIP[locale]} {LINUX_DISAMBIGUATION[locale]}
                </Text>
                <PageByline
                  publishedDate={publishedDate}
                  modifiedDate={modifiedDate}
                  meta={meta}
                />
              </VStack>

              <HStack gap={3} wrap="wrap" align="center">
                <Button
                  label={locale === "zh" ? "安裝 pstack" : "Install pstack"}
                  variant="primary"
                  size="lg"
                  href="/install"
                  endContent={<Icon icon={ArrowRightIcon} size="sm" />}
                />
                <Button
                  label={
                    locale === "zh"
                      ? `看 ${meta.counts.workflowSkills} 個工作流技能`
                      : `Browse ${meta.counts.workflowSkills} workflow skills`
                  }
                  variant="secondary"
                  size="lg"
                  href="#catalog"
                />
                <Button
                  label={locale === "zh" ? "用情境找技能" : "Find a skill by scenario"}
                  variant="ghost"
                  size="lg"
                  href="/router"
                  icon={<Icon icon={SparklesIcon} size="sm" />}
                />
                <Button
                  label={locale === "zh" ? "pstack 實戰指南" : "pstack field guide"}
                  variant="ghost"
                  size="lg"
                  href="/guide"
                  icon={<Icon icon={BookOpenIcon} size="sm" />}
                />
              </HStack>

              <VStack gap={3} padding={4} className="pstack-card-editorial" maxWidth={680}>
                <HStack justify="between" align="center" wrap="wrap" gap={2}>
                  <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                    {locale === "zh" ? "快速安裝（會同步切換全站指令語法）" : "QUICK INSTALL (SYNCS ALL PROMPTS)"}
                  </Text>
                  <SegmentedControl
                    label={locale === "zh" ? "選擇安裝目標工具" : "Select install target"}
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
                </HStack>
                <HStack justify="between" align="center" gap={3} wrap="wrap">
                  <pre className="pstack-prompt-preview pstack-card-grow">{installCmd}</pre>
                  <CopyButton
                    text={installCmd}
                    labelZh="複製安裝指令"
                    labelEn="Copy install"
                    variant="secondary"
                    size="sm"
                  />
                </HStack>
                <Link href="/install" size="sm" color="accent" weight="medium">
                  {locale === "zh"
                    ? "pstack 安裝教學：三種工具的完整步驟 →"
                    : "pstack install guide: full steps for all three tools →"}
                </Link>
              </VStack>
            </VStack>

            <VStack gap={5}>
              <HStack gap={4} align="center">
                <Text className="pstack-stat-figure" color="primary">
                  {meta.counts.totalSkills}
                </Text>
                <VStack gap={0.5}>
                  <Text size="sm" weight="semibold" color="primary">
                    {locale === "zh" ? "個開源技能" : "Open-source skills"}
                  </Text>
                  <Text size="xsm" color="secondary">
                    {locale === "zh"
                      ? `${meta.counts.workflowSkills} 工作流 · ${meta.counts.principles} 原則 · ${meta.counts.playbooks} Playbooks`
                      : `${meta.counts.workflowSkills} workflows · ${meta.counts.principles} principles · ${meta.counts.playbooks} playbooks`}
                  </Text>
                </VStack>
              </HStack>

              <VStack gap={2} padding={5} className="pstack-muted-box">
                <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                  MORE FROM TENTEN
                </Text>
                <Divider />
                <HStack justify="between" align="center" paddingBlock={1.5}>
                  <Link href="https://tenten.co/whitepapers" color="primary" size="sm" weight="medium">
                    Whitepapers
                  </Link>
                  <Icon icon={ArrowUpRightIcon} size="xsm" color="secondary" />
                </HStack>
                <Divider />
                <HStack justify="between" align="center" paddingBlock={1.5}>
                  <Link href="https://tenten.co/learning/" color="primary" size="sm" weight="medium">
                    Learning Hub
                  </Link>
                  <Icon icon={ArrowUpRightIcon} size="xsm" color="secondary" />
                </HStack>
                <Divider />
                <HStack justify="between" align="center" paddingBlock={1.5}>
                  <Link href="https://developer.tenten.co/" color="primary" size="sm" weight="medium">
                    Developer Blog
                  </Link>
                  <Icon icon={ArrowUpRightIcon} size="xsm" color="secondary" />
                </HStack>
                <Divider />
                <HStack justify="between" align="center" paddingBlock={1.5}>
                  <Link
                    href={meta.homepage}
                    color="primary"
                    size="sm"
                    weight="medium"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Upstream GitHub ({meta.shortCommit})
                  </Link>
                  <Icon icon={ArrowTopRightOnSquareIcon} size="xsm" color="secondary" />
                </HStack>
              </VStack>

              <VStack gap={2} padding={4} className="pstack-card-editorial">
                <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                  {locale === "zh" ? "一鍵載入推薦組合" : "ONE-CLICK LOADOUTS"}
                </Text>
                {STARTER_STACKS.slice(0, 3).map((preset) => (
                  <HStack key={preset.id} justify="between" align="center" gap={2}>
                    <VStack gap={0}>
                      <Text size="xsm" weight="medium" color="primary">
                        {locale === "zh" ? preset.nameZh : preset.nameEn}
                      </Text>
                      <Text size="2xs" color="secondary">
                        {preset.slugs.length} {locale === "zh" ? "個技能" : "skills"}
                      </Text>
                    </VStack>
                    <Button
                      label={locale === "zh" ? "載入" : "Load"}
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        replaceStack(preset.slugs);
                        showToast(
                          locale === "zh"
                            ? `已載入「${preset.nameZh}」`
                            : `Loaded ${preset.nameEn}`,
                        );
                        setIsStackDrawerOpen(true);
                      }}
                    />
                  </HStack>
                ))}
                <Link href="/stack" size="xsm" color="accent" weight="medium">
                  {locale === "zh" ? "查看全部 5 組與分享我的 Stack →" : "All 5 presets & share builder →"}
                </Link>
              </VStack>
            </VStack>
          </Stack>
        </VStack>
      </Stack>

      <Divider />

      <Stack as="section" id="catalog" paddingBlock={10}>
        <Stack className="pstack-container pstack-catalog-shell">
          <VStack as="aside" gap={5} className="pstack-sidebar">
            <HStack justify="between" align="center">
              <Text size="sm" weight="semibold" color="primary">
                {locale === "zh" ? "篩選技能" : "Filter skills"}
              </Text>
              {hasActiveFilters ? (
                <Button
                  label={locale === "zh" ? "清除全部" : "Clear all"}
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                />
              ) : null}
            </HStack>

            <VStack gap={3}>
              <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                {locale === "zh" ? "探索主題" : "LIFECYCLE STAGE"}
              </Text>

              <HStack justify="between" align="center">
                <CheckboxInput
                  label={locale === "zh" ? "精選起手式" : "Starter picks"}
                  value={onlyFeatured}
                  onChange={setOnlyFeatured}
                  size="sm"
                />
                <Text size="2xs" color="secondary" className="pstack-mono">
                  {pad(featuredSkills.length)}
                </Text>
              </HStack>

              <Divider />

              {SKILL_CATEGORIES.map((category) => (
                <HStack key={category.id} justify="between" align="center" gap={2}>
                  <CheckboxInput
                    label={locale === "zh" ? category.labelZh : category.labelEn}
                    value={selectedCategories.has(category.id)}
                    onChange={() => toggleCategory(category.id)}
                    size="sm"
                  />
                  <Text size="2xs" color="secondary" className="pstack-mono">
                    {pad(categoryCounts.get(category.id) ?? 0)}
                  </Text>
                </HStack>
              ))}
            </VStack>

            <Divider />

            <VStack gap={3}>
              <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                {locale === "zh" ? "觸發與模型" : "EXECUTION MODE"}
              </Text>
              <CheckboxInput
                label={locale === "zh" ? "由 /poteto-mode 自動路由" : "Auto-routed by poteto-mode"}
                value={onlyAutoRouted}
                onChange={setOnlyAutoRouted}
                size="sm"
              />
              <CheckboxInput
                label={locale === "zh" ? "支援多模型協作" : "Multi-model workflow"}
                value={onlyMultiModel}
                onChange={setOnlyMultiModel}
                size="sm"
              />
            </VStack>

            <Divider />

            <VStack gap={2}>
              <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                {locale === "zh" ? "其他資源" : "ALSO IN PSTACK"}
              </Text>
              <Link href="/guide" size="sm" color="accent" weight="medium">
                {locale === "zh"
                  ? "實戰指南・速查表・Token 成本 ↗"
                  : "Field guide & token budget ↗"}
              </Link>
              <Link href="/playbooks" size="sm" color="primary">
                {locale === "zh"
                  ? `22 套 Playbooks ↗`
                  : `22 Playbooks ↗`}
              </Link>
              <Link href="/principles" size="sm" color="primary">
                {locale === "zh"
                  ? `24 項工程原則 ↗`
                  : `24 Principles ↗`}
              </Link>
              <Link href="/playbooks#subagents" size="sm" color="primary">
                {locale === "zh"
                  ? `${agentCount} 個 Subagents + benny ↗`
                  : `${agentCount} Subagents + benny ↗`}
              </Link>
            </VStack>

            <Divider />

            <VStack gap={1.5}>
              <Icon icon={BookOpenIcon} size="md" color="secondary" />
              <Text size="xsm" color="secondary" as="p">
                {locale === "zh"
                  ? "從上游 cursor/plugins/pstack 原始 SKILL.md 確定性抽取，每頁皆附原始檔與 GitHub 連結。"
                  : "Deterministically extracted from cursor/plugins/pstack raw SKILL.md files with verbatim source."}
              </Text>
              <Text size="2xs" color="secondary" className="pstack-mono">
                MIT · Lauren Tan ({meta.authorHandle})
              </Text>
            </VStack>
          </VStack>

          <VStack gap={8}>
            <VStack gap={3}>
              <TextInput
                label={locale === "zh" ? "搜尋工作流技能" : "Search workflow skills"}
                isLabelHidden
                value={query}
                onChange={setQuery}
                placeholder={
                  locale === "zh"
                    ? "搜尋技能、/指令、使用情境或英文關鍵詞（例：review、bug、tdd、效能、註解）..."
                    : "Search skills, /commands, scenarios, or tags (e.g. review, bug, tdd, perf)..."
                }
                size="lg"
                inputMode="search"
              />
              <HStack justify="between" align="center" wrap="wrap" gap={3}>
                <HStack gap={2} align="center" wrap="wrap">
                  <Text size="sm" color="secondary">
                    {locale === "zh"
                      ? `共 ${visibleSkills.length} 項工作流技能`
                      : `${visibleSkills.length} workflow skills`}
                  </Text>
                  <Token
                    size="sm"
                    label={
                      harness === "cursor"
                        ? "Syntax: /skill"
                        : harness === "claude-code"
                          ? "Syntax: /pstack:skill"
                          : "Syntax: Universal"
                    }
                  />
                </HStack>
                <HStack gap={2} align="center">
                  <Text size="xsm" color="secondary">
                    {locale === "zh" ? "排序" : "Sort"}
                  </Text>
                  <Selector
                    label={locale === "zh" ? "排序方式" : "Sort order"}
                    isLabelHidden
                    options={sortOptions}
                    value={sort}
                    onChange={(val) => {
                      if (isSortOrder(val)) {
                        setSort(val);
                      }
                    }}
                    size="sm"
                  />
                </HStack>
              </HStack>
            </VStack>

            {hasActiveFilters || sort !== "featured" ? (
              visibleSkills.length === 0 ? (
                <VStack gap={4} padding={8} className="pstack-card-editorial" align="center">
                  <EmptyState
                    title={locale === "zh" ? "沒有符合條件的技能" : "No matching skills"}
                    description={
                      locale === "zh"
                        ? "可以清除篩選條件，或直接到「情境路由」用自然語言描述你要做的任務。"
                        : "Clear filters or describe your task in the Scenario Router."
                    }
                  />
                  <HStack gap={2}>
                    <Button
                      label={locale === "zh" ? "清除篩選" : "Reset filters"}
                      variant="secondary"
                      onClick={clearAllFilters}
                    />
                    <Button
                      label={locale === "zh" ? "前往情境路由" : "Open router"}
                      variant="primary"
                      href={`/router?q=${encodeURIComponent(query)}`}
                    />
                  </HStack>
                </VStack>
              ) : (
                <Stack className="pstack-cards-3">
                  {visibleSkills.map((skill, idx) => (
                    <SkillCard key={skill.slug} skill={skill} indexLabel={pad(idx + 1)} />
                  ))}
                </Stack>
              )
            ) : (
              <VStack gap={10}>
                <VStack gap={4}>
                  <HStack justify="between" align="end" wrap="wrap" gap={2}>
                    <VStack gap={1}>
                      <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                        A GOOD PLACE TO START
                      </Text>
                      <HStack gap={2} align="center">
                        <Heading level={2}>
                          {locale === "zh" ? "精選起手式" : "Starter picks"}
                        </Heading>
                        <Icon icon={ArrowUpRightIcon} size="md" color="accent" />
                      </HStack>
                      <Text size="sm" color="secondary">
                        {locale === "zh"
                          ? "剛裝好 pstack 先用這 6 個技能，就能涵蓋規劃、寫程式碼、審查與去 AI 味。"
                          : "Start with these six skills to cover routing, framing, architecture, review, and cleanup."}
                      </Text>
                    </VStack>
                    <Text size="2xs" color="secondary" className="pstack-mono">
                      01 — {pad(featuredSkills.length)}
                    </Text>
                  </HStack>
                  <Stack className="pstack-cards-3">
                    {featuredSkills.map((skill, idx) => (
                      <SkillCard key={skill.slug} skill={skill} indexLabel={pad(idx + 1)} />
                    ))}
                  </Stack>
                </VStack>

                {SKILL_CATEGORIES.map((category) => {
                  const groupSkills = skills.filter(
                    (s) => s.curated.category === category.id,
                  );
                  return (
                    <VStack key={category.id} gap={4}>
                      <Divider />
                      <HStack justify="between" align="end" wrap="wrap" gap={2}>
                        <VStack gap={1}>
                          <Text
                            size="2xs"
                            color="secondary"
                            weight="semibold"
                            className="pstack-eyebrow"
                          >
                            {category.eyebrowEn}
                          </Text>
                          <Heading level={2}>
                            {locale === "zh" ? category.labelZh : category.labelEn}
                          </Heading>
                          <Text size="sm" color="secondary">
                            {locale === "zh" ? category.descZh : category.descEn}
                          </Text>
                        </VStack>
                        <Text size="2xs" color="secondary" className="pstack-mono">
                          {pad(groupSkills.length)} SKILLS
                        </Text>
                      </HStack>
                      <Stack className="pstack-cards-3">
                        {groupSkills.map((skill) => (
                          <SkillCard key={skill.slug} skill={skill} />
                        ))}
                      </Stack>
                    </VStack>
                  );
                })}
              </VStack>
            )}

            <Divider />

            <VStack gap={4}>
              <Text size="2xs" color="accent" weight="semibold" className="pstack-eyebrow">
                {locale === "zh" ? "延伸系統模組" : "COMPLETE ECOSYSTEM"}
              </Text>
              <Stack className="pstack-cards-2">
                <VStack gap={3} padding={5} className="pstack-card-editorial">
                  <HStack justify="between" align="center">
                    <Text size="2xs" color="secondary" className="pstack-eyebrow">
                      PLAYBOOKS & SUBAGENTS
                    </Text>
                    <Text size="2xs" color="accent" className="pstack-mono">
                      {playbookCount} + {agentCount} + {automationCount}
                    </Text>
                  </HStack>
                  <Heading level={3}>
                    {locale === "zh"
                      ? "22 套 Playbooks、2 個 Subagents 與 benny"
                      : "22 Playbooks, 2 Subagents & benny"}
                  </Heading>
                  <Text size="sm" color="secondary" as="p" className="pstack-card-grow">
                    {locale === "zh"
                      ? "從 bug fix、CPU trace 取證、視覺等價比對到過夜 autopilot-full；含 poteto-agent 與 Comment Sicko 詳解。"
                      : "From bug-fix and CPU trace forensics to overnight autopilot-full, plus poteto-agent and Comment Sicko."}
                  </Text>
                  <Button
                    label={locale === "zh" ? "瀏覽全部 Playbooks" : "Browse playbooks"}
                    variant="secondary"
                    size="sm"
                    href="/playbooks"
                    endContent={<Icon icon={ArrowRightIcon} size="xsm" />}
                  />
                </VStack>

                <VStack gap={3} padding={5} className="pstack-card-editorial">
                  <HStack justify="between" align="center">
                    <Text size="2xs" color="secondary" className="pstack-eyebrow">
                      ENGINEERING PRINCIPLES
                    </Text>
                    <Text size="2xs" color="accent" className="pstack-mono">
                      {principleCount} RULES
                    </Text>
                  </HStack>
                  <Heading level={3}>
                    {locale === "zh" ? "24 項底層工程原則" : "24 Core engineering principles"}
                  </Heading>
                  <Text size="sm" color="secondary" as="p" className="pstack-card-grow">
                    {locale === "zh"
                      ? "拆解核心思維、系統架構、驗證證據、委派自治與元規則；含「反模式 → 正確做法」對照與一鍵提醒 Prompt。"
                      : "Core, architecture, verification, delegation, and meta rules with anti-pattern comparisons and reference counts."}
                  </Text>
                  <Button
                    label={locale === "zh" ? "查看 24 原則對照" : "Explore 24 principles"}
                    variant="secondary"
                    size="sm"
                    href="/principles"
                    endContent={<Icon icon={ArrowRightIcon} size="xsm" />}
                  />
                </VStack>

                <VStack gap={3} padding={5} className="pstack-card-editorial">
                  <HStack justify="between" align="center">
                    <Text size="2xs" color="secondary" className="pstack-eyebrow">
                      BUILT WITH PSTACK
                    </Text>
                    <Icon icon={BeakerIcon} size="sm" color="accent" />
                  </HStack>
                  <Heading level={3}>
                    {locale === "zh"
                      ? "實戰實驗：我們真的用 pstack 做了這個網站"
                      : "Field experiment: built with pstack"}
                  </Heading>
                  <Text size="sm" color="secondary" as="p" className="pstack-card-grow">
                    {locale === "zh"
                      ? "公開本次開發的真實 decisions.tsv 稽核紀錄，逐一檢驗哪些 skill 真的拉高品質、哪些跨工具需要改寫。"
                      : "Inspect our real committed decisions.tsv trail, what measurably improved quality, and where Cursor assumptions broke."}
                  </Text>
                  <Button
                    label={locale === "zh" ? "閱讀實驗與 TSV 紀錄" : "Read experiment log"}
                    variant="secondary"
                    size="sm"
                    href="/experiment"
                    endContent={<Icon icon={ArrowRightIcon} size="xsm" />}
                  />
                </VStack>

                <VStack gap={3} padding={5} className="pstack-card-editorial">
                  <HStack justify="between" align="center">
                    <Text size="2xs" color="secondary" className="pstack-eyebrow">
                      RESOURCE COMPARISON
                    </Text>
                    <Icon icon={Squares2X2Icon} size="sm" color="accent" />
                  </HStack>
                  <Heading level={3}>
                    {locale === "zh"
                      ? "pstack 中文資源與同類平台功能對照"
                      : "pstack resources and platform feature matrix"}
                  </Heading>
                  <Text size="sm" color="secondary" as="p" className="pstack-card-grow">
                    {locale === "zh"
                      ? "本站與 OpenFabrica pstack-guide、cursor.directory、skills.sh、prompts.chat、smithery.ai 及上游 README 的功能對照表。"
                      : "Side-by-side matrix against cursor.directory, skills.sh, prompts.chat, smithery.ai, and raw GitHub README."}
                  </Text>
                  <Button
                    label={locale === "zh" ? "看功能對照表" : "View the comparison table"}
                    variant="secondary"
                    size="sm"
                    href="/benchmarks"
                    endContent={<Icon icon={ArrowRightIcon} size="xsm" />}
                  />
                </VStack>
              </Stack>
            </VStack>
          </VStack>
        </Stack>
      </Stack>

      <Divider />

      <Stack as="section" paddingBlock={10}>
        <Stack className="pstack-container">
          <FaqSection entries={faqEntries(meta)} />
        </Stack>
      </Stack>
    </VStack>
  );
}
