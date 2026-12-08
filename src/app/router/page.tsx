import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { RouterView } from "@/components/RouterView";
import { getCatalog } from "@/data/catalog";
import { breadcrumbJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";

const PATH = "/router";
const TITLE = "情境路由器（/poteto-help 模擬器）";
const DESCRIPTION =
  "用中文或英文輸入你的工程任務，即時配對最適合的 pstack Playbook、子技能與原則，並產生 Cursor、Claude Code 或通用語法 Prompt。";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  socialDescription: "輸入你的工程任務，即時配對最適合的 pstack Playbook、子技能與 Prompt。",
});

export default function RouterPage() {
  const catalog = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "情境路由器", path: PATH }]),
          webApplicationJsonLd({ path: PATH, name: `pstack ${TITLE}`, description: DESCRIPTION }),
        ]}
      />
      <RouterView
        skills={catalog.skills}
        playbooks={catalog.playbooks}
        principles={catalog.principles}
      />
    </>
  );
}
