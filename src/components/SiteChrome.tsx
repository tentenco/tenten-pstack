"use client";

import { type ReactNode, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowTopRightOnSquareIcon,
  Bars3Icon,
  BookmarkIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Divider } from "@astryxdesign/core/Divider";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Kbd } from "@astryxdesign/core/Kbd";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import {
  encodeStackParam,
  formatStackExport,
  OFFICIAL_SITE_URL,
} from "@/domain/pstack";
import type { SearchIndexItem } from "@/domain/searchIndex";
import { BASE_PATH } from "@/lib/clipboard";
import { useSearchIndex } from "@/lib/useSearchIndex";

const NAV_ITEMS: readonly {
  readonly href: string;
  readonly labelZh: string;
  readonly labelEn: string;
}[] = [
  { href: "/", labelZh: "技能目錄", labelEn: "Skills" },
  { href: "/install", labelZh: "安裝", labelEn: "Install" },
  { href: "/guide", labelZh: "實戰指南", labelEn: "Guide" },
  { href: "/playbooks", labelZh: "Playbooks", labelEn: "Playbooks" },
  { href: "/principles", labelZh: "24 原則", labelEn: "Principles" },
  { href: "/router", labelZh: "情境路由", labelEn: "Router" },
  { href: "/stack", labelZh: "Stack", labelEn: "Stack" },
  { href: "/experiment", labelZh: "實驗", labelEn: "Experiment" },
];

const FOOTER_NAV_ITEMS = [
  ...NAV_ITEMS,
  { href: "/benchmarks", labelZh: "資源比較", labelEn: "Comparison" },
];

function useHasOpened(isOpen: boolean): boolean {
  const [hasOpened, setHasOpened] = useState(isOpen);
  if (isOpen && !hasOpened) {
    setHasOpened(true);
  }
  return hasOpened;
}

