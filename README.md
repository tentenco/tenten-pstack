# pstack 中文指南：Lauren Tan 的 Coding Agent 技能套件繁體中文導讀

[![網站 tenten.co/pstack](https://img.shields.io/badge/網站-tenten.co%2Fpstack-111111)](https://tenten.co/pstack)
[![pstack v0.15.51](https://img.shields.io/badge/pstack-v0.15.51-FF0421)](https://github.com/cursor/plugins/tree/main/pstack)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

**[tenten.co/pstack](https://tenten.co/pstack)** 是 [pstack](https://github.com/cursor/plugins/tree/main/pstack) 的非官方繁體中文導讀。pstack 是 Lauren Tan（[@poteto](https://github.com/poteto)）以 MIT 授權開源的 Coding Agent 技能套件，可以裝在 Cursor、Claude Code、Codex 與 Antigravity。它的主張是「想跑得快，先走得深」：用嚴謹的工作流程讓 Agent 寫出更少、品質更高的程式碼，並用實際執行結果證明修改有效。

本站把 60 個 skills（36 個工作流技能、24 條工程原則）、22 套 Playbooks 和 2 個 subagents 逐一翻成中文，每個技能附上可以填入變數、直接複製的 Prompt。

[![pstack 中文指南首頁](.github/assets/pstack-home.jpg)](https://tenten.co/pstack)

## 30 秒安裝 pstack

| 工具 | 指令 |
|---|---|
| Cursor | `/add-plugin pstack` |
| Claude Code | `/plugin marketplace add cursor/plugins`<br>`/plugin install pstack@cursor-plugins` |
| Codex／Antigravity | 把 `pstack/skills/` 複製到專案的 `.agents/skills/`，見[安裝教學](https://tenten.co/pstack/install#codex-antigravity) |

裝好後先跑一次 `/setup-pstack` 設定模型，再用 `/poteto-mode` 開始任務。完整步驟在 [pstack 安裝教學](https://tenten.co/pstack/install)。

## 從這 6 個技能開始

| 指令 | 用途 |
|---|---|
| [`/poteto-mode`](https://tenten.co/pstack/skills/poteto-mode) | 預設入口，自動把任務分派到 22 套 Playbooks 與 24 條原則 |
| [`/sharpen`](https://tenten.co/pstack/skills/sharpen) | 把模糊的 prompt 改寫得更深入，但不擴大範圍 |
| [`/architect`](https://tenten.co/pstack/skills/architect) | 動手寫之前，先畫出兩種不同的型別與模組設計來比較 |
| [`/blast-radius`](https://tenten.co/pstack/skills/blast-radius) | 追查小改動在 diff 之外可能弄壞什麼，並用實際執行證明它安全 |
| [`/interrogate`](https://tenten.co/pstack/skills/interrogate) | 派出多個不同模型的審查者專找漏洞，只回報實際跑過能重現的缺陷 |
| [`/unslop`](https://tenten.co/pstack/skills/unslop) | 掃描並改寫文字，清掉破折號濫用、AI 詞彙與客服套話 |

## 網站內容

- [技能目錄](https://tenten.co/pstack)：36 個工作流技能，可依情境篩選、搜尋，收藏成自己的 Stack
- [實戰指南](https://tenten.co/pstack/guide)：第一次使用的 5 個步驟、情境速查表、Token 成本
- [Playbooks](https://tenten.co/pstack/playbooks)：22 套流程（除錯、重構、開 PR、效能問題等）的中文步驟導讀
- [24 條工程原則](https://tenten.co/pstack/principles)
- [情境路由](https://tenten.co/pstack/router)：描述你的問題，推薦該用的技能與 Playbook
- [實驗紀錄](https://tenten.co/pstack/experiment)：我們用 pstack 做這個網站的過程與結果

每頁都有同網址加 `.md` 的 Markdown 版本（例如 [`/pstack/skills/architect.md`](https://tenten.co/pstack/skills/architect.md)），整站索引在 [`llms.txt`](https://tenten.co/pstack/llms.txt)，可以直接貼給 Agent 讀。

## 常見問題

**pstack 是 Cursor 官方的東西嗎？**
pstack 放在 cursor/plugins 儲存庫，作者是 Lauren Tan。本站由 Tenten 製作，不是 Cursor 或作者的官方網站。

**和 Linux 的 `pstack` 指令有關嗎？**
沒有。Linux 上印出行程堆疊的 `pstack` 是另一個同名工具。

**內容會跟上游同步嗎？**
會。技能原文由 `scripts/extract-pstack.mjs` 從上游抽出，目前對應 v0.15.51（`ecaecf2a`）。

---

## English

**pstack** is an open-source agent skills pack for coding agents by Lauren Tan (@poteto), published under MIT in [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack). It works with Cursor, Claude Code, Codex, and Antigravity. **[tenten.co/pstack](https://tenten.co/pstack)** is an unofficial Traditional Chinese guide to all 60 skills, 22 playbooks, and 24 engineering principles, with copy-ready prompts for each harness. The site has an English toggle.

Install in Claude Code:

```sh
/plugin marketplace add cursor/plugins
/plugin install pstack@cursor-plugins
```

Install in Cursor: `/add-plugin pstack`.

## 開發

需要 Node.js 22 以上與 pnpm 11。

```sh
pnpm install
pnpm dev        # http://localhost:3215/pstack
pnpm verify     # 型別檢查、測試、建置
pnpm start      # 用 wrangler 在本機模擬正式環境
```

技術：Next.js 16 靜態匯出、Meta Astryx、Cloudflare Workers 靜態資產。中文用系統字型，不載入任何字型檔。

### 同步上游內容

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/cursor/plugins.git .research/cursor-plugins
git -C .research/cursor-plugins sparse-checkout set pstack
pnpm extract
pnpm extract:check
```

繁中解說與 Prompt 範例在 `src/data/curated-*.ts`。上游新增技能時，建置會因缺少對應的解說而失敗，補上後再建置。

### 部署

```sh
pnpm run deploy   # 建置並部署到 Cloudflare
pnpm indexnow     # 通知搜尋引擎
```

細節見 [cloudflare/README.md](cloudflare/README.md)。

### 給 AI Agent

本 repo 用 `.agents/` 讓不同的 coding agent 共用交接與記憶，規則在 [AGENTS.md](AGENTS.md)。

## 授權

本站程式碼以 [MIT](LICENSE) 授權釋出。pstack 的技能原文由 Lauren Tan 以 MIT 授權釋出，著作權屬原作者。

由 [Tenten](https://tenten.co/) 製作。覺得有用的話，歡迎按 Star 或分享給同事。
