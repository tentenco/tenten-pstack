import { getCatalog, getSkillBySlug } from "@/data/catalog";
import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderOgCard } from "@/lib/ogCard";

export const dynamicParams = false;
export const dynamic = "force-static";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export function generateStaticParams(): { slug: string }[] {
  return getCatalog().skills.map((s) => ({ slug: s.slug }));
}

export default async function SkillOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);
  if (!skill) {
    return renderOgCard({
      kind: "skill",
      badge: "pstack collection",
      title: "/pstack",
      subtitle: "Rigorous engineering agent skills from @poteto",
      footerLeft: "Claude Code: /pstack:poteto-mode",
      footerRight: "tenten.co/pstack",
    });
  }
  const sampleCount = skill.curated.samples.length;
  return renderOgCard({
    kind: "skill",
    badge: `${skill.lineCount} lines · ${sampleCount} copy-ready prompt${sampleCount > 1 ? "s" : ""} · ${skill.curated.category.toUpperCase()}`,
    title: skill.slashCommand,
    subtitle: skill.curated.taglineEn,
    footerLeft: `Claude Code: ${skill.claudeCommand}`,
    footerRight: `tenten.co/pstack/skills/${slug}`,
  });
}
