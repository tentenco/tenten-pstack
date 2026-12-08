import rawCatalogJson from "@/data/generated/catalog.json";
import { CURATED_SKILLS } from "@/data/curated-skills";
import { CURATED_PRINCIPLES } from "@/data/curated-principles";
import {
  CURATED_AGENTS,
  CURATED_AUTOMATIONS,
  CURATED_PLAYBOOKS,
} from "@/data/curated-playbooks";
import {
  type EnrichedAgent,
  type EnrichedAutomation,
  type EnrichedPlaybook,
  type EnrichedPrinciple,
  type EnrichedSkill,
  type PlaybookCardSummary,
  type PlaybookRouteSummary,
  type PlaybookStackSummary,
  type PrincipleCardSummary,
  type PrincipleRouteSummary,
  type PrincipleStackSummary,
  type PromptSample,
  type PromptSampleDefaults,
  type RawCatalog,
  type RawGuide,
  type SkillCardSummary,
  type SkillRouteSummary,
  type SkillSizeSummary,
  type SkillStackSummary,
} from "@/domain/pstack";
import { RawCatalogSchema } from "@/domain/pstack.schemas";

export interface PstackCatalog {
  readonly meta: RawCatalog["meta"];
  readonly skills: readonly EnrichedSkill[];
  readonly principles: readonly EnrichedPrinciple[];
  readonly playbooks: readonly EnrichedPlaybook[];
  readonly agents: readonly EnrichedAgent[];
  readonly automations: readonly EnrichedAutomation[];
  readonly guides: readonly RawGuide[];
  readonly validStackSlugs: ReadonlySet<string>;
}

let cachedCatalog: PstackCatalog | null = null;

export function getCatalog(): PstackCatalog {
  if (cachedCatalog) {
    return cachedCatalog;
  }
  const parsed = RawCatalogSchema.parse(rawCatalogJson);

  const skills: EnrichedSkill[] = parsed.skills.map((skill) => {
    const curated = CURATED_SKILLS[skill.slug];
    if (!curated) {
      throw new Error(`Missing curated overlay for workflow skill: ${skill.slug}`);
    }
    return { ...skill, curated };
  });

  const principles: EnrichedPrinciple[] = parsed.principles.map((principle) => {
    const curated = CURATED_PRINCIPLES[principle.slug];
    if (!curated) {
      throw new Error(`Missing curated overlay for principle: ${principle.slug}`);
    }
    return { ...principle, curated };
  });

  const playbooks: EnrichedPlaybook[] = parsed.playbooks.map((playbook) => {
    const curated = CURATED_PLAYBOOKS[playbook.slug];
    if (!curated) {
      throw new Error(`Missing curated overlay for playbook: ${playbook.slug}`);
    }
    return { ...playbook, curated };
  });

  const agents: EnrichedAgent[] = parsed.agents.map((agent) => {
    const curated = CURATED_AGENTS[agent.slug];
    if (!curated) {
      throw new Error(`Missing curated overlay for agent: ${agent.slug}`);
    }
    return { ...agent, curated };
  });

  const automations: EnrichedAutomation[] = parsed.automations.map((automation) => {
    const curated = CURATED_AUTOMATIONS[automation.slug];
    if (!curated) {
      throw new Error(`Missing curated overlay for automation: ${automation.slug}`);
    }
    return { ...automation, curated };
  });

  const validStackSlugs = new Set<string>([
    ...skills.map((s) => s.slug),
    ...principles.map((p) => p.slug),
    ...playbooks.map((b) => `pb:${b.slug}`),
  ]);

  cachedCatalog = {
    meta: parsed.meta,
    skills,
    principles,
    playbooks,
    agents,
    automations,
    guides: parsed.guides,
    validStackSlugs,
  };
  return cachedCatalog;
}

export function getSkillBySlug(slug: string): EnrichedSkill | undefined {
  return getCatalog().skills.find((s) => s.slug === slug);
}

export function getPrincipleBySlug(slug: string): EnrichedPrinciple | undefined {
  return getCatalog().principles.find((p) => p.slug === slug);
}

export function getPlaybookBySlug(slug: string): EnrichedPlaybook | undefined {
  return getCatalog().playbooks.find((b) => b.slug === slug);
}

export function getAgentBySlug(slug: string): EnrichedAgent | undefined {
  return getCatalog().agents.find((a) => a.slug === slug);
}

export function getAutomationBySlug(slug: string): EnrichedAutomation | undefined {
  return getCatalog().automations.find((a) => a.slug === slug);
}

function toPromptSampleDefaults(sample: PromptSample): PromptSampleDefaults {
  return {
    template: sample.template,
    variables: sample.variables.map((variable) => ({
      key: variable.key,
      defaultValue: variable.defaultValue,
    })),
  };
}

export function toSkillCardSummary(skill: EnrichedSkill): SkillCardSummary {
  const { curated } = skill;
  return {
    slug: skill.slug,
    name: skill.name,
    slashCommand: skill.slashCommand,
    claudeCommand: skill.claudeCommand,
    description: skill.description,
    useWhenEn: skill.useWhenEn,
    lineCount: skill.lineCount,
    estTokens: skill.estTokens,
    referencedBy: {
      skills: skill.referencedBy.skills,
      playbooks: skill.referencedBy.playbooks,
    },
    sourcePath: skill.sourcePath,
    curated: {
      category: curated.category,
      ...(curated.featuredRank === undefined ? {} : { featuredRank: curated.featuredRank }),
      autoRoutedByPotetoMode: curated.autoRoutedByPotetoMode,
      ...(curated.multiModel === undefined ? {} : { multiModel: curated.multiModel }),
      titleZh: curated.titleZh,
      taglineZh: curated.taglineZh,
      taglineEn: curated.taglineEn,
      whenToUseZh: curated.whenToUseZh,
      tags: curated.tags,
      samples: [toPromptSampleDefaults(curated.samples[0])],
      sampleCount: curated.samples.length,
    },
  };
}

