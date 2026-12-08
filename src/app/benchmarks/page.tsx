import type { Metadata } from "next";
import { BenchmarksView } from "@/components/BenchmarksView";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog } from "@/data/catalog";
import { articleJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

const PATH = "/benchmarks";
const TITLE = "競品對標與高黏度設計";
const DESCRIPTION =
  "比較 cursor.directory、skills.sh、prompts.chat、smithery.ai 與原始 GitHub README，拆解六項提升書籤留存與社群分享的產品機制。";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  socialDescription:
    "對照 OpenFabrica pstack-guide、cursor.directory、skills.sh、prompts.chat、smithery.ai 與原始 GitHub README。",
  type: "article",
});

export default function BenchmarksPage() {
  const { meta } = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "競品對標", path: PATH }]),
          articleJsonLd({ path: PATH, headline: `pstack ${TITLE}`, description: DESCRIPTION, meta }),
        ]}
      />
      <BenchmarksView />
    </>
  );
}
