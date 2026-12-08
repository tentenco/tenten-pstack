import type { Metadata } from "next";
import { GuideView } from "@/components/GuideView";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog } from "@/data/catalog";
import { articleJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

const PATH = "/guide";
const TITLE = "實戰上手指南：速查表、串聯演練與 Token 成本";
const DESCRIPTION =
  "pstack 三種呼叫方式與 disable-model-invocation 機制、22 種情境速查決策表、3 組完整多技能串聯演練，以及實測字元與預估 Token 成本儀表板。";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  socialTitle: "pstack 實戰上手指南：速查表、串聯演練與 Token 成本 | Tenten",
  socialDescription: "3 種呼叫方式、22 情境速查表、3 組端到端串聯演練與實測 Token 成本儀表板。",
  type: "article",
});

export default function GuidePage() {
  const catalog = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "實戰指南", path: PATH }]),
          articleJsonLd({
            path: PATH,
            headline: `pstack ${TITLE}`,
            description: DESCRIPTION,
            meta: catalog.meta,
          }),
        ]}
      />
      <GuideView meta={catalog.meta} skills={catalog.skills} guides={catalog.guides} />
    </>
  );
}
