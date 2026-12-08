export interface SearchIndexItem {
  readonly id: string;
  readonly kind: "skill" | "principle" | "playbook" | "agent" | "automation";
  readonly slug: string;
  readonly stackKey: string;
  readonly command: string;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly summaryZh: string;
  readonly summaryEn: string;
  readonly href: string;
  readonly sourcePath: string;
  readonly keywords: string;
}
