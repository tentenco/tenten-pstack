import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PlaybooksView } from "@/components/PlaybooksView";
import { getCatalog, toPlaybookCardSummary } from "@/data/catalog";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata, playbookListEntry } from "@/lib/seo";

const PATH = "/playbooks";
const TITLE = "pstack Playbooks：/poteto-mode 內建的 22 套工程流程";
const DESCRIPTION =
  "pstack 的 /poteto-mode 會依任務挑一套 Playbook 執行。這裡列出全部 22 套 Playbooks 的用途與觸發 Prompt，以及 2 個 subagents 和 Slack 自動化套件 benny。";

export const metadata: Metadata = pageMetadata({
  title: `${TITLE} | Tenten`,
  isTitleAbsolute: true,
  description: DESCRIPTION,
  path: PATH,
  hasMarkdownTwin: true,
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
            name: TITLE,
            description: DESCRIPTION,
            meta: catalog.meta,
            entries: catalog.playbooks.map(playbookListEntry),
          }),
        ]}
      />
      <PlaybooksView
        playbooks={catalog.playbooks.map(toPlaybookCardSummary)}
        agents={catalog.agents}
        automations={catalog.automations}
      />
    </>
  );
}
