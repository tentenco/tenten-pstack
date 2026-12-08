# 目前交接

- 更新：2026-12-08 16:40，Claude Code
- 基準：`main` 分支，commit `a15ec00` 之後的版本已推上 GitHub 並部署（Worker 版本 `2d60109e`）。
- 進行中的任務：無。官網的三項配合修改已部署（官網 commit `d2c86b7`）：`robots.txt` 宣告 `/pstack/sitemap.xml`、頁尾與選單資源欄連到 `/pstack`、根目錄 `llms.txt` 新增 Guides 段落。官網工作區另一條工作線的導覽列改版（未部署）也加了 pstack 連結，已在官網的 `CODEX_HANDOFF.md` 註明整合時只留一筆。

## 現況

- 已上線：Cloudflare Worker `tenten-pstack`（純靜態資產），路由 `tenten.co/pstack` 與 `tenten.co/pstack/*`。部署指令 `pnpm run deploy`，本機 `wrangler` 已有 OAuth 登入。
- GA4 與官網共用同一個評估 ID（在 `src/domain/pstack.ts` 的 `GA_MEASUREMENT_ID`），改成 `lazyOnload` 後重新確認過線上有送出 `page_view`。
- SEO／GEO 稽核的修正已全部部署。做了什麼、實測數字與分數寫在 `reports/pstack-seo-audit.html`，規則與決策在 `.agents/memory/project.md`、`decisions.md`。
- 搜尋引擎提交（2026-12-08）：
  - Google Search Console：sitemap 提交成功；8 個重點頁已送 Request indexing（首頁、`/install`、`/guide`、`/playbooks`、`/principles`、`/skills/poteto-mode`、`/skills/setup-pstack`、`/skills/architect`）。
  - Bing Webmaster：sitemap 提交成功；URL Submission 送出全部 67 個網址。
  - IndexNow：`pnpm indexnow` 回 202，66 個網址。首頁不在金鑰範圍內。
  - `tenten-index` MCP 的 `submit_url` 不收 `/pstack` 的網址（不在已啟用的頻道），不用再試。
- 驗證：`pnpm typecheck` 通過，`pnpm test` 36 個測試通過。抽查 13 個線上頁面，與 `dist/` 的差異只有 Cloudflare 在 zone 層自動插入的偵測腳本。
- Ego Lite Browser 的工作區已結束，背景的 `wrangler dev` 已停止。

## 下一步

1. 之後每次改內容：`pnpm verify`、`pnpm run deploy`、`pnpm indexnow`。
2. 約一週後回 Search Console 的「網頁」報表看收錄數，sitemap 那一列應該從 66 變成 67。

## 卡住／待使用者決定

- 是否做英文版的獨立網址（`/pstack/en/…`）與同類技能包的比較頁。

## 待辦佇列

1. Tenten 既有的 pstack 文章（learning、skills atlas、developer blog）加上連到 `/pstack` 的連結；這些不在官網 repo。
2. 設定 PageSpeed Insights 的 API 金鑰後量 Core Web Vitals（目前沒有實驗室分數）。
3. 內容：截圖、GIF 或示範影片；Playbook 中文導讀裡省略的長步驟細節；剩下的「優化」「複盤」「形狀」等用字。
