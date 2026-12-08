import type { Metadata } from "next";
import { ExperimentView } from "@/components/ExperimentView";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog } from "@/data/catalog";
import { loadDecisionLog } from "@/data/details.server";
import { articleJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

const PATH = "/experiment";
const TITLE = "實戰實驗：用 pstack 打造 pstack 網站";
const DESCRIPTION =
  "公開我們實際套用 pstack skills 建置 tenten.co/pstack 的真實 decisions.tsv 稽核紀錄、逐項 ROI 評估與跨工具轉譯表。";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  socialTitle: `${TITLE} | Tenten`,
  socialDescription: "公開建置 tenten.co/pstack 的真實 decisions.tsv 稽核紀錄與跨工具轉譯表。",
  type: "article",
});

export default function ExperimentPage() {
  const catalog = getCatalog();
  const { rows, rawTsv } = loadDecisionLog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "實戰實驗", path: PATH }]),
          articleJsonLd({ path: PATH, headline: TITLE, description: DESCRIPTION, meta: catalog.meta }),
        ]}
      />
      <ExperimentView
        rows={rows}
        rawTsv={rawTsv}
        version={catalog.meta.version}
        shortCommit={catalog.meta.shortCommit}
      />
    </>
  );
}
