import type { Metadata } from "next";
import { CatalogHomeView } from "@/components/CatalogHomeView";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog, toSkillCardSummary } from "@/data/catalog";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  contentModifiedDate,
  homeDescription,
  HOME_NAME,
  HOME_TITLE,
  pageMetadata,
  SITE_LAUNCH_DATE,
  skillListEntry,
} from "@/lib/seo";

const HOME_DESCRIPTION = homeDescription(getCatalog().meta);

export const metadata: Metadata = pageMetadata({
  title: HOME_TITLE,
  isTitleAbsolute: true,
  description: HOME_DESCRIPTION,
  path: "",
  hasMarkdownTwin: true,
});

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
        skills={catalog.skills.map(toSkillCardSummary)}
        principleCount={catalog.principles.length}
        playbookCount={catalog.playbooks.length}
        agentCount={catalog.agents.length}
        automationCount={catalog.automations.length}
        publishedDate={SITE_LAUNCH_DATE}
        modifiedDate={contentModifiedDate(catalog.meta)}
      />
    </>
  );
}
