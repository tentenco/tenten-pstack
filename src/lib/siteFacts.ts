import {
  type EnrichedSkill,
  formatInstallCommand,
  type HarnessTarget,
  type RawCatalog,
  SKILL_CATEGORIES,
} from "@/domain/pstack";

type CatalogMeta = RawCatalog["meta"];

export const UPSTREAM_README_URL = "https://github.com/cursor/plugins/blob/main/pstack/README.md";
export const UPSTREAM_SETUP_GUIDE_URL =
  "https://github.com/cursor/plugins/blob/main/pstack/docs/guide/01-setup.md";
export const CLAUDE_MODEL_RULES_PATH = "~/.claude/rules/pstack-models.md";
export const CLAUDE_UPDATE_COMMAND = "claude plugin update pstack@cursor-plugins";
export const FIRST_TASK_PROMPT =
  "/poteto-mode this pr has a subtle bug where the scroll drifts every 750ms even when idle. repro first, then fix and verify.";
export const CURSOR_MODEL_RULES_PATH = "~/.cursor/rules/pstack-models.mdc";
export const SETUP_GUIDE_FIRST_TASK_PROMPT =
  "/poteto-mode add a --json flag to this command. text output stays byte-identical. verify both.";

export interface BilingualText {
  readonly zh: string;
  readonly en: string;
}

export interface InstallTarget {
  readonly id: HarnessTarget;
  readonly anchor: string;
  readonly name: string;
  readonly command: string;
  readonly isUpstreamSupported: boolean;
  readonly commandSyntax: BilingualText;
  readonly modelSetup: BilingualText;
  readonly update: BilingualText;
  readonly steps: readonly BilingualText[];
}

export interface FirstRunStep {
  readonly id: string;
  readonly title: BilingualText;
  readonly detail: BilingualText;
  readonly command?: string;
}

export interface FaqEntry {
  readonly id: string;
  readonly question: BilingualText;
  readonly answer: BilingualText;
}

export function manualSkillCount(meta: CatalogMeta): number {
  return meta.counts.totalSkills - meta.contextBenchmarks.autoInvocableSkills.length;
}

export function countsSummary(meta: CatalogMeta): BilingualText {
  const { totalSkills, workflowSkills, principles, playbooks, agents } = meta.counts;
  return {
    zh: `${totalSkills} 個 skills（${workflowSkills} 個工作流技能與 ${principles} 條工程原則）、${playbooks} 套 Playbooks 和 ${agents} 個 subagents`,
    en: `${totalSkills} skills (${workflowSkills} workflow skills and ${principles} principle skills), ${playbooks} playbooks and ${agents} subagents`,
  };
}

export function pstackDefinition(meta: CatalogMeta): BilingualText {
  const counts = countsSummary(meta);
  return {
    zh: `pstack 是 ${meta.author}（${meta.authorHandle}）以 ${meta.license} 授權開源的 Coding Agent 技能套件，原始碼放在 GitHub 的 cursor/plugins 儲存庫。v${meta.version} 共有 ${counts.zh}。它的主張是「想跑得快，先走得深」：用嚴謹的工作流程讓 Agent 寫出更少、品質更高的程式碼，並用實際執行結果證明修改有效。pstack 可以直接安裝在 Cursor 和 Claude Code。`,
    en: `pstack is an ${meta.license}-licensed set of coding-agent skills by ${meta.author} (${meta.authorHandle}), published in the cursor/plugins repository on GitHub. Version ${meta.version} ships ${counts.en}. Its premise is "if you want to go fast, go deep first": rigorous workflows that make an agent write less, higher-quality code and prove each change with runtime evidence. It installs directly in Cursor and Claude Code.`,
  };
}

export function skillDefinition(
  skill: Pick<EnrichedSkill, "slashCommand"> & {
    readonly curated: Pick<EnrichedSkill["curated"], "category" | "taglineZh" | "taglineEn">;
  },
): BilingualText {
  const category = SKILL_CATEGORIES.find((candidate) => candidate.id === skill.curated.category);
  return {
    zh: `${skill.slashCommand} 是 pstack「${category?.labelZh ?? "工作流"}」類的技能：${skill.curated.taglineZh}`,
    en: `${skill.slashCommand} is a pstack ${category?.labelEn ?? "workflow"} skill: ${skill.curated.taglineEn}`,
  };
}

