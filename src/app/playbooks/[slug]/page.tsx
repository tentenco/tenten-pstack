import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PlaybookDetailView } from "@/components/PlaybookDetailView";
import { getCatalog, getPlaybookBySlug } from "@/data/catalog";
import { loadEntryDetail } from "@/data/details.server";
import { PLAYBOOK_STEPS_ZH } from "@/data/playbook-steps-zh";
import type { EnrichedPlaybook } from "@/domain/pstack";
import {
  articleJsonLd,
  bilingualTitle,
  breadcrumbJsonLd,
  contentModifiedDate,
  fittedDescription,
  fittedTitle,
  pageMetadata,
  SITE_LAUNCH_DATE,
  upstreamSourceJsonLd,
} from "@/lib/seo";

function playbookName(playbook: EnrichedPlaybook): string {
  return `${bilingualTitle(playbook.curated.titleZh, playbook.title)}Playbook`.replace(
    /([^）])Playbook$/,
    "$1 Playbook",
  );
}

function playbookSubject(playbook: EnrichedPlaybook): string {
  return playbook.stepCount > 0 ? `${playbook.stepCount} 個步驟與 Prompt` : "用法與 Prompt";
}

function playbookHeadline(playbook: EnrichedPlaybook): string {
  return `${playbookName(playbook)}：${playbookSubject(playbook)}`;
}

function playbookTitle(playbook: EnrichedPlaybook): string {
  return fittedTitle([
    `${playbookHeadline(playbook)} | pstack · Tenten`,
    `${playbookHeadline(playbook)} | pstack`,
    `${playbook.curated.titleZh} Playbook：${playbookSubject(playbook)} | pstack`,
    `${playbook.curated.titleZh} Playbook | pstack`,
  ]);
}

function playbookDescription(playbook: EnrichedPlaybook): string {
  const stepNote = playbook.stepCount > 0 ? `，共 ${playbook.stepCount} 個步驟` : "";
  const lead = `pstack /poteto-mode 的「${playbook.curated.titleZh}」Playbook${stepNote}。`;
  return fittedDescription([
    `${lead}${playbook.curated.summaryZh}`,
    `pstack Playbook：${playbook.curated.summaryZh}`,
    playbook.curated.summaryZh,
  ]);
}

export function generateStaticParams(): { slug: string }[] {
  return getCatalog().playbooks.map((pb) => ({ slug: pb.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pb = getPlaybookBySlug(slug);
  if (!pb) {
    return { title: "Playbook not found" };
  }
  return pageMetadata({
    title: playbookTitle(pb),
    isTitleAbsolute: true,
    description: playbookDescription(pb),
    path: `/playbooks/${pb.slug}`,
    hasMarkdownTwin: true,
    imagePath: `/playbooks/${pb.slug}/opengraph-image`,
    socialDescription: pb.curated.summaryZh,
    type: "article",
  });
}

export default async function PlaybookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const playbook = getPlaybookBySlug(slug);
  if (!playbook) {
    notFound();
  }
  const detail = loadEntryDetail("playbook", playbook.slug);
  if (!detail) {
    notFound();
  }
  const { meta } = getCatalog();
  const path = `/playbooks/${playbook.slug}`;
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([
            { name: "Playbooks", path: "/playbooks" },
            { name: playbook.curated.titleZh, path },
          ]),
          articleJsonLd({
            path,
            headline: playbookHeadline(playbook),
            description: playbookDescription(playbook),
            meta,
            imagePath: `${path}/opengraph-image`,
            about: upstreamSourceJsonLd(meta, {
              name: playbook.title,
              description: playbook.summaryEn,
              githubUrl: playbook.githubUrl,
            }),
          }),
        ]}
      />
      <PlaybookDetailView
        playbook={playbook}
        detail={detail}
        stepsZh={PLAYBOOK_STEPS_ZH[playbook.slug] ?? []}
        meta={meta}
        publishedDate={SITE_LAUNCH_DATE}
        modifiedDate={contentModifiedDate(meta)}
      />
    </>
  );
}