export function toSkillSizeSummary(skill: EnrichedSkill): SkillSizeSummary {
  return {
    slug: skill.slug,
    name: skill.name,
    charCount: skill.charCount,
    estTokens: skill.estTokens,
    disableModelInvocation: skill.disableModelInvocation,
    sourcePath: skill.sourcePath,
    curated: { titleZh: skill.curated.titleZh },
  };
}

export function toSkillStackSummary(skill: EnrichedSkill): SkillStackSummary {
  return {
    slug: skill.slug,
    name: skill.name,
    slashCommand: skill.slashCommand,
    claudeCommand: skill.claudeCommand,
    sourcePath: skill.sourcePath,
    charCount: skill.charCount,
    estTokens: skill.estTokens,
    curated: {
      titleZh: skill.curated.titleZh,
      taglineZh: skill.curated.taglineZh,
      taglineEn: skill.curated.taglineEn,
    },
  };
}

export function toSkillRouteSummary(skill: EnrichedSkill): SkillRouteSummary {
  return {
    slug: skill.slug,
    name: skill.name,
    slashCommand: skill.slashCommand,
    claudeCommand: skill.claudeCommand,
    useWhenEn: skill.useWhenEn,
    refs: { principles: skill.refs.principles },
    curated: {
      titleZh: skill.curated.titleZh,
      taglineZh: skill.curated.taglineZh,
      taglineEn: skill.curated.taglineEn,
      whenToUseZh: skill.curated.whenToUseZh,
      tags: skill.curated.tags,
    },
  };
}

export function toPlaybookCardSummary(playbook: EnrichedPlaybook): PlaybookCardSummary {
  const { curated } = playbook;
  return {
    slug: playbook.slug,
    title: playbook.title,
    label: playbook.label,
    summaryEn: playbook.summaryEn,
    stepCount: playbook.stepCount,
    lineCount: playbook.lineCount,
    sourcePath: playbook.sourcePath,
    refs: { skills: playbook.refs.skills },
    curated: {
      category: curated.category,
      titleZh: curated.titleZh,
      summaryZh: curated.summaryZh,
      triggerKeywords: curated.triggerKeywords,
      ...(curated.usedInThisBuild === undefined
        ? {}
        : { usedInThisBuild: curated.usedInThisBuild }),
      sample: toPromptSampleDefaults(curated.sample),
    },
  };
}

export function toPlaybookStackSummary(playbook: EnrichedPlaybook): PlaybookStackSummary {
  return {
    slug: playbook.slug,
    title: playbook.title,
    summaryEn: playbook.summaryEn,
    sourcePath: playbook.sourcePath,
    charCount: playbook.charCount,
    estTokens: playbook.estTokens,
    curated: {
      titleZh: playbook.curated.titleZh,
      summaryZh: playbook.curated.summaryZh,
    },
  };
}

export function toPlaybookRouteSummary(playbook: EnrichedPlaybook): PlaybookRouteSummary {
  return {
    slug: playbook.slug,
    title: playbook.title,
    label: playbook.label,
    summaryEn: playbook.summaryEn,
    stepCount: playbook.stepCount,
    lineCount: playbook.lineCount,
    refs: { principles: playbook.refs.principles },
    curated: {
      titleZh: playbook.curated.titleZh,
      summaryZh: playbook.curated.summaryZh,
      triggerKeywords: playbook.curated.triggerKeywords,
    },
  };
}

export function toPrincipleCardSummary(principle: EnrichedPrinciple): PrincipleCardSummary {
  const { curated } = principle;
  return {
    slug: principle.slug,
    shortName: principle.shortName,
    title: principle.title,
    group: principle.group,
    ruleEn: principle.ruleEn,
    lineCount: principle.lineCount,
    referencedBy: {
      skills: principle.referencedBy.skills,
      playbooks: principle.referencedBy.playbooks,
    },
    sourcePath: principle.sourcePath,
    githubUrl: principle.githubUrl,
    curated: {
      titleZh: curated.titleZh,
      ruleZh: curated.ruleZh,
      insteadOfZh: curated.insteadOfZh,
      insteadOfEn: curated.insteadOfEn,
      doThisZh: curated.doThisZh,
      doThisEn: curated.doThisEn,
      promptTemplate: curated.promptTemplate,
      ...(curated.usedInThisBuild === undefined
        ? {}
        : { usedInThisBuild: curated.usedInThisBuild }),
      ...(curated.buildEvidenceZh === undefined
        ? {}
        : { buildEvidenceZh: curated.buildEvidenceZh }),
      ...(curated.buildEvidenceEn === undefined
        ? {}
        : { buildEvidenceEn: curated.buildEvidenceEn }),
    },
  };
}

export function toPrincipleRouteSummary(principle: EnrichedPrinciple): PrincipleRouteSummary {
  return {
    slug: principle.slug,
    shortName: principle.shortName,
    title: principle.title,
    ruleEn: principle.ruleEn,
    curated: {
      titleZh: principle.curated.titleZh,
      ruleZh: principle.curated.ruleZh,
    },
  };
}

export function toPrincipleStackSummary(principle: EnrichedPrinciple): PrincipleStackSummary {
  return {
    ...toPrincipleRouteSummary(principle),
    sourcePath: principle.sourcePath,
    charCount: principle.charCount,
    estTokens: principle.estTokens,
  };
}
