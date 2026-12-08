import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { StackBuilderView } from "@/components/StackBuilderView";
import { getCatalog } from "@/data/catalog";
import { breadcrumbJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";

const PATH = "/stack";
const TITLE = "我的 Stack Builder（免登入 URL 分享）";
const DESCRIPTION =
  "挑選常用的 pstack 技能與預設組合，生成免登入分享連結 `?stack=...`，一鍵匯出 Markdown 與 AGENTS.md 片段。";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  socialDescription: "挑選常用 pstack 技能組合，生成免登入分享連結並匯出 Markdown / AGENTS.md。",
});

export default function StackPage() {
  const catalog = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "Stack Builder", path: PATH }]),
          webApplicationJsonLd({ path: PATH, name: `pstack ${TITLE}`, description: DESCRIPTION }),
        ]}
      />
      <StackBuilderView
        skills={catalog.skills}
        principles={catalog.principles}
        playbooks={catalog.playbooks}
      />
    </>
  );
}