export const SITE_RELATIONSHIP: BilingualText = {
  zh: "本站 tenten.co/pstack 是 Tenten 製作的非官方繁體中文導讀，不是 Cursor 或作者的官方網站。",
  en: "tenten.co/pstack is an unofficial Traditional Chinese guide made by Tenten. It is not an official Cursor or author site.",
};

export const LINUX_DISAMBIGUATION: BilingualText = {
  zh: "要找 Linux 上印出行程堆疊追蹤的 pstack 指令？那是另一個同名工具，和這套 Agent 技能無關。",
  en: "Looking for the Linux pstack command that prints a process stack trace? That is a different tool with the same name.",
};

export const INSTALL_TARGETS: readonly InstallTarget[] = [
  {
    id: "cursor",
    anchor: "cursor",
    name: "Cursor",
    command: formatInstallCommand("cursor"),
    isUpstreamSupported: true,
    commandSyntax: { zh: "/poteto-mode、/architect", en: "/poteto-mode, /architect" },
    modelSetup: { zh: "執行 /setup-pstack", en: "Run /setup-pstack" },
    update: { zh: "由 Cursor 外掛機制管理", en: "Managed by Cursor plugins" },
    steps: [
      {
        zh: "在 Cursor 的對話框輸入安裝指令。",
        en: "Type the install command in a Cursor chat.",
      },
      {
        zh: "執行 /setup-pstack，選擇推理預算與各角色要用的模型。",
        en: "Run /setup-pstack and pick a reasoning budget and the model for each role.",
      },
      {
        zh: "從 / 選單選 /poteto-mode 再輸入任務。想讓它在整段對話都生效，選取後按 Option+Enter（Windows 是 Alt+Enter），它會成為 Custom Mode。",
        en: "Pick /poteto-mode from the / menu, then type your task. To keep it on across turns, press Option+Enter (Alt+Enter on Windows) to make it a custom mode.",
      },
    ],
  },
  {
    id: "claude-code",
    anchor: "claude-code",
    name: "Claude Code",
    command: formatInstallCommand("claude-code"),
    isUpstreamSupported: true,
    commandSyntax: {
      zh: "加上 pstack: 前綴，例如 /pstack:poteto-mode",
      en: "Prefixed with pstack:, for example /pstack:poteto-mode",
    },
    modelSetup: {
      zh: `執行 /pstack:setup-pstack，設定寫入 ${CLAUDE_MODEL_RULES_PATH}`,
      en: `Run /pstack:setup-pstack; it writes ${CLAUDE_MODEL_RULES_PATH}`,
    },
    update: {
      zh: `預設不自動更新；手動執行 ${CLAUDE_UPDATE_COMMAND}`,
      en: `Auto-update is off by default; run ${CLAUDE_UPDATE_COMMAND}`,
    },
    steps: [
      {
        zh: "在 Claude Code 依序執行兩行指令：先加入 cursor/plugins marketplace，再安裝 pstack。",
        en: "Run the two commands in Claude Code: add the cursor/plugins marketplace, then install pstack.",
      },
      {
        zh: `Claude Code 會替外掛的指令和 Agent 加上前綴，所以 /poteto-mode 要輸入 /pstack:poteto-mode。執行 /pstack:setup-pstack 後，模型設定會寫入 ${CLAUDE_MODEL_RULES_PATH}。`,
        en: `Claude Code prefixes plugin commands and agents, so /poteto-mode becomes /pstack:poteto-mode. /pstack:setup-pstack writes your model choices to ${CLAUDE_MODEL_RULES_PATH}.`,
      },
      {
        zh: `Claude Code 對第三方 marketplace 預設關閉自動更新，pstack 會停在安裝當下的版本。要開啟自動更新，執行 /plugin，到 marketplaces 分頁選 cursor-plugins，再選 enable auto-update。只想手動更新一次，執行 ${CLAUDE_UPDATE_COMMAND}。`,
        en: `Claude Code leaves auto-update off for third-party marketplaces. To turn it on, run /plugin, open the marketplaces tab, select cursor-plugins and choose enable auto-update. To update once, run ${CLAUDE_UPDATE_COMMAND}.`,
      },
      {
        zh: "需要 Cursor 專屬功能的步驟（例如 Bugbot 或 automations）在 Claude Code 會被略過，並顯示一行說明。",
        en: "A step that needs a Cursor-only feature, such as Bugbot or automations, is skipped in Claude Code with a one-line note.",
      },
    ],
  },
  {
    id: "universal",
    anchor: "codex-antigravity",
    name: "Codex / Antigravity",
    command: formatInstallCommand("universal"),
    isUpstreamSupported: false,
    commandSyntax: {
      zh: "依工具載入 .agents/skills/ 內的技能資料夾",
      en: "Skills are loaded from .agents/skills/ by the tool",
    },
    modelSetup: { zh: "依各工具自己的模型設定", en: "Use each tool's own model settings" },
    update: { zh: "重新執行複製指令", en: "Re-run the copy commands" },
    steps: [
      {
        zh: "上游 README 只提供 Cursor 與 Claude Code 的安裝方式。下面是本站整理的通用做法：只取出 pstack 資料夾，把 skills 複製到專案的 .agents/skills/。",
        en: "The upstream README documents Cursor and Claude Code only. This is a generic approach compiled by this site: sparse-checkout the pstack folder and copy its skills into .agents/skills/.",
      },
      {
        zh: "Codex、Antigravity 與其他會讀取 .agents/skills/ 的工具可以載入這些 SKILL.md。依賴 Cursor 專屬功能的步驟不會生效。",
        en: "Codex, Antigravity and other tools that read .agents/skills/ can load these SKILL.md files. Steps that rely on Cursor-only features will not work.",
      },
    ],
  },
];

