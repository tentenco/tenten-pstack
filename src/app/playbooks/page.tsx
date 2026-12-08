import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PlaybooksView } from "@/components/PlaybooksView";
import { getCatalog } from "@/data/catalog";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata, playbookListEntry } from "@/lib/seo";

const PATH = "/playbooks";
const TITLE = "22 套 Playbooks、2 Subagents 與 benny";
const DESCRIPTION =
  "瀏覽 /poteto-mode 內建的全部 22 套工程 Playbooks、poteto-agent 與 Comment Sicko 子代理，以及 Slack 問題分流自動化套件 benny。";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  socialDescription: "瀏覽 /poteto-mode 內建的全部 22 套工程 Playbooks、poteto-agent 與 Comment Sicko。",
});

export default function PlaybooksPage() {
  const catalog = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "Playbooks", path: PATH }]),
          collectionJsonLd({
            path: PATH,
            name: `pstack ${TITLE}`,
            description: DESCRIPTION,
            meta: catalog.meta,
            entries: catalog.playbooks.map(playbookListEntry),
          }),
        ]}
      />
      <PlaybooksView
        playbooks={catalog.playbooks}
        agents={catalog.agents}
        automations={catalog.automations}
      />
    </>
  );
}
