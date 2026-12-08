import type { Metadata } from "next";
import { Figtree, JetBrains_Mono, Noto_Sans_TC } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import { AppProvider } from "@/components/AppProvider";
import { type SearchIndexItem, SiteChrome } from "@/components/SiteChrome";
import { getCatalog } from "@/data/catalog";
import { GA_MEASUREMENT_ID, OFFICIAL_SITE_URL } from "@/domain/pstack";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

const notoSansTc = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-tc",
  display: "swap",
});

const GA_BOOTSTRAP = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`;

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(OFFICIAL_SITE_URL),
  title: {
    default: "pstack 互動技能工作台與 Prompt 指南 | Tenten",
    template: "%s | pstack · Tenten",
  },
  description:
    "探索 Lauren Tan (@poteto) 開源的 pstack 60 個 Agent skills、22 套 playbooks 與 24 項工程原則。提供繁中解說、填空即複製的 Prompt 工作台、情境路由器與跨工具語法（Cursor / Claude Code / Codex / Antigravity）。",
  alternates: {
    canonical: OFFICIAL_SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    alternateLocale: "en_US",
    url: OFFICIAL_SITE_URL,
    siteName: "Tenten / pstack",
    title: "pstack 互動技能工作台與 Prompt 指南 | Tenten",
    description:
      "60 個 Agent skills、22 套 playbooks、2 個 subagents。可編輯變數 Prompt、情境路由、免登入 URL 分享 Stack。",
  },
  twitter: {
    card: "summary_large_image",
    title: "pstack 互動技能工作台 | Tenten",
    description:
      "想跑得快，先走得深。完整收錄 @poteto 的 pstack 技能集與直接複製的 Prompt 工作台。",
  },
};

function buildSearchIndex(): {
  items: SearchIndexItem[];
  version: string;
  shortCommit: string;
} {
  const catalog = getCatalog();
  const items: SearchIndexItem[] = [
    ...catalog.skills.map((s) => ({
      id: `skill:${s.slug}`,
      kind: "skill" as const,
      slug: s.slug,
      stackKey: s.slug,
      command: s.slashCommand,
      titleZh: s.curated.titleZh,
      titleEn: s.name,
      summaryZh: s.curated.taglineZh,
      summaryEn: s.curated.taglineEn,
      href: `/skills/${s.slug}`,
      sourcePath: s.sourcePath,
      keywords: [s.claudeCommand, ...s.curated.tags, s.useWhenEn].join(" "),
    })),
    ...catalog.playbooks.map((p) => ({
      id: `playbook:${p.slug}`,
      kind: "playbook" as const,
      slug: p.slug,
      stackKey: `pb:${p.slug}`,
      command: `pb:${p.slug}`,
      titleZh: p.curated.titleZh,
      titleEn: p.title,
      summaryZh: p.curated.summaryZh,
      summaryEn: p.summaryEn,
      href: `/playbooks/${p.slug}`,
      sourcePath: p.sourcePath,
      keywords: p.curated.triggerKeywords.join(" "),
    })),
    ...catalog.principles.map((p) => ({
      id: `principle:${p.slug}`,
      kind: "principle" as const,
      slug: p.slug,
      stackKey: p.slug,
      command: p.shortName,
      titleZh: p.curated.titleZh,
      titleEn: p.title,
      summaryZh: p.curated.ruleZh,
      summaryEn: p.ruleEn,
      href: `/principles#${p.slug}`,
      sourcePath: p.sourcePath,
      keywords: `${p.group} ${p.slashCommand} ${p.ruleEn}`,
    })),
    ...catalog.agents.map((a) => ({
      id: `agent:${a.slug}`,
      kind: "agent" as const,
      slug: a.slug,
      stackKey: `agent:${a.slug}`,
      command: a.slug,
      titleZh: a.curated.titleZh,
      titleEn: a.name,
      summaryZh: a.curated.summaryZh,
      summaryEn: a.description,
      href: "/playbooks#subagents",
      sourcePath: a.sourcePath,
      keywords: `subagent ${a.curated.claudeName}`,
    })),
    ...catalog.automations.map((a) => ({
      id: `automation:${a.slug}`,
      kind: "automation" as const,
      slug: a.slug,
      stackKey: `auto:${a.slug}`,
      command: a.slug,
      titleZh: a.curated.titleZh,
      titleEn: a.name,
      summaryZh: a.curated.summaryZh,
      summaryEn: a.description,
      href: "/playbooks#automations",
      sourcePath: a.sourcePath,
      keywords: "slack automation cursor triage bug",
    })),
  ];
  return {
    items,
    version: catalog.meta.version,
    shortCommit: catalog.meta.shortCommit,
  };
}

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  const { items, version, shortCommit } = buildSearchIndex();
  return (
    <html
      lang="zh-Hant"
      className={`${figtree.variable} ${notoSansTc.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <AppProvider>
          <SiteChrome searchItems={items} version={version} shortCommit={shortCommit}>
            {children}
          </SiteChrome>
        </AppProvider>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-bootstrap" strategy="afterInteractive">
          {GA_BOOTSTRAP}
        </Script>
      </body>
    </html>
  );
}
