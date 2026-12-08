# 專案總覽

- 更新：2026-12-08，Claude Code
- 狀態：站台為純靜態匯出，由 Cloudflare Workers 靜態資產代管。目前的建置、測試、部署與提交進度只記在 `.agents/handoff/CURRENT.md`，本檔寫不常變的事實。

## 目標與定位

- 正式網址：`https://tenten.co/pstack`（Cloudflare Workers 靜態資產，Worker 名稱 `tenten-pstack`，只接管 `tenten.co/pstack` 與 `tenten.co/pstack/*` 兩條路由）。
- 原始碼：`https://github.com/tentenco/tenten-pstack`（公開）。
- GA4：`G-735HX2WYWK`，與官網 `tenten.co` 共用同一個資源。
- 上游基準：`https://github.com/cursor/plugins/tree/main/pstack`（Lauren Tan `@poteto`，MIT License，v0.15.51，commit `ecaecf2a4bcdf75d2e0ebfcd3a20dcdbcb2320a8`）。
- 產品定位：讓開發者快速理解 `pstack` 全部 60 個 skills、22 套 playbooks、2 個 subagents 與 1 組自動化套件（`benny`），並透過互動式參數化 Prompt 工作台一鍵複製即用、免登入 URL 分享 Stack。

## 路由地圖（掛載於 `basePath: "/pstack"`）

- `/`（`/pstack`）：Tenten 編輯風首頁、快速安裝三語法切換、側欄多維篩選、精選 6 大起手式與 6 大生命週期分類卡片（含行數與預估 token）。
- `/guide`：實戰上手指南（3 種呼叫方式與 `disable-model-invocation` 說明、22 情境速查決策表、3 組多技能端到端串聯演練含一鍵載入 Stack、上游實測 Token 成本儀表板與官方 11 篇指南索引）。
- `/skills/[slug]`（36 頁 SSG + 36 張動態 OG PNG）：互動 `PromptWorkbench`、何時使用／執行流程、上下游依賴圖、排版＋Raw `SKILL.md` 原文檢視與社群分享卡。
- `/playbooks` 與 `/playbooks/[slug]`（22 頁 SSG）：依 5 大類型篩選 22 套 Playbooks、`poteto-agent` / `comment-sicko` 介紹與 `benny` Slack 自動化安裝指引。
- `/principles`：24 項底層工程原則（5 大分組、反模式對照、反向引用數、本站套用標記與一鍵提醒 Prompt）。
- `/router`：`/poteto-help` 互動情境路由器（中英文查詢＋8 個真實預設情境，推薦 Playbook、子技能、原則與完整指令）。
- `/stack`：免登入 `?stack=slug1,slug2,...` 分享式 Stack Builder（5 組場景預設、Markdown / `AGENTS.md` 匯出與 `.md` 下載）。
- `/experiment`：「用 pstack 打造 pstack 網站」公開實驗報告，即時讀取 `docs/decisions.tsv` 與跨工具轉譯對照表。
- `/benchmarks`：競品對標矩陣（對照 `cursor.directory`、`skills.sh`、`prompts.chat`、`smithery.ai` 與原始 GitHub README）與 6 項高黏度／病毒擴散機制。
- `/opengraph-image`、`/skills/[slug]/opengraph-image`、`/sitemap.xml`、`/llms.txt`。沒有自己的 `robots.txt`：它只在網域根目錄有效，爬蟲規則由官網的 `https://tenten.co/robots.txt` 決定（官網擋 `GPTBot`、`ClaudeBot`、`CCBot`、`Bytespider` 等訓練用爬蟲，搜尋與即時引用類爬蟲放行）。

## SEO 與結構化資料

- 每頁的 metadata 由 `src/lib/seo.ts` 的 `pageMetadata()` 產生（canonical、完整 Open Graph、Twitter card）。頁面自己定義 `openGraph` 會整個蓋掉上層的設定，所以一律走這個函式，不要手寫。
- 每頁輸出一段 JSON-LD（`src/components/JsonLd.tsx`）：`BreadcrumbList` 加上 `TechArticle`（技能、Playbook、指南、實驗、對標）、`CollectionPage`（首頁、Playbooks、原則）或 `WebApplication`（路由器、Stack）。發行者指向官網既有的 `https://tenten.co/#organization`。
- 站內語言切換是前端狀態，英文內容沒有獨立網址，因此沒有 `hreflang`。要讓英文版被索引，需要另開 `/en` 路由。
