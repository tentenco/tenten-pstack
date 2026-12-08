import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PlaybookDetailView } from "@/components/PlaybookDetailView";
import { getCatalog, getPlaybookBySlug } from "@/data/catalog";
import { loadEntryDetail } from "@/data/details.server";
import { articleJsonLd, breadcrumbJsonLd, pageMetadata, upstreamSourceJsonLd } from "@/lib/seo";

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
    title: `Playbook: ${pb.curated.titleZh}（${pb.title}）`,
    description: `${pb.curated.summaryZh} pstack /poteto-mode 的「${pb.title}」Playbook，共 ${pb.stepCount} 個步驟，附可直接複製的 Prompt 範例。`,
    path: `/playbooks/${pb.slug}`,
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
            headline: `${playbook.curated.titleZh}（${playbook.title}）Playbook`,
            description: playbook.curated.summaryZh,
            meta,
            about: upstreamSourceJsonLd(meta, {
              name: playbook.title,
              description: playbook.summaryEn,
              githubUrl: playbook.githubUrl,
            }),
          }),
        ]}
      />
      <PlaybookDetailView playbook={playbook} detail={detail} />
    </>
  );
}
