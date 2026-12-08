import type { Metadata } from "next";
import { GuideView } from "@/components/GuideView";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog, toSkillSizeSummary } from "@/data/catalog";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  contentModifiedDate,
  pageMetadata,
  SITE_LAUNCH_DATE,
} from "@/lib/seo";

const PATH = "/guide";
const HEADLINE = "pstack 教學：第一次使用 5 步、情境速查表與 Token 成本";
const DESCRIPTION =
  "pstack 教學：第一次使用的 5 個步驟、22 種情境該用哪個指令的速查表、3 組多技能串聯演練，以及每個技能實測的 Token 大小。";

export const metadata: Metadata = pageMetadata({
  title: `${HEADLINE} | Tenten`,
  isTitleAbsolute: true,
  description: DESCRIPTION,
  path: PATH,
  hasMarkdownTwin: true,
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
            headline: HEADLINE,
            description: DESCRIPTION,
            meta: catalog.meta,
          }),
        ]}
      />
      <GuideView
        meta={catalog.meta}
        skills={catalog.skills.map(toSkillSizeSummary)}
        guides={catalog.guides}
        publishedDate={SITE_LAUNCH_DATE}
        modifiedDate={contentModifiedDate(catalog.meta)}
      />
    </>
  );
}
