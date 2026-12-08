# 目前交接

- 更新：2026-12-08 13:50，Claude Code
- 基準：`main` 分支，首個 commit 已推上 `https://github.com/tentenco/tenten-pstack`（公開）。工作區應與該 commit 一致。
- 進行中的任務：把站台部署到 `tenten.co/pstack`（Cloudflare 免費代管），上線後用 SEO skill 稽核正式網址並提交搜尋引擎。

## 現況

- 已完成並進版控：`.agents/` 共用記憶優化、全站 typography（最小 12px、內文 16px、header 在 320–1440px 不溢出）、Cloudflare 靜態代管設定、GA4 `G-735HX2WYWK`、上線前 SEO 修正（66 頁都有 JSON-LD、完整 Open Graph 與 `h1`；`/router`、`/stack` 改為預先輸出內容；新增 `/pstack/llms.txt`）。
- 驗證：`pnpm typecheck`、`pnpm test` 12/12、`pnpm build`；`pnpm start` 本機模擬正式環境的路由、轉址、404 與標頭皆正確。
- 尚未部署：還沒執行 `wrangler login`。Ego Lite Browser 的 TaskSpace 為 12。
- `claude-seo` 的抓取腳本擋 `localhost`，所以完整稽核排在上線之後對正式網址執行。

## 下一步

1. `pnpm exec wrangler login`，OAuth 網址用 Ego Lite Browser 開啟並授權；接著 `pnpm run deploy`。
2. 驗證 `https://tenten.co/pstack` 的頁面、轉址、404、OG 圖與 `sitemap.xml`，並確認官網其他路徑不受影響。
3. 用 `seo-audit` skill 的子代理稽核正式網址，修正後重新部署。

## 卡住／待使用者決定

- 無。

## 待辦佇列

1. 提交 sitemap `https://tenten.co/pstack/sitemap.xml` 到 Google Search Console（`sc-domain:tenten.co`）與 Bing Webmaster。
2. 其餘 SEO／GEO 工作：IndexNow、把 `/pstack/sitemap.xml` 與 `/pstack/llms.txt` 加進官網的 `robots.txt` 與 `llms.txt`（要改官網專案，不在本 repo）。
3. 產出 `reports/pstack-seo-audit.html` 稽核報告。
4. 已知可再優化：首頁 HTML 約 1 MB（gzip 171 KB），每頁內嵌搜尋索引；`public/brand/pstack-logo.png` 361 KB。
