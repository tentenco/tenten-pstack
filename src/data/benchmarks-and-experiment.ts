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
    labelZh: "重試／並發狀態機怕 race condition",
    labelEn: "Race condition formal verification & diagram",
    query: "verify retry queue race condition with formal verification tla+ statechart mermaid diagram",
  },
];

export interface BenchmarkPlatform {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly positioningZh: string;
  readonly positioningEn: string;
  readonly strengthsZh: string;
  readonly strengthsEn: string;
  readonly gapZh: string;
  readonly gapEn: string;
  readonly features: {
    readonly livePromptBuilder: boolean;
    readonly crossHarnessSyntax: boolean;
    readonly scenarioRouter: boolean;
    readonly shareableStackUrl: boolean;
    readonly rawSkillInspection: boolean;
    readonly commandPalette: boolean;
    readonly builtInExperiment: boolean;
  };
}

export const BENCHMARK_PLATFORMS: readonly BenchmarkPlatform[] = [
  {
    id: "tenten-pstack",
    name: "tenten.co/pstack",
    url: "https://tenten.co/pstack",
    positioningZh: "pstack 互動工作台與實戰索引",
    positioningEn: "Interactive pstack workbench & field guide",
    strengthsZh: "參數化 Prompt 產生器、情境路由器、Cursor／Claude Code／通用語法一鍵切換、URL 分享 Stack、真實建造實驗紀錄。",
    strengthsEn: "Parameterized prompt builder, scenario router, 3-harness syntax toggle, shareable ?stack= URLs, and live build audit trail.",
    gapZh: "專注單一高品質 collection（pstack），不做開放式萬人上傳市集。",
    gapEn: "Focused on one curated collection (pstack) rather than an open marketplace.",
    features: {
      livePromptBuilder: true,
      crossHarnessSyntax: true,
      scenarioRouter: true,
      shareableStackUrl: true,
      rawSkillInspection: true,
      commandPalette: true,
      builtInExperiment: true,
    },
  },
  {
    id: "openfabrica-pstack-guide",
    name: "OpenFabrica pstack-guide",
    url: "https://openfabrica.github.io/pstack-guide/",
    positioningZh: "社群單頁中文教學（@daveylan2，47 skills 精選版）",
    positioningEn: "Community single-page zh-CN tutorial (@daveylan2, 47-skill fork)",
    strengthsZh: "文字極精準好讀：先講清楚 3 種呼叫方式與 disable-model-invocation，附「按目的選 skill」表、6 步重複退款完整串聯範例與省上下文提醒。",
    strengthsEn: "Exceptionally clear prose: explains 3 invocation modes, goal cheat sheet, 6-step duplicate-refund walkthrough, and context cost tips.",
    gapZh: "靜態單頁 HTML（僅覆蓋 23/36 工作流技能）、無一鍵複製按鈕、無互動變數欄位、無多工具語法切換、無 URL 分享 Stack 與深淺色切換。本站參考其四大教學概念並全面互動化。",
    gapEn: "Static HTML covering a 23/36 workflow subset without copy buttons, editable prompt vars, 3-harness toggle, or stack sharing. We adopted and interactive-ized its 4 best teaching ideas in /guide.",
    features: {
      livePromptBuilder: false,
      crossHarnessSyntax: false,
      scenarioRouter: false,
      shareableStackUrl: false,
      rawSkillInspection: false,
      commandPalette: false,
      builtInExperiment: false,
    },
  },
  {
    id: "cursor-directory",
    name: "cursor.directory",
    url: "https://cursor.directory",
    positioningZh: "Cursor 規則與 MCP 社群目錄",
    positioningEn: "Community .cursorrules & MCP directory",
    strengthsZh: "依框架分類極快、一鍵複製、社群 SEO 與討論度強，適合快速找規則樣板。",
    strengthsEn: "Fast framework categorization, one-click copy, strong SEO and community contribution loop.",
    gapZh: "多為靜態整段規則貼文，缺少互動變數填寫、跨工具語法轉換與流程路由。",
    gapEn: "Mostly static rule blobs without editable prompt variables, cross-tool syntax translation, or workflow routing.",
    features: {
      livePromptBuilder: false,
      crossHarnessSyntax: false,
      scenarioRouter: false,
      shareableStackUrl: false,
      rawSkillInspection: true,
      commandPalette: true,
      builtInExperiment: false,
    },
  },
  {
    id: "skills-sh",
    name: "skills.sh",
    url: "https://skills.sh",
    positioningZh: "開放 SKILL.md 套件註冊表與排行",
    positioningEn: "Open SKILL.md registry & leaderboard",
    strengthsZh: "單行 npx skills add 安裝體驗極順，安裝數排行榜帶動創作者自發分享。",
    strengthsEn: "Single-command CLI installs (npx skills add) and install leaderboards that drive creator sharing.",
    gapZh: "偏套件下載頁，新手點進 60 個 skills 仍不知道「遇到這個 bug 該打哪一句」。",
    gapEn: "Optimized for package installation rather than teaching which skill and prompt to type for a specific task.",
    features: {
      livePromptBuilder: false,
      crossHarnessSyntax: true,
      scenarioRouter: false,
      shareableStackUrl: false,
      rawSkillInspection: true,
      commandPalette: true,
      builtInExperiment: false,
    },
  },
  {
    id: "prompts-chat",
    name: "prompts.chat",
    url: "https://prompts.chat",
    positioningZh: "老牌系統提示詞社群百科",
    positioningEn: "Classic community system prompt hub",
    strengthsZh: "角色分類直覺、可搜尋複製、大量使用者收藏為書籤。",
    strengthsEn: "Intuitive persona browsing, quick search and copy, high bookmark recall among general LLM users.",
    gapZh: "以單輪對話角色 prompt 為主，未涵蓋多步驟 Playbook、Subagent 委派與驗證閘門。",
    gapEn: "Built around single-turn persona prompts rather than multi-step engineering playbooks and verification gates.",
    features: {
      livePromptBuilder: true,
      crossHarnessSyntax: false,
      scenarioRouter: false,
      shareableStackUrl: false,
      rawSkillInspection: true,
      commandPalette: false,
      builtInExperiment: false,
    },
  },
  {
    id: "smithery",
    name: "smithery.ai",
    url: "https://smithery.ai",
    positioningZh: "MCP Server 套件與探索平台",
    positioningEn: "MCP server registry & discovery hub",
    strengthsZh: "清楚列出工具 schema、呼叫次數與不同 client 的安裝指令，信任感高。",
    strengthsEn: "Clear tool schemas, usage signals, and client-specific install tabs that lower setup friction.",
    gapZh: "聚焦外部工具連接（MCP），而非 Agent 思考順序與工程紀律。",
    gapEn: "Targets external tool connectivity (MCP) rather than agent execution order and engineering workflow rigor.",
    features: {
      livePromptBuilder: false,
      crossHarnessSyntax: true,
      scenarioRouter: false,
      shareableStackUrl: false,
      rawSkillInspection: false,
      commandPalette: true,
      builtInExperiment: false,
    },
  },
  {
    id: "github-raw",
    name: "GitHub README (原始 repo)",
    url: "https://github.com/cursor/plugins/tree/main/pstack",
    positioningZh: "上游原始碼與折疊表格",
    positioningEn: "Upstream repo with collapsed markdown tables",
    strengthsZh: "永遠是最新、最權威的一手來源，可直接 PR 與 fork。",
    strengthsEn: "Authoritative source of truth, directly forkable and PR-ready.",
    gapZh: "60 個 skills 與 22 套 playbooks 藏在折疊表裡，缺乏篩選、關聯圖、繁中解說與可填寫範例。",
    gapEn: "Hides 60 skills and 22 playbooks in collapsed tables without filtering, cross-ref navigation, zh-TW guide, or live templates.",
    features: {
      livePromptBuilder: false,
      crossHarnessSyntax: false,
      scenarioRouter: false,
      shareableStackUrl: false,
      rawSkillInspection: true,
      commandPalette: false,
      builtInExperiment: false,
    },
  },
];

