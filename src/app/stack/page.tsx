import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { StackBuilderView } from "@/components/StackBuilderView";
import {
  getCatalog,
  toPlaybookStackSummary,
  toPrincipleStackSummary,
  toSkillStackSummary,
} from "@/data/catalog";
import { breadcrumbJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";

const PATH = "/stack";
const TITLE = "pstack Stack Builder：挑選技能組合並用網址分享";
const DESCRIPTION =
  "從 pstack 的技能、Playbooks 與原則中挑出常用組合，或載入 Tenten 推薦的 5 組情境組合。不必登入就能用網址分享，並匯出 Markdown 或 AGENTS.md 片段。";

export const metadata: Metadata = pageMetadata({
  title: `${TITLE} | Tenten`,
  isTitleAbsolute: true,
  description: DESCRIPTION,
  path: PATH,
});

export default function StackPage() {
  const catalog = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "Stack Builder", path: PATH }]),
          webApplicationJsonLd({ path: PATH, name: TITLE, description: DESCRIPTION }),
        ]}
      />
      <StackBuilderView
        skills={catalog.skills.map(toSkillStackSummary)}
        principles={catalog.principles.map(toPrincipleStackSummary)}
        playbooks={catalog.playbooks.map(toPlaybookStackSummary)}
      />
    </>
  );
}