export function SiteChrome({
  children,
  version,
  shortCommit,
}: {
  readonly children: ReactNode;
  readonly version: string;
  readonly shortCommit: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    locale,
    setLocale,
    harness,
    colorMode,
    toggleColorMode,
    savedStack,
    toggleStackItem,
    clearStack,
    isPaletteOpen,
    setIsPaletteOpen,
    isStackDrawerOpen,
    setIsStackDrawerOpen,
    toastMessage,
  } = useAppState();

  const [paletteQuery, setPaletteQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const hasOpenedPalette = useHasOpened(isPaletteOpen);
  const hasOpenedStackDrawer = useHasOpened(isStackDrawerOpen);
  const hasOpenedMobileMenu = useHasOpened(isMobileMenuOpen);
  const { items: searchItems, isLoaded: isSearchIndexLoaded } = useSearchIndex(
    isPaletteOpen || isStackDrawerOpen,
  );

  const normalizedPath = useMemo(() => {
    if (!pathname) {
      return "/";
    }
    const stripped = pathname.startsWith(BASE_PATH)
      ? pathname.slice(BASE_PATH.length) || "/"
      : pathname;
    return stripped === "" ? "/" : stripped;
  }, [pathname]);

  const isNavActive = (href: string): boolean => {
    if (href === "/") {
      return normalizedPath === "/" || normalizedPath.startsWith("/skills/");
    }
    return normalizedPath === href || normalizedPath.startsWith(`${href}/`);
  };

  const paletteMatches = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    if (!q) {
      return searchItems.slice(0, 14);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return searchItems
      .filter((item) => {
        const hay = `${item.slug} ${item.command} ${item.titleZh} ${item.titleEn} ${item.summaryZh} ${item.summaryEn} ${item.keywords}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      })
      .slice(0, 24);
  }, [paletteQuery, searchItems]);

  const savedEntries = useMemo(() => {
    const byKey = new Map(searchItems.map((item) => [item.stackKey, item]));
    return savedStack
      .map((key) => byKey.get(key))
      .filter((item): item is SearchIndexItem => item !== undefined);
  }, [savedStack, searchItems]);

  const shareStackUrl = useMemo(() => {
    const param = encodeStackParam(savedEntries.map((e) => e.stackKey));
    return param
      ? `${OFFICIAL_SITE_URL}/stack?stack=${param}`
      : `${OFFICIAL_SITE_URL}/stack`;
  }, [savedEntries]);

  const stackMarkdown = useMemo(
    () =>
      formatStackExport({
        items: savedEntries
          .filter(
            (e): e is SearchIndexItem & { kind: "skill" | "principle" | "playbook" } =>
              e.kind === "skill" || e.kind === "principle" || e.kind === "playbook",
          )
          .map((e) => ({
            slug: e.slug,
            title: locale === "zh" ? e.titleZh : e.titleEn,
            summary: locale === "zh" ? e.summaryZh : e.summaryEn,
            sourcePath: e.sourcePath,
            kind: e.kind,
          })),
        target: harness,
        locale,
        shareUrl: shareStackUrl,
      }),
    [harness, locale, savedEntries, shareStackUrl],
  );

  const handlePaletteSelect = (href: string) => {
    setIsPaletteOpen(false);
    setPaletteQuery("");
    setActiveIndex(0);
    router.push(href);
  };

  const kindLabel = (kind: SearchIndexItem["kind"]): string => {
    switch (kind) {
      case "skill":
        return locale === "zh" ? "技能" : "Skill";
      case "principle":
        return locale === "zh" ? "原則" : "Principle";
      case "playbook":
        return "Playbook";
      case "agent":
        return "Subagent";
      case "automation":
        return "Automation";
      default: {
        const _exhaustive: never = kind;
        return _exhaustive;
      }
    }
  };

  const paletteEmptyTitle = isSearchIndexLoaded
    ? locale === "zh"
      ? "找不到符合項目"
      : "No matching items"
    : locale === "zh"
      ? "載入搜尋索引中…"
      : "Loading search index…";
  const paletteEmptyDescription = isSearchIndexLoaded
    ? locale === "zh"
      ? "試試改用英文指令名稱，或前往「情境路由」直接描述你遇到的工程問題。"
      : "Try a shorter keyword or open the Scenario Router to describe your problem."
    : "";

  const savedCount = isSearchIndexLoaded ? savedEntries.length : savedStack.length;
  const stackEmptyTitle = isSearchIndexLoaded
    ? locale === "zh"
      ? "尚未收藏任何技能"
      : "Your stack is empty"
    : locale === "zh"
      ? "載入收藏中…"
      : "Loading your stack…";

  const colorModeLabel =
    colorMode === "light"
      ? locale === "zh"
        ? "切換深色模式"
        : "Switch to dark mode"
      : locale === "zh"
        ? "切換淺色模式"
        : "Switch to light mode";
  const colorModeIcon = colorMode === "light" ? MoonIcon : SunIcon;

  return (
    <VStack minHeight="100dvh">
      <Stack as="header" className="pstack-header">
        <HStack
          className="pstack-container pstack-header-inner"
          justify="between"
          align="center"
          gap={4}
        >
          <HStack align="center" gap={2}>
            <Link href="https://tenten.co/" color="primary" label="Tenten home">
              <img
                src={`${BASE_PATH}/brand/tenten-logo.png`}
                alt="Tenten"
                width={145}
                height={22}
                className="pstack-brand-logo"
              />
            </Link>
            <Text color="secondary" size="sm" className="pstack-brand-sep">
              /
            </Text>
            <Link href="/" color="primary" weight="semibold" size="base" className="pstack-brand-name">
              pstack
            </Link>
          </HStack>

          <HStack as="nav" gap={3} align="center" className="pstack-desktop-nav">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                color={isNavActive(item.href) ? "primary" : "secondary"}
                size="sm"
                weight={isNavActive(item.href) ? "semibold" : "normal"}
                className={isNavActive(item.href) ? "pstack-nav-link-active" : undefined}
              >
                {locale === "zh" ? item.labelZh : item.labelEn}
              </Link>
            ))}
          </HStack>

          <HStack align="center" gap={2}>
            <Button
              label={locale === "zh" ? "搜尋 (⌘K)" : "Search (⌘K)"}
              variant="secondary"
              size="sm"
              icon={<Icon icon={MagnifyingGlassIcon} size="sm" />}
              onClick={() => setIsPaletteOpen(true)}
            >
              <HStack gap={1.5} align="center">
                <Text size="xsm" color="inherit" className="pstack-search-label">
                  {locale === "zh" ? "搜尋" : "Search"}
                </Text>
                <Stack className="pstack-search-kbd">
                  <Kbd keys="⌘K" />
                </Stack>
              </HStack>
            </Button>
            <Stack className="pstack-wide-only">
              <Button
                label="Stack"
                variant="secondary"
                size="sm"
                icon={<Icon icon={BookmarkIcon} size="sm" />}
                endContent={
                  savedStack.length > 0 ? (
                    <Badge label={String(savedStack.length)} variant="neutral" />
                  ) : undefined
                }
                onClick={() => setIsStackDrawerOpen(true)}
              />
            </Stack>
            <Stack className="pstack-compact-only">
              <IconButton
                label={locale === "zh" ? "開啟我的 Stack" : "Open my Stack"}
                icon={<Icon icon={BookmarkIcon} size="sm" />}
                variant="ghost"
                size="sm"
                onClick={() => setIsStackDrawerOpen(true)}
              />
            </Stack>
            <Stack className="pstack-desktop-nav">
              <SegmentedControl
                label={locale === "zh" ? "語言切換" : "Language"}
                value={locale}
                onChange={(val) => setLocale(val === "en" ? "en" : "zh")}
                size="sm"
              >
                <SegmentedControlItem value="zh" label="繁中" />
                <SegmentedControlItem value="en" label="EN" />
              </SegmentedControl>
            </Stack>
            <Stack className="pstack-header-theme">
              <IconButton
                label={colorModeLabel}
                icon={<Icon icon={colorModeIcon} size="sm" />}
                variant="ghost"
                size="sm"
                onClick={toggleColorMode}
              />
            </Stack>
            <Stack className="pstack-desktop-nav pstack-header-contact">
              <Button
                label="Contact us"
                variant="primary"
                size="sm"
                href="https://tenten.co/contact"
              />
            </Stack>
            <Stack className="pstack-mobile-nav-trigger">
              <IconButton
                label={locale === "zh" ? "開啟導覽選單" : "Open navigation menu"}
                icon={<Icon icon={Bars3Icon} size="md" />}
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(true)}
              />
            </Stack>
          </HStack>
        </HStack>
      </Stack>

      <Stack as="main" className="pstack-card-grow">
        {children}
      </Stack>

      <Divider />
      <Stack as="footer" paddingBlock={10}>
        <VStack gap={8} className="pstack-container">
          <Stack className="pstack-footer-grid">
            <VStack gap={3}>
              <HStack gap={2} align="center">
                <img
                  src={`${BASE_PATH}/brand/tenten-logo.png`}
                  alt="Tenten"
                  width={145}
                  height={22}
                  loading="lazy"
                  className="pstack-brand-logo"
                />
                <Text color="secondary" size="sm">
                  / pstack
                </Text>
              </HStack>
              <Text size="sm" color="secondary" as="p">
                {locale === "zh"
                  ? `Tenten 製作的非官方繁體中文導讀，對應 Lauren Tan (@poteto) 開源的 pstack v${version}（commit ${shortCommit}，MIT 授權）。介面採用 Meta Astryx。`
                  : `An unofficial bilingual guide by Tenten to pstack v${version} (commit ${shortCommit}, MIT) by Lauren Tan (@poteto). Built with Meta Astryx.`}
              </Text>
              <HStack gap={2} align="center">
                <StatusDot variant="accent" label="Live upstream sync" />
                <Text size="2xs" color="secondary" className="pstack-mono">
                  tenten.co/pstack · Cloudflare Workers
                </Text>
              </HStack>
            </VStack>

            <VStack gap={2}>
              <Text size="2xs" weight="semibold" color="secondary" className="pstack-eyebrow">
                {locale === "zh" ? "探索 pstack" : "EXPLORE"}
              </Text>
              {FOOTER_NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} color="primary" size="sm">
                  {locale === "zh" ? item.labelZh : item.labelEn}
                </Link>
              ))}
            </VStack>

            <VStack gap={2}>
              <Text size="2xs" weight="semibold" color="secondary" className="pstack-eyebrow">
                MORE FROM TENTEN
              </Text>
              <Link href="https://tenten.co/whitepapers" color="primary" size="sm" isExternalLink>
                Whitepapers
              </Link>
              <Link href="https://tenten.co/learning/" color="primary" size="sm" isExternalLink>
                Learning Hub
              </Link>
              <Link href="https://developer.tenten.co/" color="primary" size="sm" isExternalLink>
                Developer Blog
              </Link>
              <Link href="https://tentenai.com/en/blog" color="primary" size="sm" isExternalLink>
                AI Insights
              </Link>
            </VStack>

            <VStack gap={2}>
              <Text size="2xs" weight="semibold" color="secondary" className="pstack-eyebrow">
                {locale === "zh" ? "上游與技術" : "UPSTREAM"}
              </Text>
              <Link
                href="https://github.com/cursor/plugins/tree/main/pstack"
                color="primary"
                size="sm"
                isExternalLink
              >
                cursor/plugins/pstack
              </Link>
              <Link href="https://x.com/poteto" color="primary" size="sm" isExternalLink>
                @poteto on X
              </Link>
              <Link href="https://github.com/meta/astryx" color="primary" size="sm" isExternalLink>
                Meta Astryx UI
              </Link>
              <Link href="https://tenten.co/contact" color="primary" size="sm" isExternalLink>
                Contact Tenten
              </Link>
            </VStack>
          </Stack>

          <Divider />
          <HStack justify="between" align="center" wrap="wrap" gap={3}>
            <Text size="xsm" color="secondary">
              {locale === "zh"
                ? "上游 pstack 內容依 MIT License 授權，著作權歸 Lauren Tan (@poteto) 與貢獻者所有。"
                : "Upstream pstack content is MIT-licensed by Lauren Tan (@poteto) and contributors."}
            </Text>
            <Text size="xsm" color="secondary" className="pstack-mono">
              © 2026 Tenten · Built with pstack & Astryx
            </Text>
          </HStack>
        </VStack>
      </Stack>

      {hasOpenedPalette ? (
        <Dialog
          isOpen={isPaletteOpen}
          onOpenChange={(open) => {
            setIsPaletteOpen(open);
            if (!open) {
              setPaletteQuery("");
              setActiveIndex(0);
            }
          }}
          width={680}
          maxHeight="78dvh"
          padding={4}
        >
          <VStack gap={3}>
            <DialogHeader
              title={locale === "zh" ? "快速搜尋 pstack" : "Quick search pstack"}
              subtitle={
                locale === "zh"
                  ? "60 個技能、22 套 Playbooks、2 個 Subagents、1 組 Automation"
                  : "60 skills, 22 playbooks, 2 subagents, 1 automation"
              }
              onOpenChange={setIsPaletteOpen}
            />
            <Stack
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setActiveIndex((prev) =>
                    paletteMatches.length === 0 ? 0 : (prev + 1) % paletteMatches.length,
                  );
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setActiveIndex((prev) =>
                    paletteMatches.length === 0
                      ? 0
                      : (prev - 1 + paletteMatches.length) % paletteMatches.length,
                  );
                } else if (event.key === "Enter") {
                  const chosen = paletteMatches[activeIndex];
                  if (chosen) {
                    event.preventDefault();
                    handlePaletteSelect(chosen.href);
                  }
                }
              }}
            >
              <TextInput
                label={locale === "zh" ? "搜尋指令或關鍵詞" : "Search commands or keywords"}
                value={paletteQuery}
                onChange={(val) => {
                  setPaletteQuery(val);
                  setActiveIndex(0);
                }}
                placeholder={
                  locale === "zh"
                    ? "輸入 bug、review、/interrogate、tdd、效能、註解..."
                    : "Type bug, review, /interrogate, tdd, perf, comments..."
                }
                size="md"
                inputMode="search"
              />
            </Stack>
            <Stack isScrollable style={{ maxHeight: 380 }}>
              {paletteMatches.length === 0 ? (
                <EmptyState
                  title={paletteEmptyTitle}
                  description={paletteEmptyDescription}
                />
              ) : (
                <List hasDividers density="compact">
                  {paletteMatches.map((item, idx) => (
                    <ListItem
                      key={item.id}
                      itemKey={item.id}
                      isSelected={idx === activeIndex}
                      label={
                        <HStack gap={2} align="center" wrap="wrap">
                          <Text weight="semibold" size="sm" className="pstack-mono">
                            {item.command}
                          </Text>
                          <Text size="sm" color="primary">
                            {locale === "zh" ? item.titleZh : item.titleEn}
                          </Text>
                        </HStack>
                      }
                      description={locale === "zh" ? item.summaryZh : item.summaryEn}
                      endContent={<Token size="sm" label={kindLabel(item.kind)} />}
                      onClick={() => handlePaletteSelect(item.href)}
                    />
                  ))}
                </List>
              )}
            </Stack>
            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <HStack gap={2} align="center">
                <Kbd keys="↑↓" />
                <Text size="2xs" color="secondary">
                  {locale === "zh" ? "移動" : "Move"}
                </Text>
                <Kbd keys="Enter" />
                <Text size="2xs" color="secondary">
                  {locale === "zh" ? "開啟" : "Open"}
                </Text>
                <Kbd keys="Esc" />
                <Text size="2xs" color="secondary">
                  {locale === "zh" ? "關閉" : "Close"}
                </Text>
              </HStack>
              <Button
                label={locale === "zh" ? "改用情境路由器 →" : "Open scenario router →"}
                variant="ghost"
                size="sm"
                onClick={() => handlePaletteSelect("/router")}
              />
            </HStack>
          </VStack>
        </Dialog>
      ) : null}

      {hasOpenedStackDrawer ? (
        <Drawer
          isOpen={isStackDrawerOpen}
          onOpenChange={setIsStackDrawerOpen}
          label={locale === "zh" ? "我的 pstack 收藏組合" : "My pstack loadout"}
          width={440}
          padding={5}
        >
          <VStack gap={4}>
            <DrawerHeader
              title={locale === "zh" ? "我的 Stack" : "My Stack"}
              subtitle={
                locale === "zh"
                  ? `已收藏 ${savedCount} 項 · 可直接生成免登入分享連結`
                  : `${savedCount} saved · shareable via URL`
              }
              onOpenChange={setIsStackDrawerOpen}
              hasDivider
            />

            {savedEntries.length === 0 ? (
              <EmptyState
                title={stackEmptyTitle}
                description={
                  locale === "zh"
                    ? "按任一張技能卡片上的「收藏」按鈕，或到 Stack 頁面載入推薦組合。"
                    : "Bookmark skills from any card or load a starter preset on the Stack page."
                }
              />
            ) : (
              <>
                <HStack gap={2} wrap="wrap">
                  <CopyButton
                    text={shareStackUrl}
                    labelZh="複製分享網址"
                    labelEn="Copy share URL"
                    variant="primary"
                    size="sm"
                  />
                  <CopyButton
                    text={stackMarkdown}
                    labelZh="複製 Markdown"
                    labelEn="Copy Markdown"
                    variant="secondary"
                    size="sm"
                  />
                  <Button
                    label={locale === "zh" ? "清空" : "Clear"}
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={TrashIcon} size="sm" />}
                    onClick={clearStack}
                  />
                </HStack>

                <List hasDividers density="compact">
                  {savedEntries.map((item) => (
                    <ListItem
                      key={item.stackKey}
                      itemKey={item.stackKey}
                      label={
                        <Link
                          href={item.href}
                          color="primary"
                          weight="semibold"
                          size="sm"
                          onClick={() => setIsStackDrawerOpen(false)}
                        >
                          {item.command} · {locale === "zh" ? item.titleZh : item.titleEn}
                        </Link>
                      }
                      description={locale === "zh" ? item.summaryZh : item.summaryEn}
                      endContent={
                        <IconButton
                          label={locale === "zh" ? `移除 ${item.slug}` : `Remove ${item.slug}`}
                          icon={<Icon icon={TrashIcon} size="sm" />}
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleStackItem(item.stackKey)}
                        />
                      }
                    />
                  ))}
                </List>
              </>
            )}

            <Divider />
            <Button
              label={locale === "zh" ? "前往完整 Stack Builder" : "Open full Stack Builder"}
              variant="secondary"
              size="md"
              width="100%"
              href="/stack"
              onClick={() => setIsStackDrawerOpen(false)}
            />
          </VStack>
        </Drawer>
      ) : null}

      {hasOpenedMobileMenu ? (
        <Drawer
          isOpen={isMobileMenuOpen}
          onOpenChange={setIsMobileMenuOpen}
          label={locale === "zh" ? "行動版導覽" : "Mobile navigation"}
          side="end"
          width={300}
          padding={5}
        >
          <VStack gap={4}>
            <DrawerHeader
              title="Tenten / pstack"
              onOpenChange={setIsMobileMenuOpen}
              hasDivider
            />
            <SegmentedControl
              label={locale === "zh" ? "語言切換" : "Language"}
              value={locale}
              onChange={(val) => setLocale(val === "en" ? "en" : "zh")}
              size="sm"
            >
              <SegmentedControlItem value="zh" label="繁體中文" />
              <SegmentedControlItem value="en" label="English" />
            </SegmentedControl>
            <Button
              label={colorModeLabel}
              variant="secondary"
              size="md"
              width="100%"
              icon={<Icon icon={colorModeIcon} size="sm" />}
              onClick={toggleColorMode}
            />
            <List hasDividers>
              {NAV_ITEMS.map((item) => (
                <ListItem
                  key={item.href}
                  itemKey={item.href}
                  isSelected={isNavActive(item.href)}
                  label={locale === "zh" ? item.labelZh : item.labelEn}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                />
              ))}
            </List>
            <Divider />
            <Button
              label="Contact us"
              variant="primary"
              size="md"
              width="100%"
              href="https://tenten.co/contact"
              endContent={<Icon icon={ArrowTopRightOnSquareIcon} size="sm" />}
            />
          </VStack>
        </Drawer>
      ) : null}

      {toastMessage ? (
        <Stack
          role="status"
          aria-live="polite"
          paddingBlock={2}
          paddingInline={4}
          style={{
            position: "fixed",
            bottom: "var(--spacing-5)",
            right: "var(--spacing-5)",
            zIndex: 80,
            backgroundColor: "var(--color-background-inverted)",
            color: "var(--color-on-accent)",
            borderRadius: "var(--radius-full, 999px)",
            boxShadow: "var(--shadow-med, 0 8px 24px rgba(0,0,0,0.18))",
          }}
        >
          <Text size="xsm" weight="medium" color="inherit">
            {toastMessage}
          </Text>
        </Stack>
      ) : null}
    </VStack>
  );
}
