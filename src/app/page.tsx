import { CatalogHomeView } from "@/components/CatalogHomeView";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog } from "@/data/catalog";
import { breadcrumbJsonLd, collectionJsonLd, skillListEntry } from "@/lib/seo";

const HOME_NAME = "pstack 互動技能工作台與 Prompt 指南";
const HOME_DESCRIPTION =
  "Lauren Tan (@poteto) 開源的 pstack：60 個 Agent skills、22 套 playbooks 與 24 項工程原則的繁中解說、可填空複製的 Prompt 工作台與情境路由器。";

export default function HomePage() {
  const catalog = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([]),
          collectionJsonLd({
            path: "",
            name: HOME_NAME,
            description: HOME_DESCRIPTION,
            meta: catalog.meta,
            entries: catalog.skills.map(skillListEntry),
          }),
        ]}
      />
      <CatalogHomeView
        meta={catalog.meta}
        skills={catalog.skills}
        principles={catalog.principles}
        playbooks={catalog.playbooks}
        agents={catalog.agents}
        automations={catalog.automations}
      />
    </>
  );
}
