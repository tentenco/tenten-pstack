import { getCatalog } from "@/data/catalog";
import { markdownTwinPaths } from "@/data/markdown-twins.server";
import { OFFICIAL_SITE_URL } from "@/domain/pstack";
import { bilingualTitle, contentModifiedDate, markdownTwinUrl, pageUrl } from "@/lib/seo";
import {
  INSTALL_TARGETS,
  LINUX_DISAMBIGUATION,
  pstackDefinition,
  SITE_RELATIONSHIP,
} from "@/lib/siteFacts";

export const dynamic = "force-static";

const TWIN_PATHS: ReadonlySet<string> = new Set(markdownTwinPaths());

function link(label: string, path: string, note: string): string {
  const [route = "", fragment] = path.split("#");
  const url =
    fragment === undefined && TWIN_PATHS.has(route) ? markdownTwinUrl(route) : pageUrl(path);
  return `- [${label}](${url}): ${note}`;
}

function buildLlmsTxt(): string {
  const { meta, skills, playbooks, principles, agents, automations } = getCatalog();
  const definition = pstackDefinition(meta);
  const lines = [
    "# pstack 中文指南（Tenten）",
    "",
    `> ${definition.zh}`,
    "",
    definition.en,
    "",
    `${SITE_RELATIONSHIP.zh} ${SITE_RELATIONSHIP.en}`,
    "",
    `${LINUX_DISAMBIGUATION.zh} ${LINUX_DISAMBIGUATION.en}`,
    "",
    `Pages are written in Traditional Chinese with an in-page English toggle. Links below point to Markdown versions where one exists; the HTML page is the same URL without ".md". Upstream source: ${meta.homepage} (v${meta.version}, commit ${meta.shortCommit}). Content last updated ${contentModifiedDate(meta)}.`,
    "",
    "## 安裝指令 Install",
    "",
    ...INSTALL_TARGETS.flatMap((target) => [
      `${target.name}${target.isUpstreamSupported ? "" : " (generic approach compiled by this site, not an upstream install method)"}:`,
      "",
      "```text",
      target.command,
      "```",
      "",
    ]),
    "## 主要頁面",
    "",
    link("pstack 中文指南首頁", "", "pstack 是什麼、安裝指令、全部工作流技能的分類目錄與常見問題。"),
    link("安裝教學", "/install", "Cursor、Claude Code、Codex 與 Antigravity 的安裝步驟、指令寫法、模型設定與更新方式。"),
    link("實戰上手指南", "/guide", "情境速查表（每種情境該用哪個指令與範例 Prompt）和每個技能的實測 Token 大小。"),
    link("Playbooks", "/playbooks", `/poteto-mode 內建的 ${playbooks.length} 套工程 Playbooks。`),
    link("工程原則", "/principles", `${principles.length} 條工程原則，含反模式對照。`),
    link("情境路由器", "/router", "輸入工程任務，配對適合的 Playbook、技能與 Prompt。"),
    link("Stack Builder", "/stack", "挑選技能組合，以網址分享並匯出 Markdown 或 AGENTS.md 片段。"),
    link("實戰實驗", "/experiment", "Tenten 以 pstack 建置本站的決策紀錄與跨工具轉譯表。"),
    link("資源比較", "/benchmarks", "本站與 OpenFabrica pstack-guide、cursor.directory、skills.sh、prompts.chat、smithery.ai 及上游 README 的功能對照表。"),
    "",
    `## 工作流技能（${skills.length}）`,
    "",
    ...skills.map((skill) =>
      link(
        `${skill.slashCommand} ${skill.curated.titleZh}`,
        `/skills/${skill.slug}`,
        `${skill.curated.taglineZh} ${skill.curated.taglineEn}`,
      ),
    ),
    "",
    `## Playbooks（${playbooks.length}）`,
    "",
    ...playbooks.map((playbook) =>
      link(
        bilingualTitle(playbook.curated.titleZh, playbook.title),
        `/playbooks/${playbook.slug}`,
        `${playbook.curated.summaryZh} When to use: ${playbook.summaryEn}`,
      ),
    ),
    "",
    `## 工程原則（${principles.length}）`,
    "",
    ...principles.map((principle) =>
      link(
        bilingualTitle(principle.curated.titleZh, principle.title),
        `/principles#${principle.slug}`,
        `${principle.curated.ruleZh} ${principle.ruleEn}`,
      ),
    ),
    "",
    "## 子代理與自動化",
    "",
    ...agents.map((agent) => link(agent.curated.titleZh, "/playbooks#subagents", agent.curated.summaryZh)),
    ...automations.map((automation) =>
      link(automation.curated.titleZh, "/playbooks#automations", automation.curated.summaryZh),
    ),
    "",
    "## 來源與授權",
    "",
    `- [pstack 上游原始碼](${meta.homepage}): ${meta.author} (${meta.authorHandle})，${meta.license} 授權。`,
    `- [Sitemap](${OFFICIAL_SITE_URL}/sitemap.xml)`,
    "- [Tenten](https://tenten.co/): 本站發行者。",
    "",
  ];
  return lines.join("\n");
}

export function GET(): Response {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
