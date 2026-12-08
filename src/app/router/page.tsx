import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { RouterView } from "@/components/RouterView";
import {
  getCatalog,
  toPlaybookRouteSummary,
  toPrincipleRouteSummary,
  toSkillRouteSummary,
} from "@/data/catalog";
import { breadcrumbJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";

const PATH = "/router";
const TITLE = "pstack 情境路由器：輸入任務，找到該用的技能";
const DESCRIPTION =
  "不確定該用哪個 pstack 技能？用中文或英文描述你的工程任務，路由器會配對適合的 Playbook、技能與原則，並產生 Cursor、Claude Code 或 Codex 寫法的 Prompt。";

export const metadata: Metadata = pageMetadata({
  title: `${TITLE} | Tenten`,
  isTitleAbsolute: true,
  description: DESCRIPTION,
  path: PATH,
});

export default function RouterPage() {
  const catalog = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "情境路由器", path: PATH }]),
          webApplicationJsonLd({ path: PATH, name: TITLE, description: DESCRIPTION }),
        ]}
      />
      <RouterView
        skills={catalog.skills.map(toSkillRouteSummary)}
        playbooks={catalog.playbooks.map(toPlaybookRouteSummary)}
        principles={catalog.principles.map(toPrincipleRouteSummary)}
      />
    </>
  );
}
