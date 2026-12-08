import { getCatalog, getPlaybookBySlug } from "@/data/catalog";
import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderOgCard } from "@/lib/ogCard";

export const dynamicParams = false;
export const dynamic = "force-static";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export function generateStaticParams(): { slug: string }[] {
  return getCatalog().playbooks.map((playbook) => ({ slug: playbook.slug }));
}

function sentenceCase(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default async function PlaybookOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const playbook = getPlaybookBySlug(slug);
  if (!playbook) {
    return renderOgCard({
      kind: "playbook",
      badge: "pstack playbooks",
      title: "/poteto-mode playbooks",
      subtitle: "Step-by-step engineering playbooks from @poteto",
      footerLeft: "Runs through /poteto-mode",
      footerRight: "tenten.co/pstack/playbooks",
    });
  }
  return renderOgCard({
    kind: "playbook",
    badge:
      playbook.stepCount > 0
        ? `${playbook.stepCount} steps · ${playbook.curated.category.toUpperCase()}`
        : playbook.curated.category.toUpperCase(),
    title: playbook.title,
    subtitle: sentenceCase(playbook.summaryEn),
    footerLeft: "Runs through /poteto-mode",
    footerRight: `tenten.co/pstack/playbooks/${slug}`,
  });
}