export interface ViralMechanism {
  readonly id: string;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly whyStickyZh: string;
  readonly whyStickyEn: string;
  readonly shippedHereZh: string;
  readonly shippedHereEn: string;
  readonly route: string;
}

export const VIRAL_MECHANISMS: readonly ViralMechanism[] = [
  {
    id: "walkthrough-and-cost",
    titleZh: "多技能串聯演練與實測 Token 成本",
    titleEn: "Multi-skill walkthroughs & measured token budget",
    whyStickyZh: "啟發自 OpenFabrica pstack-guide：光看單張卡片不知道怎麼接力，也不敢亂開 /poteto-mode 怕燒光額度。",
    whyStickyEn: "Inspired by OpenFabrica pstack-guide: single cards don't show chaining order or exact context cost.",
    shippedHereZh: "/pstack/guide 提供 3 組端到端串聯範例（含一鍵載入整條 Stack）、22 情境速查表，以及直接量測上游 SKILL.md 算出的字元／Token 成本儀表板。",
    shippedHereEn: "/pstack/guide delivers 3 end-to-end walkthroughs (one-click load into Stack), a 22-row cheat sheet, and measured char/token budgets.",
    route: "/guide",
  },
  {
    id: "zero-friction-builder",
    titleZh: "填空即複製的 Prompt 工作台",
    titleEn: "Fill-in-the-blank prompt workbench",
    whyStickyZh: "使用者收藏的不是介紹文，而是「明天修 bug 時 5 秒內能貼進 IDE 的指令」。",
    whyStickyEn: "Engineers bookmark tools they can paste into their IDE in five seconds, not articles they read once.",
    shippedHereZh: "每個 skill 與 playbook 內建可編輯變數欄位、Cursor／Claude Code／通用三語法切換與一鍵複製。",
    shippedHereEn: "Editable {{variable}} fields, 3-harness syntax toggle, and one-click copy on every skill and playbook.",
    route: "/skills/poteto-mode",
  },
  {
    id: "shareable-stack-url",
    titleZh: "免登入、靠 URL 就能曬的「我的 Stack」",
    titleEn: "Zero-login shareable stack URLs",
    whyStickyZh: "開發者在 X、Threads 與團隊 Slack 很愛分享「我日常用的 6 個 skill」，把選擇編進網址就能零摩擦擴散。",
    whyStickyEn: "Developers share personal setups on X, Threads, and team Slack when a link opens the exact selection without sign-up.",
    shippedHereZh: "/pstack/stack?stack=slug1,slug2 直接還原收藏組合，並匯出 Markdown 清單與 AGENTS.md 片段。",
    shippedHereEn: "/pstack/stack?stack=... restores any loadout from the URL and exports Markdown or an AGENTS.md snippet.",
    route: "/stack",
  },
  {
    id: "scenario-router",
    titleZh: "情境路由器（不用先背 60 個名字）",
    titleEn: "Scenario router (no memorization)",
    whyStickyZh: "60 個 skill 會造成選擇癱瘓；反過來讓使用者輸入「我現在卡在哪」，立刻回傳 Playbook＋Prompt，留存率遠高於目錄列表。",
    whyStickyEn: "Sixty skills cause choice fatigue. Letting users type their current situation returns the exact playbook and prompt.",
    shippedHereZh: "/pstack/router 支援中英文描述與 8 個常見工程情境按鈕，即時配對 Playbook、技能、原則與完整指令。",
    shippedHereEn: "/pstack/router supports zh-TW/EN queries and 8 real presets, matching playbooks, skills, principles, and ready prompts.",
    route: "/router",
  },
  {
    id: "dynamic-og-cards",
    titleZh: "每個技能獨立 OG 社群預覽圖＋貼文樣板",
    titleEn: "Per-skill dynamic OG images & share text",
    whyStickyZh: "貼到 X / LinkedIn / Slack 時如果顯示具體 /interrogate 或 /unslop 卡片，點擊率遠勝單一網站縮圖。",
    whyStickyEn: "Sharing /interrogate or /unslop renders a dedicated high-contrast card instead of a generic homepage thumbnail.",
    shippedHereZh: "Next.js App Router 內建 /opengraph-image 與 /skills/[slug]/opengraph-image，詳情頁附一鍵複製貼文文案。",
    shippedHereEn: "App Router dynamic opengraph-image.tsx for root and every skill, paired with one-click X/LinkedIn copy buttons.",
    route: "/skills/interrogate",
  },
  {
    id: "build-in-public-proof",
    titleZh: "「用 pstack 打造 pstack 網站」公開實驗",
    titleEn: "Public dogfooding experiment & raw TSV",
    whyStickyZh: "AI 圈對誇大評測已疲乏；直接公開我們真實套用 pstack 的決策 TSV、有效處與踩雷處，最容易引發轉發與討論。",
    whyStickyEn: "Audiences distrust hype. Publishing the actual TSV decision log, real wins, and real friction earns organic shares.",
    shippedHereZh: "/pstack/experiment 直接讀取本專案真實提交的 docs/decisions.tsv，誠實列出幫助與限制。",
    shippedHereEn: "/pstack/experiment renders this repo's real docs/decisions.tsv alongside concrete wins and friction.",
    route: "/experiment",
  },
  {
    id: "keyboard-first",
    titleZh: "⌘K 鍵盤優先速查與雙語對照",
    titleEn: "Keyboard-first ⌘K palette & bilingual toggle",
    whyStickyZh: "重度工程師習慣 ⌘K 秒搜；中英一鍵切換同時打中台灣／華語開發者與國際社群。",
    whyStickyEn: "Power users hit ⌘K instantly; one-click 繁中 / EN switching bridges local teams and global social reach.",
    route: "/",
    shippedHereZh: "全站頂部常駐 ⌘K 搜尋視窗（跨 60 skills + 22 playbooks + 2 subagents）與即時 繁中 / EN 切換。",
    shippedHereEn: "Global ⌘K command palette across all skills, playbooks, and subagents, plus instant 繁中 / EN switching.",
  },
];

