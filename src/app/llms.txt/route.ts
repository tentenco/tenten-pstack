import { getCatalog } from "@/data/catalog";
import { OFFICIAL_SITE_URL } from "@/domain/pstack";
import { contentModifiedDate, pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

function link(label: string, path: string, note: string): string {
  return `- [${label}](${pageUrl(path)}): ${note}`;
}

function buildLlmsTxt(): string {
  const { meta, skills, playbooks, principles, agents, automations } = getCatalog();
  const lines = [
    "# pstack 互動技能工作台（Tenten）",
    "",
    `> Tenten 為 ${meta.author} (${meta.authorHandle}) 開源的 pstack v${meta.version} 製作的繁體中文／英文指南：${skills.length} 個工作流技能、${playbooks.length} 套 Playbooks 與 ${principles.length} 項工程原則的解說，以及可填入變數後直接複製的 Prompt 範例。`,
    "",
    `pstack is an open-source (${meta.license}) plugin of agent skills for rigorous software engineering with coding agents such as Cursor, Claude Code, Codex and Antigravity. This site is an independent bilingual guide published by Tenten. Pages are written in Traditional Chinese with an in-page English toggle. Upstream source: ${meta.homepage} (commit ${meta.shortCommit}). Content last updated ${contentModifiedDate(meta)}.`,
    "",
    "## 主要頁面",
    "",
    link("技能目錄", "", "全部工作流技能的分類目錄、安裝指令與推薦組合。"),
    link("實戰上手指南", "/guide", "三種呼叫方式、22 種情境速查表、3 組多技能串聯演練與實測 Token 成本。"),
    link("Playbooks", "/playbooks", `/poteto-mode 內建的 ${playbooks.length} 套工程 Playbooks、子代理與 Slack 自動化。`),
    link("工程原則", "/principles", `${principles.length} 項工程原則，含反模式對照與提醒 Prompt。`),
    link("情境路由器", "/router", "輸入工程任務，配對適合的 Playbook、技能與 Prompt。"),
    link("Stack Builder", "/stack", "挑選技能組合，以網址分享並匯出 Markdown 或 AGENTS.md 片段。"),
    link("實戰實驗", "/experiment", "以 pstack 建置本站的決策紀錄與跨工具轉譯表。"),
    link("競品對標", "/benchmarks", "與 cursor.directory、skills.sh、prompts.chat、smithery.ai 的比較。"),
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
        `${playbook.curated.titleZh}（${playbook.title}）`,
        `/playbooks/${playbook.slug}`,
        `${playbook.curated.summaryZh} Use when ${playbook.summaryEn}`,
      ),
    ),
    "",
    `## 工程原則（${principles.length}）`,
    "",
    ...principles.map((principle) =>
      link(
        `${principle.curated.titleZh}（${principle.title}）`,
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