export const FIRST_RUN_STEPS: readonly FirstRunStep[] = [
  {
    id: "install",
    title: { zh: "安裝 pstack", en: "Install pstack" },
    detail: {
      zh: "Cursor 在對話框輸入下面這行。Claude Code 要先加入 cursor/plugins marketplace 再安裝，之後每個指令都加上 pstack: 前綴。",
      en: "In Cursor, type the line below in a chat. In Claude Code, add the cursor/plugins marketplace, install pstack, then prefix every command with pstack:.",
    },
    command: formatInstallCommand("cursor"),
  },
  {
    id: "setup",
    title: { zh: "執行 /setup-pstack 選模型", en: "Run /setup-pstack to pick models" },
    detail: {
      zh: `它會偵測你能用的模型、詢問推理預算，列出每個角色讓你選，最後把結果寫進 ${CURSOR_MODEL_RULES_PATH}（Claude Code 是 ${CLAUDE_MODEL_RULES_PATH}）。想省 token 就選較小的預算。`,
      en: `It detects the models you can use, asks for a reasoning budget, shows each role, and writes your choices to ${CURSOR_MODEL_RULES_PATH} (${CLAUDE_MODEL_RULES_PATH} in Claude Code). Pick a smaller budget to spend fewer tokens.`,
    },
    command: "/setup-pstack",
  },
  {
    id: "verification-skill",
    title: { zh: "決定要不要產生驗證技能", en: "Decide on a verification skill" },
    detail: {
      zh: "設定結束前，/setup-pstack 會問一次要不要用 /create-verification-skill 替專案產生驗證技能，讓 Agent 能像使用者一樣操作你的 App 來檢查自己的修改。上游指南建議新手選「要」。",
      en: "At the end of setup, /setup-pstack offers once to generate a project verification skill with /create-verification-skill, so the agent can drive your app the way a user does and check its own work. The upstream guide recommends saying yes if you are new.",
    },
  },
  {
    id: "new-chat",
    title: { zh: "開一個新對話", en: "Start a new chat" },
    detail: {
      zh: "模型規則只對新的對話生效，設定完記得開新對話再開始。",
      en: "The model rule applies to new sessions, so start a new chat after setup.",
    },
  },
  {
    id: "first-task",
    title: { zh: "用 /poteto-mode 跑第一個任務", en: "Run your first /poteto-mode task" },
    detail: {
      zh: "挑一件真實但不大的事，像對同事交代工作那樣寫下目標和怎麼驗證。待辦清單最前面幾項會是對應 Playbook 的步驟，下面這個例子對應的是 Feature Playbook。",
      en: "Pick something real but small and describe the goal and how to verify it, the way you would to a colleague. The first todo items are the matched playbook's steps; this example matches the Feature playbook.",
    },
    command: SETUP_GUIDE_FIRST_TASK_PROMPT,
  },
];