export const HARNESS_ADAPTER_ROWS: readonly {
  readonly aspectZh: string;
  readonly aspectEn: string;
  readonly cursor: string;
  readonly claudeCode: string;
  readonly universal: string;
}[] = [
  {
    aspectZh: "呼叫主模式",
    aspectEn: "Main entry command",
    cursor: "/poteto-mode <task>",
    claudeCode: "/pstack:poteto-mode <task>",
    universal: "Read skills/poteto-mode/SKILL.md",
  },
  {
    aspectZh: "派發子代理工具",
    aspectEn: "Spawn subagent tool",
    cursor: "Task (subagent_type: poteto-agent)",
    claudeCode: "Agent (subagent_type: pstack:poteto-agent)",
    universal: "invoke_subagent / Codex subagent + worker.md",
  },
  {
    aspectZh: "模型角色設定檔",
    aspectEn: "Per-role model config",
    cursor: "~/.cursor/rules/pstack-models.mdc",
    claudeCode: "~/.claude/rules/pstack-models.md",
    universal: ".agents/memory/decisions.md 或各 CLI 設定",
  },
  {
    aspectZh: "預設程式碼模型",
    aspectEn: "Default code delegate",
    cursor: "claude-opus-5-5-xhigh-fast",
    claudeCode: 'model: "opus", effort: "xhigh"',
    universal: "依當前 session 最高推理模型",
  },
  {
    aspectZh: "預設審查面板",
    aspectEn: "Default review panel",
    cursor: "fable 5.2 / opus 5.5 / gemini 4 neon",
    claudeCode: "fable / opus / session model (omit gemini slug)",
    universal: "手動交叉用不同供應商 CLI 審查",
  },
  {
    aspectZh: "UI 驗證工具",
    aspectEn: "UI verification",
    cursor: "control-ui (cursor-team-kit)",
    claudeCode: "自帶瀏覽器工具或跳過並註記",
    universal: "本專案改用本機 Ego Lite Browser (ego-browser)",
  },
  {
    aspectZh: "僅限 Cursor 功能",
    aspectEn: "Cursor-only features",
    cursor: "Bugbot, Automations (benny), Cloud agents",
    claudeCode: "輸出單行 Skipped in Claude Code 後繼續",
    universal: "略過並以本機腳本／Git worktree 替代",
  },
];

