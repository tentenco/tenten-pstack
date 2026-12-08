# 目前交接

- 更新：2026-12-08 12:55，Claude Code
- 基準：`main` 分支，commit `049ec22` 已推上 `https://github.com/tentenco/tenten-pstack`（公開），並已部署到正式環境。工作區有約 53 個未提交變更，是 SEO／GEO 修正，尚未重新部署。
- 進行中的任務：依 8 份稽核報告修正網站，重新部署，做網址層級的搜尋引擎提交，產出稽核報告並 push。

## 現況

- 已上線：Cloudflare Worker `tenten-pstack`（純靜態資產），路由 `tenten.co/pstack` 與 `tenten.co/pstack/*`。部署指令 `pnpm run deploy`，本機 `wrangler` 已有 OAuth 登入。
- GA4 已與官網共用同一個評估 ID（在 `src/domain/pstack.ts` 的 `GA_MEASUREMENT_ID`），上線後已確認有送出 `page_view`。
- 已提交 sitemap：Google Search Console（`sc-domain:tenten.co`）與 Bing Webmaster 都顯示成功。網址層級的提交要等修正重新部署後再做。
- 稽核完成：8 份結果在 `reports/tenten.co-pstack-audit/findings/`（不進版控）。分數：Technical 79、Content 64、On-Page 68、Schema 86、AI Search Readiness 59、Agent readiness 69、SXO 58；Performance 沒有實驗室分數（PageSpeed Insights 無金鑰配額為 0）。
- 已改好、未部署：
  - 效能：zod 移出 client bundle（`src/domain/pstack.schemas.ts`）、搜尋索引改成開啟搜尋時才載入（`/pstack/search-index.json`）、對話框首次開啟才掛載、字型改 variable 且次要字型不 preload、GA 改 `lazyOnload`、深色模式在繪製前套用。
  - 結構化資料與 sitemap：`lastmod`、Organization 的 `@id`、上游作者 `sameAs`、`isBasedOn`。
  - 新頁面 `/pstack/install`，共用文案在 `src/lib/siteFacts.ts`，另有 `FaqSection`、`PageByline` 元件。
  - 上游 Markdown 內的相對連結改寫（`src/domain/upstreamLinks.ts`，原本有 59 個死連結）。
  - 每頁的 Markdown 版本：`src/data/markdown-twins.server.ts` 與 `src/app/md/[...path]/route.ts`，`scripts/assemble-dist.mjs` 會把輸出搬到 `/pstack/*.md`。
- 背景子代理還在跑三件事：縮小傳給 client 元件的資料、22 套 Playbook 的中文步驟導讀（`src/data/playbook-steps-zh.ts`）、中文用字修正。
- Ego Lite Browser 的 TaskSpace 為 12，收工前要 `task.finish`。本機另有一個 `wrangler dev`（port 3215）在背景執行。

## 下一步

1. 收回三個子代理的結果並檢查（語氣、是否忠於上游、不得有程式註解），把中文步驟接進 Playbook 頁。
2. 改 `src/app/llms.txt/route.ts`：定義句、安裝指令、統一數字、`.md` 連結。
3. 依 content／GEO／SXO 報告改首頁、`/guide`、技能頁、Playbook 頁的標題、描述、H1 與導覽列。
4. `pnpm typecheck && pnpm test && pnpm build`，本機驗證後 `pnpm run deploy`，再驗證正式網址與 GA4。
5. 網址層級提交：`tenten-index` MCP 的 `submit_url`、Search Console 的 Request indexing、Bing URL submission。
6. 產出 `reports/pstack-seo-audit.html`，commit 並 push。

## 卡住／待使用者決定

- 無。以下先不做，會在收工回報列為建議：英文版路由、與同類技能包的比較頁、改用系統中文字型、PageSpeed Insights 金鑰。

## 待辦佇列

1. 官網專案才能改的項目：根目錄 `robots.txt` 加上 `/pstack/sitemap.xml`、根目錄 `llms.txt` 連到 `/pstack/llms.txt`、官網連到 `/pstack`、zone 層級 Markdown for Agents 的 `content-signal` 與本站不一致。
2. `public/brand/pstack-logo.png`（361 KB）沒有被引用，可刪。
