export interface StarterStackPreset {
  readonly id: string;
  readonly nameZh: string;
  readonly nameEn: string;
  readonly audienceZh: string;
  readonly audienceEn: string;
  readonly summaryZh: string;
  readonly summaryEn: string;
  readonly slugs: readonly string[];
}

export const STARTER_STACKS: readonly StarterStackPreset[] = [
  {
    id: "daily-core",
    nameZh: "日常開發核心 6 件組",
    nameEn: "Daily core (6)",
    audienceZh: "剛裝好 pstack 的所有人",
    audienceEn: "First-time pstack users",
    summaryZh: "涵蓋主路由、提詞深化、架構定型、影響範圍、對抗審查與文字去噪。",
    summaryEn: "Main router, prompt sharpening, interface design, blast radius, adversarial review, and writing cleanup.",
    slugs: ["poteto-mode", "sharpen", "architect", "blast-radius", "interrogate", "unslop"],
  },
  {
    id: "bug-hunter",
    nameZh: "除錯與根因獵手",
    nameEn: "Bug hunter (5)",
    audienceZh: "修棘手 Bug 與效能退化",
    audienceEn: "Debugging and regressions",
    summaryZh: "先讀懂子系統與歷史背景，用紅燈測試鎖住重現步驟，再驗證數字沒有量錯。",
    summaryEn: "Trace code and commit rationale, lock in a failing test first, and audit benchmark claims.",
    slugs: ["how", "why", "blast-radius", "tdd", "benchmark-checklist"],
  },
  {
    id: "pr-quality-gate",
    nameZh: "PR 送審前品質閘門",
    nameEn: "PR review gate (5)",
    audienceZh: "不想送出 AI slop 的團隊",
    audienceEn: "Clean PRs before review",
    summaryZh: "交由多模型找真 bug、派 Comment Sicko 砍廢話註解、對齊型別與文件標準。",
    summaryEn: "Multi-model diff review, Comment Sicko comment purge, strict TypeScript, and clean prose.",
    slugs: ["interrogate", "no-comments", "typescript-best-practices", "unslop", "technical-writing"],
  },
  {
    id: "parallel-scale",
    nameZh: "多代理平行衝刺組",
    nameEn: "Parallel scale (5)",
    audienceZh: "跑長程任務與多分支工作流",
    audienceEn: "Long-running and multi-agent runs",
    summaryZh: "同時比較 N 份實作、分片掃描整個 repo，並用 TSV 紀錄每個決策供回顧。",
    summaryEn: "Compare parallel implementations, fan out across slices, record a TSV audit trail, and catch up fast.",
    slugs: ["poteto-mode", "arena", "swarm", "show-me-your-work", "ketchup"],
  },
  {
    id: "team-harnesses",
    nameZh: "團隊知識與規範演化",
    nameEn: "Team rules & verification (6)",
    audienceZh: "Tech Lead / 維護共用 Agent Folder",
    audienceEn: "Tech leads maintaining agent repos",
    summaryZh: "把重複糾正變成結構檢查、瘦身過長 Markdown 規則，並為專案建立專屬驗證技能。",
    summaryEn: "Turn repeated mistakes into code/lint checks, trim bloated docs, and build local verify skills.",
    slugs: [
      "setup-pstack",
      "create-verification-skill",
      "correct",
      "no-prose",
      "reflect",
      "automate-me",
    ],
  },
];

export interface RouterPreset {
  readonly id: string;
  readonly labelZh: string;
  readonly labelEn: string;
  readonly query: string;
}

export const ROUTER_PRESETS: readonly RouterPreset[] = [
  {
    id: "idle-scroll-bug",
    labelZh: "列表靜置時偶發漂移 Bug",
    labelEn: "Subtle idle scroll drift bug",
    query: "this pr has a subtle bug where the scroll drifts every 750ms even when idle. repro first, then fix and verify.",
  },
  {
    id: "new-feature-shape",
    labelZh: "開發跨模組新功能先定型別",
    labelEn: "New feature across module boundaries",
    query: "build a new export feature across api and ui boundaries, architect types and data shape first",
  },
  {
    id: "overnight-pr",
    labelZh: "睡前自動把 PR stack 跑到 merge",
    labelEn: "Overnight autonomous PR stack merge",
    query: "overnight run: land the pr stack even if ci flakes, verify every head before morning",
  },
  {
    id: "pr-review-break",
    labelZh: "送審前請多模型幫我找漏洞與清註解",
    labelEn: "Adversarial PR review & strip comments",
    query: "interrogate review this pr diff with multiple models, catch real bugs and remove noisy comments",
  },
  {
    id: "sharpen-vague-prompt",
    labelZh: "需求還很模糊，先幫我把 Prompt 加深",
    labelEn: "Sharpen a vague prompt before sending",
    query: "sharpen my rough prompt so it goes deeper before sending it to a coding agent",
  },
  {
    id: "slow-list-perf",
    labelZh: "大列表效能慢、想查 CPU profile",
    labelEn: "Slow virtualized list CPU trace",
    query: "big list takes 2 seconds to load, run cpu profile trace forensics and benchmark speedup",
  },
  {
    id: "blast-radius-refactor",
    labelZh: "改一個共用的 helper 怕弄壞別處",
    labelEn: "Check blast radius of small shared edit",
    query: "check blast radius before changing shared auth helper, what callers could break?",
  },
  {
    id: "tla-state-machine",
    labelZh: "重試或並行狀態機，擔心 race condition",
    labelEn: "Race condition formal verification & diagram",
    query: "verify retry queue race condition with formal verification tla+ statechart mermaid diagram",
  },
];