export interface ExperimentSkillResult {
  readonly slug: string;
  readonly kind: "skill" | "playbook" | "principle";
  readonly applied: "full" | "adapted" | "skipped";
  readonly impact: "high" | "medium" | "low";
  readonly whatWeDidZh: string;
  readonly whatWeDidEn: string;
  readonly frictionZh: string;
  readonly frictionEn: string;
  readonly evidencePath: string;
}

export const EXPERIMENT_SKILL_RESULTS: readonly ExperimentSkillResult[] = [
  {
    slug: "sharpen",
    kind: "skill",
    applied: "full",
    impact: "high",
    whatWeDidZh: "動手前先做四步深化：把「列出每個 skill 介紹」升級為情境路由器、參數化 Prompt 工作台、三語法切換與 URL 分享 Stack；強制改用上游原始 SKILL.md 而非二手摘要。",
    whatWeDidEn: "Deepened the brief before coding: shifted from a static directory to a scenario router, editable prompt workbench, 3-harness switcher, and shareable ?stack= URLs, grounded directly in raw upstream SKILL.md.",
    frictionZh: "無明顯摩擦，這 16 行的 skill 幾乎沒有 token 成本，產出報酬率最高。",
    frictionEn: "Minimal friction. At 16 lines, it adds almost zero context overhead with the highest planning payoff.",
    evidencePath: "docs/decisions.tsv",
  },
  {
    slug: "architect",
    kind: "skill",
    applied: "full",
    impact: "high",
    whatWeDidZh: "寫任何元件前先畫兩套資料形狀（單一 600KB JSON vs. 拆分 catalog.json + per-entry details/），選定 Shape B，並把所有領域規則集中到 src/domain/pstack.ts。",
    whatWeDidEn: "Sketched two competing data shapes before writing UI (monolithic bundle vs. split catalog.json + per-entry details/). Selected Shape B and isolated pure logic in src/domain/pstack.ts.",
    frictionZh: "需要自律先停下來寫型別；但對 86 份上游資料檔來說，省下後續大量重構。",
    frictionEn: "Requires pausing before coding, yet prevented downstream churn across 86 extracted JSON files.",
    evidencePath: "src/domain/pstack.ts",
  },
  {
    slug: "principle-build-the-lever",
    kind: "principle",
    applied: "full",
    impact: "high",
    whatWeDidZh: "不靠人工複製 60 份 skill，直接寫可重跑的 scripts/extract-pstack.mjs（含 --check 防漂移模式），自動解析 YAML frontmatter（含 >- 折行字串）、cross-reference 關聯與字數。",
    whatWeDidEn: "Built deterministic scripts/extract-pstack.mjs with --check drift detection instead of hand-copying 60 skills. Caught YAML folded scalars (make-bot-ui) and auto-computed reverse reference graphs.",
    frictionZh: "初寫腳本多花約 3 分鐘，但之後 pstack 升版只需重跑 pnpm extract。",
    frictionEn: "Cost ~3 minutes upfront, but future upstream pstack updates reduce to one command: pnpm extract.",
    evidencePath: "scripts/extract-pstack.mjs",
  },
  {
    slug: "feature",
    kind: "playbook",
    applied: "adapted",
    impact: "high",
    whatWeDidZh: "依 Feature Playbook 列出四維度 Throughput Checkpoint，把不衝突的兩份策展資料（36 skills vs. 24 principles + 22 playbooks）派給兩位平行 subagent，同時主執行緒建置 Astryx tenten 主題。",
    whatWeDidEn: "Used the 4-item throughput checkpoint to run two parallel subagents on disjoint data files (curated-skills.ts vs. curated-principles.ts + curated-playbooks.ts) while building the Astryx theme in the main thread.",
    frictionZh: "Playbook 假設 Cursor 的 Task 與 claude-opus-5-5-xhigh-fast model slug；在 Antigravity 需轉譯為 invoke_subagent 與既有模型。",
    frictionEn: "Hardcodes Cursor's Task tool and model slugs; required manual adaptation to Antigravity's invoke_subagent.",
    evidencePath: "src/data/curated-skills.ts",
  },
  {
    slug: "show-me-your-work",
    kind: "skill",
    applied: "adapted",
    impact: "high",
    whatWeDidZh: "直接呼叫 pstack 內附的 scripts/log.sh 維護 docs/decisions.tsv，並把它直接接到本頁下方渲染成公開稽核表。",
    whatWeDidEn: "Ran pstack's own scripts/log.sh helper to keep docs/decisions.tsv append-only, then rendered that exact committed file on this page.",
    frictionZh: "原規範要求最後派「另一家供應商的模型」做跨模型審查；單一 CLI 環境無跨供應商 subagent 時，需改以獨立 fresh subagent 審查並誠實標註模型名稱。",
    frictionEn: "Requires a different-vendor model for trail review; inside a single-vendor runtime we ran a fresh independent subagent and disclosed the model explicitly.",
    evidencePath: "docs/decisions.tsv",
  },
  {
    slug: "typescript-best-practices",
    kind: "skill",
    applied: "full",
    impact: "medium",
    whatWeDidZh: "啟用 strict + noUncheckedIndexedAccess、Zod 邊界驗證、satisfies 取代 as、switch 窮舉 never 檢查，零 any。",
    whatWeDidEn: "Enforced strict + noUncheckedIndexedAccess, Zod boundary parsing, satisfies over as, exhaustive never branches, and zero any.",
    frictionZh: "在整合 @astryxdesign/core 時，先查 astryx component prop 簽章再寫 TSX 才不會被嚴格型別反覆打回。",
    frictionEn: "Paired best with reading astryx component signatures before editing TSX.",
    evidencePath: "tsconfig.json",
  },
  {
    slug: "unslop",
    kind: "skill",
    applied: "adapted",
    impact: "medium",
    whatWeDidZh: "清除全站中英文文案中的裝飾 emoji、空泛形容詞、破折號濫用與「不只是 X，更是 Y」套話。",
    whatWeDidEn: "Stripped decorative emojis, stock AI vocabulary, dash abuse, and 'not just X, but Y' framing across all UI copy.",
    frictionZh: "規則 19、33 等是針對英文散文設計，套用到台灣繁體中文時需保留全形標點慣例。",
    frictionEn: "Several rules (straight quotes, articles) assume English prose and need adaptation for Traditional Chinese punctuation.",
    evidencePath: "src/data/curated-skills.ts",
  },
  {
    slug: "no-comments",
    kind: "skill",
    applied: "adapted",
    impact: "medium",
    whatWeDidZh: "要求主執行緒與子代理撰寫 src/、tests/ 時零敘事性註解，收尾時以獨立掃描確認沒有殘留註解與 lint suppression。",
    whatWeDidEn: "Wrote src/ and tests/ with zero narration comments, then ran an automated scan + fresh reviewer audit for comments or suppressions.",
    frictionZh: "Comment Sicko 的人設很有記憶點，但在跨工具環境下 subagent_type: comment-sicko 需以 prompt 載入 agents/comment-sicko.md。",
    frictionEn: "Comment Sicko's persona makes comment bloat obvious, though outside Cursor it must be invoked by reading agents/comment-sicko.md manually.",
    evidencePath: "tests/pstack.test.ts",
  },
  {
    slug: "principle-prove-it-works",
    kind: "principle",
    applied: "full",
    impact: "high",
    whatWeDidZh: "不只看 next build 通過；逐項跑完 extract:check、typecheck、Vitest 測試、astryx doctor --built 與 Ego Lite 瀏覽器實測桌機＋手機截圖。",
    whatWeDidEn: "Refused to stop at 'it compiles': ran extract:check, typecheck, Vitest, astryx doctor --built, and live Ego Lite Browser QA across desktop and mobile viewports.",
    frictionZh: "原 poteto-mode 指名的 control-ui 屬於 cursor-team-kit（未內附），本機改用 Ego Lite Browser 取代。",
    frictionEn: "poteto-mode points to control-ui in cursor-team-kit (not bundled); substituted local Ego Lite Browser.",
    evidencePath: "tests/pstack.test.ts",
  },
  {
    slug: "arena",
    kind: "skill",
    applied: "skipped",
    impact: "low",
    whatWeDidZh: "未啟動 N 份完整 UI 原型對決，因為使用者已明確指定以 tenten.co/whitepapers 結構與 meta/astryx 元件庫為基準。",
    whatWeDidEn: "Skipped spawning N competing UI prototypes because the layout benchmark (tenten.co/whitepapers) and component library (meta/astryx) were explicitly fixed.",
    frictionZh: "這正好印證 laziness-protocol：需求約束已清楚時，硬跑 arena 只會燒 token。",
    frictionEn: "Confirmed laziness-protocol: running a multi-model bakeoff when constraints are already fixed wastes tokens.",
    evidencePath: "docs/decisions.tsv",
  },
];

export interface DecisionLogRow {
  readonly ts: string;
  readonly phase: string;
  readonly decision: string;
  readonly why: string;
  readonly evidence: string;
  readonly result: string;
}

export function parseDecisionsTsv(raw: string): DecisionLogRow[] {
  const lines = raw
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => line.trim().length > 0);
  if (lines.length <= 1) {
    return [];
  }
  return lines.slice(1).map((line) => {
    const [ts = "", phase = "", decision = "", why = "", evidence = "", result = ""] =
      line.split("\t");
    return {
      ts: ts.replace(/^'/, ""),
      phase: phase.replace(/^'/, ""),
      decision: decision.replace(/^'/, ""),
      why: why.replace(/^'/, ""),
      evidence: evidence.replace(/^'/, ""),
      result: result.replace(/^'/, ""),
    };
  });
}
