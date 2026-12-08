import type { Metadata } from "next";
import { Figtree, JetBrains_Mono, Noto_Sans_TC } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import { AppProvider } from "@/components/AppProvider";
import { SiteChrome } from "@/components/SiteChrome";
import { getCatalog } from "@/data/catalog";
import { GA_MEASUREMENT_ID, OFFICIAL_SITE_URL } from "@/domain/pstack";
import { COLOR_MODE_BOOTSTRAP } from "@/lib/colorMode";
import { homeDescription, HOME_TITLE } from "@/lib/seo";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-figtree",
  display: "swap",
});

const notoSansTc = Noto_Sans_TC({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-noto-tc",
  display: "swap",
  preload: false,
});

const GA_BOOTSTRAP = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`;

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

const HOME_DESCRIPTION = homeDescription(getCatalog().meta);

export const metadata: Metadata = {
  metadataBase: new URL(OFFICIAL_SITE_URL),
  title: {
    default: HOME_TITLE,
    template: "%s | pstack · Tenten",
  },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: OFFICIAL_SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    url: OFFICIAL_SITE_URL,
    siteName: "Tenten / pstack",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  const { version, shortCommit } = getCatalog().meta;
  return (
    <html
      lang="zh-Hant"
      className={`${figtree.variable} ${notoSansTc.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: COLOR_MODE_BOOTSTRAP }} />
        <AppProvider>
          <SiteChrome version={version} shortCommit={shortCommit}>
            {children}
          </SiteChrome>
        </AppProvider>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="lazyOnload"
        />
        <Script id="ga4-bootstrap" strategy="lazyOnload">
          {GA_BOOTSTRAP}
        </Script>
      </body>
    </html>
  );
}
