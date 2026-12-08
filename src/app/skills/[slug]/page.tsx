import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SkillDetailView } from "@/components/SkillDetailView";
import { EXPERIMENT_SKILL_RESULTS } from "@/data/benchmarks-and-experiment";
import { getCatalog, getSkillBySlug } from "@/data/catalog";
import { loadEntryDetail } from "@/data/details.server";
import type { EnrichedSkill } from "@/domain/pstack";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  contentModifiedDate,
  fittedDescription,
  fittedTitle,
  pageMetadata,
  SITE_LAUNCH_DATE,
  upstreamSourceJsonLd,
} from "@/lib/seo";
import { skillDefinition } from "@/lib/siteFacts";

function skillHeadline(skill: EnrichedSkill): string {
  return `${skill.slashCommand} ${skill.curated.titleZh}：用法與 Prompt 範例`;
}

function skillTitle(skill: EnrichedSkill): string {
  const name = `${skill.slashCommand} ${skill.curated.titleZh}`;
  return fittedTitle([
    `${name}：用法與 Prompt 範例 | pstack · Tenten`,
    `${name}：用法與範例 | pstack`,
    `${name} | pstack`,
  ]);
}

function skillDescription(skill: EnrichedSkill): string {
  const definition = skillDefinition(skill).zh;
  return fittedDescription([
    `${definition}附 ${skill.curated.samples.length} 個可複製的 Prompt 範例。`,
    definition,
    `pstack 技能 ${skill.slashCommand}：${skill.curated.taglineZh}`,
  ]);
}

export function generateStaticParams(): { slug: string }[] {
  return getCatalog().skills.map((skill) => ({ slug: skill.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);
  if (!skill) {
    return { title: "Skill not found" };
  }
  return pageMetadata({
    title: skillTitle(skill),
    isTitleAbsolute: true,
    description: skillDescription(skill),
    path: `/skills/${skill.slug}`,
    hasMarkdownTwin: true,
    socialTitle: `${skill.slashCommand} ${skill.curated.titleZh} | pstack 中文指南`,
    socialDescription: skill.curated.taglineZh,
    type: "article",
    imagePath: `/skills/${skill.slug}/opengraph-image`,
  });
}

export default async function SkillDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const catalog = getCatalog();
  const idx = catalog.skills.findIndex((s) => s.slug === slug);
  if (idx === -1) {
    notFound();
  }
  const skill = catalog.skills[idx];
  if (!skill) {
    notFound();
  }
  const detail = loadEntryDetail("skill", skill.slug);
  if (!detail) {
    notFound();
  }

  const skillMap = new Map(catalog.skills.map((s) => [s.slug, s]));
  const principleMap = new Map(catalog.principles.map((p) => [p.slug, p]));
  const playbookMap = new Map(catalog.playbooks.map((p) => [p.slug, p]));

  const relatedSkills = skill.refs.skills
    .map((s) => skillMap.get(s))
    .filter((s): s is NonNullable<typeof s> => s !== undefined)
    .map((s) => ({ slug: s.slug, titleZh: s.curated.titleZh }));

  const relatedPrinciples = skill.refs.principles
    .map((p) => principleMap.get(p))
    .filter((p): p is NonNullable<typeof p> => p !== undefined)
    .map((p) => ({ slug: p.slug, shortName: p.shortName, titleZh: p.curated.titleZh }));

  const relatedPlaybooks = skill.refs.playbooks
    .map((p) => playbookMap.get(p))
    .filter((p): p is NonNullable<typeof p> => p !== undefined)
    .map((p) => ({ slug: p.slug, titleZh: p.curated.titleZh }));

  const referencingPlaybooks = skill.referencedBy.playbooks
    .map((p) => playbookMap.get(p))
    .filter((p): p is NonNullable<typeof p> => p !== undefined)
    .map((p) => ({ slug: p.slug, titleZh: p.curated.titleZh }));

  const experimentResult = EXPERIMENT_SKILL_RESULTS.find(
    (result) => result.kind === "skill" && result.slug === skill.slug && result.applied !== "skipped",
  );
  const fieldNote = experimentResult
    ? {
        whatWeDidZh: experimentResult.whatWeDidZh,
        whatWeDidEn: experimentResult.whatWeDidEn,
        frictionZh: experimentResult.frictionZh,
        frictionEn: experimentResult.frictionEn,
        evidencePath: experimentResult.evidencePath,
      }
    : null;

  const prev = idx > 0 ? catalog.skills[idx - 1] : undefined;
  const next = idx < catalog.skills.length - 1 ? catalog.skills[idx + 1] : undefined;

  const path = `/skills/${skill.slug}`;

  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: `${skill.slashCommand} ${skill.curated.titleZh}`, path }]),
          articleJsonLd({
            path,
            headline: skillHeadline(skill),
            description: skillDescription(skill),
            meta: catalog.meta,
            imagePath: `${path}/opengraph-image`,
            about: upstreamSourceJsonLd(catalog.meta, {
              name: skill.name,
              description: skill.description,
              githubUrl: skill.githubUrl,
            }),
          }),
        ]}
      />
      <SkillDetailView
        skill={skill}
        detail={detail}
        relatedSkills={relatedSkills}
        relatedPrinciples={relatedPrinciples}
        relatedPlaybooks={relatedPlaybooks}
        referencingPlaybooks={referencingPlaybooks}
        fieldNote={fieldNote}
        meta={catalog.meta}
        publishedDate={SITE_LAUNCH_DATE}
        modifiedDate={contentModifiedDate(catalog.meta)}
        prevSkill={prev ? { slug: prev.slug, titleZh: prev.curated.titleZh } : null}
        nextSkill={next ? { slug: next.slug, titleZh: next.curated.titleZh } : null}
      />
    </>
  );
}
