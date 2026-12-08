# 專案總覽

- 更新：2026-12-08，Claude Code
- 狀態：站台為純靜態匯出，由 Cloudflare Workers 靜態資產代管。目前的建置、測試、部署與提交進度只記在 `.agents/handoff/CURRENT.md`，本檔寫不常變的事實。

## 目標與定位

- 正式網址：`https://tenten.co/pstack`（Cloudflare Workers 靜態資產，Worker 名稱 `tenten-pstack`，只接管 `tenten.co/pstack` 與 `tenten.co/pstack/*` 兩條路由）。
- 原始碼：`https://github.com/tentenco/tenten-pstack`（公開）。
- GA4：`G-735HX2WYWK`，與官網 `tenten.co` 共用同一個資源。
- 上游基準：`https://github.com/cursor/plugins/tree/main/pstack`（Lauren Tan `@poteto`，MIT License，v0.15.51，commit `ecaecf2a4bcdf75d2e0ebfcd3a20dcdbcb2320a8`）。
- 產品定位：Tenten 製作的非官方繁體中文導讀。讓開發者理解 `pstack` 的 60 個 skills（36 個工作流技能加 24 條工程原則）、22 套 playbooks、2 個 subagents 與 1 組自動化套件（`benny`），並提供可填入變數後複製的 Prompt、免登入的 Stack 分享網址。全站數字一律用這個寫法，來源是 `src/lib/siteFacts.ts` 的 `countsSummary()`。

## 路由地圖（掛載於 `basePath: "/pstack"`）

- `/`（`/pstack`）：首頁。H1 是定義句標題，下面依序是 pstack 定義、與官方的關係、Linux 同名指令說明、署名與日期、安裝指令、技能目錄與常見問題。
- `/install`：安裝教學（Cursor、Claude Code、Codex／Antigravity 的指令、指令寫法、模型設定、更新方式）。事實來源是上游 README，文案集中在 `src/lib/siteFacts.ts`。
- `/guide`：教學與實戰指南（第一次使用 5 步、3 種呼叫方式、22 情境速查表、3 組多技能串聯演練、Token 成本表與上游 11 篇指南索引）。
- `/skills/[slug]`（36 頁 SSG + 36 張動態 OG PNG）：互動 `PromptWorkbench`、何時使用／執行流程、上下游依賴圖、排版＋Raw `SKILL.md` 原文檢視與社群分享卡。
- `/playbooks` 與 `/playbooks/[slug]`（22 頁 SSG）：依 5 大類型篩選 22 套 Playbooks、`poteto-agent` / `comment-sicko` 介紹與 `benny` Slack 自動化安裝指引。
- `/principles`：24 項底層工程原則（5 大分組、反模式對照、反向引用數、本站套用標記與一鍵提醒 Prompt）。
- `/router`：`/poteto-help` 互動情境路由器（中英文查詢＋8 個真實預設情境，推薦 Playbook、子技能、原則與完整指令）。
- `/stack`：免登入 `?stack=slug1,slug2,...` 分享式 Stack Builder（5 組場景預設、Markdown / `AGENTS.md` 匯出與 `.md` 下載）。
- `/experiment`：「用 pstack 打造 pstack 網站」公開實驗報告，即時讀取 `docs/decisions.tsv` 與跨工具轉譯對照表。
- `/benchmarks`：資源比較（本站與 5 個同類平台及上游 README 的功能對照表，加上本站已上線的 7 項功能）。只放在頁尾導覽，不在頂部導覽列。
- Markdown 版本：首頁、`/install`、`/guide`、`/playbooks`、`/principles`、每個技能與每套 Playbook 都有同網址加 `.md` 的版本（首頁是 `/pstack/index.md`），共 63 份，由 `src/data/markdown-twins.server.ts` 產生，頁面用 `<link rel="alternate" type="text/markdown">` 宣告。
- `/opengraph-image`、`/skills/[slug]/opengraph-image`、`/playbooks/[slug]/opengraph-image`、`/sitemap.xml`（67 個網址）、`/llms.txt`、`/search-index.json`（開啟搜尋時才載入）。沒有自己的 `robots.txt`：它只在網域根目錄有效，爬蟲規則由官網的 `https://tenten.co/robots.txt` 決定（官網擋 `GPTBot`、`ClaudeBot`、`CCBot`、`Bytespider` 等訓練用爬蟲，搜尋與即時引用類爬蟲放行）。

