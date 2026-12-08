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
  type RawCatalog,
  type RawGuide,
  RawCatalogSchema,
} from "@/domain/pstack";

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
