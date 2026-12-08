import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PrinciplesView } from "@/components/PrinciplesView";
import { getCatalog, toPrincipleCardSummary } from "@/data/catalog";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata } from "@/lib/seo";

const PATH = "/principles";
const TITLE = "pstack 的 24 條工程原則：反模式對照與提醒 Prompt";
const DESCRIPTION =
  "pstack 的 24 條工程原則，分成核心思維、系統架構、驗證證據、委派自治與元規則五組。每條都附「避免什麼、改成什麼」的對照、被引用次數與可複製的提醒 Prompt。";

export const metadata: Metadata = pageMetadata({
  title: `${TITLE} | Tenten`,
  isTitleAbsolute: true,
  description: DESCRIPTION,
  path: PATH,
  hasMarkdownTwin: true,
});

export default function PrinciplesPage() {
  const catalog = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "工程原則", path: PATH }]),
          collectionJsonLd({
            path: PATH,
            name: TITLE,
            description: DESCRIPTION,
            meta: catalog.meta,
            entries: catalog.principles.map((principle) => ({
              name: `${principle.curated.titleZh}（${principle.title}）`,
              path: `${PATH}#${principle.slug}`,
            })),
          }),
        ]}
      />
      <PrinciplesView principles={catalog.principles.map(toPrincipleCardSummary)} />
    </>
  );
}
