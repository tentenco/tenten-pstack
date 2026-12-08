import { z } from "zod";
import { PRINCIPLE_GROUP_IDS } from "./pstack";

const PrincipleGroupSchema = z.enum(PRINCIPLE_GROUP_IDS);

const CrossRefSchema = z.object({
  skills: z.array(z.string()),
  principles: z.array(z.string()),
  playbooks: z.array(z.string()),
});

const ReferencedBySchema = z.object({
  skills: z.array(z.string()),
  playbooks: z.array(z.string()),
});

export const RawSkillSchema = z.object({
  kind: z.literal("skill"),
  slug: z.string().min(1),
  name: z.string().min(1),
  slashCommand: z.string().min(2),
  claudeCommand: z.string().min(2),
  description: z.string(),
  useWhenEn: z.string(),
  readmeExample: z.string().nullable(),
  disableModelInvocation: z.boolean(),
  icon: z.string().nullable(),
  color: z.string().nullable(),
  paths: z.array(z.string()),
  lineCount: z.number().int().positive(),
  charCount: z.number().int().positive(),
  estTokens: z.number().int().positive(),
  wordCount: z.number().int().nonnegative(),
  extraFileCount: z.number().int().nonnegative(),
  refs: CrossRefSchema,
  referencedBy: ReferencedBySchema,
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawSkill = z.infer<typeof RawSkillSchema>;

export const RawPrincipleSchema = z.object({
  kind: z.literal("principle"),
  slug: z.string().min(1),
  shortName: z.string().min(1),
  title: z.string().min(1),
  group: PrincipleGroupSchema,
  ruleEn: z.string(),
  description: z.string(),
  slashCommand: z.string().min(2),
  claudeCommand: z.string().min(2),
  disableModelInvocation: z.boolean(),
  lineCount: z.number().int().positive(),
  charCount: z.number().int().positive(),
  estTokens: z.number().int().positive(),
  wordCount: z.number().int().nonnegative(),
  refs: CrossRefSchema,
  referencedBy: ReferencedBySchema,
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawPrinciple = z.infer<typeof RawPrincipleSchema>;

export const RawPlaybookSchema = z.object({
  kind: z.literal("playbook"),
  slug: z.string().min(1),
  title: z.string().min(1),
  label: z.string().min(1),
  summaryEn: z.string(),
  stepCount: z.number().int().nonnegative(),
  lineCount: z.number().int().positive(),
  charCount: z.number().int().positive(),
  estTokens: z.number().int().positive(),
  wordCount: z.number().int().nonnegative(),
  refs: CrossRefSchema,
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawPlaybook = z.infer<typeof RawPlaybookSchema>;

export const RawAgentSchema = z.object({
  kind: z.literal("agent"),
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  model: z.string().nullable(),
  isBackground: z.boolean(),
  lineCount: z.number().int().positive(),
  charCount: z.number().int().positive(),
  estTokens: z.number().int().positive(),
  wordCount: z.number().int().nonnegative(),
  refs: CrossRefSchema,
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawAgent = z.infer<typeof RawAgentSchema>;

export const RawAutomationSchema = z.object({
  kind: z.literal("automation"),
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  cursorOnly: z.boolean(),
  fileCount: z.number().int().positive(),
  lineCount: z.number().int().positive(),
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawAutomation = z.infer<typeof RawAutomationSchema>;

export const RawGuideSchema = z.object({
  slug: z.string().min(1),
  order: z.number().int().nonnegative(),
  title: z.string().min(1),
  lineCount: z.number().int().positive(),
  charCount: z.number().int().positive(),
  estTokens: z.number().int().positive(),
  wordCount: z.number().int().nonnegative(),
  sourcePath: z.string(),
  githubUrl: z.string().url(),
});
export type RawGuide = z.infer<typeof RawGuideSchema>;

export const RawCatalogSchema = z.object({
  meta: z.object({
    name: z.string(),
    displayName: z.string(),
    version: z.string(),
    description: z.string(),
    author: z.string(),
    authorHandle: z.string(),
    license: z.string(),
    homepage: z.string().url(),
    repository: z.string().url(),
    commit: z.string(),
    shortCommit: z.string(),
    commitDate: z.string(),
    counts: z.object({
      totalSkills: z.number().int(),
      workflowSkills: z.number().int(),
      principles: z.number().int(),
      playbooks: z.number().int(),
      agents: z.number().int(),
      automations: z.number().int(),
      guides: z.number().int(),
    }),
    contextBenchmarks: z.object({
      potetoModeChars: z.number().int().nonnegative(),
      workerChars: z.number().int().nonnegative(),
      claudeAdapterChars: z.number().int().nonnegative(),
      avgPlaybookChars: z.number().int().nonnegative(),
      avgPrincipleChars: z.number().int().nonnegative(),
      totalWorkflowChars: z.number().int().nonnegative(),
      autoInvocableSkills: z.array(z.string()),
      typicalCursorRunChars: z.number().int().nonnegative(),
      typicalClaudeRunChars: z.number().int().nonnegative(),
    }),
  }),
  skills: z.array(RawSkillSchema),
  principles: z.array(RawPrincipleSchema),
  playbooks: z.array(RawPlaybookSchema),
  agents: z.array(RawAgentSchema),
  automations: z.array(RawAutomationSchema),
  guides: z.array(RawGuideSchema),
});
export type RawCatalog = z.infer<typeof RawCatalogSchema>;

export const EntryDetailSchema = z.object({
  kind: z.enum(["skill", "principle", "playbook", "agent", "automation"]),
  slug: z.string(),
  sourcePath: z.string(),
  githubUrl: z.string().url(),
  rawMarkdown: z.string(),
  bodyMarkdown: z.string(),
  headings: z.array(z.object({ level: z.number().int(), text: z.string() })),
  steps: z.array(z.string()).optional(),
  subfiles: z.object({
    total: z.number().int().nonnegative(),
    preview: z.array(z.string()),
    groups: z.array(z.object({ name: z.string(), count: z.number().int() })),
  }),
});
export type EntryDetail = z.infer<typeof EntryDetailSchema>;
