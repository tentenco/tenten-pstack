import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PrinciplesView } from "@/components/PrinciplesView";
import { getCatalog } from "@/data/catalog";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata } from "@/lib/seo";

const PATH = "/principles";
const TITLE = "24 項底層工程原則";
const DESCRIPTION =
  "pstack 24 條獨立葉節點工程原則：核心思維、系統架構、驗證證據、委派自治與元規則，含反模式對照、實際引用次數與一鍵複製 Prompt。";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  socialDescription: "pstack 24 條獨立葉節點工程原則，含反模式對照、引用次數與提醒 Prompt。",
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
            name: `pstack ${TITLE}`,
            description: DESCRIPTION,
            meta: catalog.meta,
            entries: catalog.principles.map((principle) => ({
              name: `${principle.curated.titleZh}（${principle.title}）`,
              path: `${PATH}#${principle.slug}`,
            })),
          }),
        ]}
      />
      <PrinciplesView principles={catalog.principles} />
    </>
  );
}