export function faqEntries(meta: CatalogMeta): readonly FaqEntry[] {
  const counts = countsSummary(meta);
  const definition = pstackDefinition(meta);
  const manual = manualSkillCount(meta);
  return [
    {
      id: "what-is-pstack",
      question: {
        zh: "pstack 是什麼？和 Linux 的 pstack 指令有關嗎？",
        en: "What is pstack? Is it related to the Linux pstack command?",
      },
      answer: {
        zh: `${definition.zh}它和 Linux 上印出行程堆疊追蹤的 pstack 指令無關，只是同名。`,
        en: `${definition.en} It is unrelated to the Linux pstack command that prints process stack traces.`,
      },
    },
    {
      id: "how-many-skills",
      question: { zh: "pstack 有幾個 skills？", en: "How many skills does pstack have?" },
      answer: {
        zh: `v${meta.version} 共有 ${counts.zh}。本站的數字直接從上游 commit ${meta.shortCommit} 的檔案計算；其他文章的數字如果不同，請對照它們引用的版本。`,
        en: `Version ${meta.version} has ${counts.en}. These numbers are counted from the upstream files at commit ${meta.shortCommit}; if another article differs, check which version it cites.`,
      },
    },
    {
      id: "token-cost",
      question: { zh: "安裝 pstack 會很耗 token 嗎？", en: "Does installing pstack burn tokens?" },
      answer: {
        zh: `安裝本身幾乎不占 Context：${meta.counts.totalSkills} 個 skill 中有 ${manual} 個設定為呼叫時才載入。實際花費取決於你呼叫哪些技能，每個技能的實測大小列在實戰指南的 Token 成本表。`,
        en: `Installing it costs almost no context: ${manual} of the ${meta.counts.totalSkills} skills load only when invoked. What you spend depends on which skills you call; the guide lists the measured size of each one.`,
      },
    },
    {
      id: "claude-code-prefix",
      question: {
        zh: "Claude Code 可以用 pstack 嗎？為什麼指令要加 pstack: 前綴？",
        en: "Does pstack work in Claude Code? Why the pstack: prefix?",
      },
      answer: {
        zh: "可以。先執行 /plugin marketplace add cursor/plugins，再執行 /plugin install pstack@cursor-plugins。Claude Code 會替外掛的指令加上前綴，所以 /poteto-mode 要輸入 /pstack:poteto-mode。",
        en: "Yes. Run /plugin marketplace add cursor/plugins, then /plugin install pstack@cursor-plugins. Claude Code prefixes plugin commands, so /poteto-mode becomes /pstack:poteto-mode.",
      },
    },
    {
      id: "official-source",
      question: { zh: "官方版在哪裡？這個網站是官方的嗎？", en: "Where is the official source? Is this site official?" },
      answer: {
        zh: `官方原始碼在 ${meta.homepage}。${SITE_RELATIONSHIP.zh}`,
        en: `The official source is ${meta.homepage}. ${SITE_RELATIONSHIP.en}`,
      },
    },
    {
      id: "chinese-version",
      question: { zh: "pstack 有繁體中文版嗎？", en: "Is there a Traditional Chinese version of pstack?" },
      answer: {
        zh: "上游的 SKILL.md 與指南都是英文。本站提供每個技能、Playbook 與原則的繁中解說和可複製的 Prompt 範例；Agent 實際讀取並執行的仍然是英文原文。",
        en: "Upstream skills and guides are in English. This site adds Traditional Chinese explanations and copy-ready prompts; the agent still reads and runs the English originals.",
      },
    },
  ];
}