## SEO 與結構化資料

- 每頁的 metadata 由 `src/lib/seo.ts` 的 `pageMetadata()` 產生（canonical、完整 Open Graph、Twitter card）。頁面自己定義 `openGraph` 會整個蓋掉上層的設定，所以一律走這個函式，不要手寫。
- 每頁輸出一段 JSON-LD（`src/components/JsonLd.tsx`）：`BreadcrumbList` 加上 `TechArticle`（技能、Playbook、指南、實驗、對標）、`CollectionPage`（首頁、Playbooks、原則）或 `WebApplication`（路由器、Stack）。發行者指向官網既有的 `https://tenten.co/#organization`。
- 站內語言切換是前端狀態，英文內容沒有獨立網址，因此沒有 `hreflang`。要讓英文版被索引，需要另開 `/en` 路由。
- 標題與描述有寬度預算（全形字算 2）：標題 64、描述 160。技能頁與 Playbook 頁用 `fittedTitle()`／`fittedDescription()` 從幾個候選寫法挑第一個放得下的。
- 每個內容頁有署名列（`PageByline`：Tenten、發布日、更新日、對應的上游版本）。署名一律寫「Tenten」，不寫個人作者（使用者 2026-12-08 指定）。
- 上游 Markdown 內的相對連結由 `src/domain/upstreamLinks.ts` 改寫：站內有對應頁面就連站內，否則連到 GitHub。
- `.md` 版本、RSC 用的 `.txt` 與 `search-index.json` 都帶 `X-Robots-Tag: noindex`，`llms.txt` 例外。全站回應帶 `Content-Signal: ai-train=no, search=yes, ai-input=yes`，與官網一致。

## 搜尋引擎提交

- Google Search Console（網域資源 `tenten.co`）與 Bing Webmaster 都已提交 `https://tenten.co/pstack/sitemap.xml`。
- IndexNow：金鑰檔放在 `public/`（檔名即金鑰，公開是協定的設計），上線後位於 `/pstack/<key>.txt`。`pnpm indexnow` 會把 sitemap 裡 `/pstack/` 之下的網址送出。首頁 `https://tenten.co/pstack` 不在金鑰範圍內，要在 Search Console 或 Bing 手動提交。
- `tenten-index` MCP 的 `submit_url` 只收已啟用的文章頻道，不收 `/pstack` 網址。
- 官網（本機資料夾 `07-18-tenten-v9`，交接檔是它自己的 `CODEX_HANDOFF.md`）2026-12-08 已部署：`robots.txt` 宣告 `/pstack/sitemap.xml`、頁尾與「公司」選單的資源欄連到 `/pstack`、根目錄 `llms.txt` 有 Guides 段落。官網 repo push 到 `official` 的 `main` 就是正式部署，而且常有其他工作線的未提交變更，要用獨立 worktree 從 `official/main` 開分支改。
- 既有 pstack 文章（2026-12-08 已加連結）：Learning Hub 3 篇與 Developer Blog 3 篇、tentenai.com 2 篇由內容引擎資料夾 `06-06-Tenten-Content-Engine-Codex` 管理（Ghost 用 Admin API 改 lexical、Hashnode 只能用 Ego 網頁編輯器、tentenai 是 `tentenco/tentenai-v3` 推 main）；Skills Atlas 那篇在 `tentenco/tenten-skills-knowledge-base`，用 `npm run publish:skills` 發布，clone 要有完整 git 歷史，否則內容測試的日期比對會失敗。
- 稽核報告：`reports/pstack-seo-audit.html`。8 份原始稽核結果在 `reports/tenten.co-pstack-audit/findings/`（不進版控）。
