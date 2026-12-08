# 技術棧與開發環境

- 更新：2026-12-08，Antigravity
- 狀態：Next.js 16.4.6（App Router + Turbopack，`output: "export"` 靜態匯出）+ wrangler 4.171+ React 19.3.0 + TypeScript 5.9（`strict` + `noUncheckedIndexedAccess`）+ Meta Astryx（`@astryxdesign/core` `0.7.20` + `@astryxdesign/theme-neutral` `0.7.20` + `@astryxdesign/cli` `0.7.20`）+ Zod 4.6 + Vitest 3.2。
- 套件管理器：`pnpm@11.3.0`（`pnpm-workspace.yaml` 已授權 `allowBuilds`：`@astryxdesign/cli`、`@astryxdesign/core`、`esbuild`）。
- 客製主題：`src/themes/tenten/tentenTheme.ts` 繼承 `neutralTheme`，以 `pnpm exec astryx theme build` 產出 `tenten.css` 並由 `src/astryx-themes.ts` 註冊為預設主題（淺色 `#FFFFFF`／`#FAFAF8`／`#111111`／`#FF0421`，深色 `#0E0E10`／`#1A1A1E`／`#F4F4F2`／`#FF4D61`）。

## 常用指令

- 同步上游 `pstack` 資料：`pnpm extract`（需先有 `.research/cursor-plugins/pstack`；已納入 `.gitignore`）。
- 檢查生成資料是否漂移：`pnpm extract:check`
- 重建 Tenten Astryx 主題：`pnpm exec astryx theme build src/themes/tenten/tentenTheme.ts`
- 本機開發伺服器：`pnpm dev`（`http://localhost:3215/pstack`）
- 正式建置：`pnpm build`（`next build` 靜態匯出到 `out/`，再由 `scripts/assemble-dist.mjs` 組成 `dist/pstack/` 與 `dist/_headers`）
- 本機模擬正式環境：`pnpm start`（`wrangler dev`，同樣是 `http://localhost:3215/pstack`，路由、轉址與標頭和線上一致）
- 部署：`pnpm run deploy`（建置後 `wrangler deploy`；第一次先 `pnpm exec wrangler login`）
- 型別檢查：`pnpm typecheck`
- 單元與資料完整性測試：`pnpm test`
- Astryx 健康檢查：`pnpm doctor`（`astryx doctor --built .next`）
- 全套驗證：`pnpm verify`

## 關鍵目錄與部署檔案

- `scripts/extract-pstack.mjs`：確定性上游抽取腳本（產出 `src/data/generated/catalog.json` 與 85 份 `details/<kind>/<slug>.json`）。
- `src/domain/pstack.ts`：Zod schema、discriminated unions 與純函式（prompt 變數替換、三語法格式化、stack URL codec、情境路由器、篩選排序）。
- `src/data/curated-skills.ts`（36 skills / 53 samples / 124 vars）、`curated-principles.ts`（24 principles）、`curated-playbooks.ts`（22 playbooks + 2 agents + 1 automation / 25 samples）。
- `docs/decisions.tsv`：由 `pstack` 的 `show-me-your-work/scripts/log.sh` 寫入的 append-only 決策稽核紀錄。
- `wrangler.jsonc`：Cloudflare Worker `tenten-pstack` 的靜態資產與路由設定（`html_handling: "drop-trailing-slash"`、`not_found_handling: "404-page"`）。
- `cloudflare/_headers`：安全標頭、`_next/static` 長快取、OG 圖的 `Content-Type`。`cloudflare/README.md` 說明部署流程。
- `src/lib/seo.ts`、`src/components/JsonLd.tsx`：metadata 與 JSON-LD 的唯一來源。
- `src/app/llms.txt/route.ts`：由 catalog 產生 `/pstack/llms.txt`。

## 記憶工具指令

- 檢視開工摘要：`sh .agents/scripts/memory.sh brief`
- 列出交接之後的全部變動：`sh .agents/scripts/memory.sh drift`
- 搜尋記憶與紀錄：`sh .agents/scripts/memory.sh find '關鍵詞'`
- 查看工作紀錄：`sh .agents/scripts/memory.sh history [YYYY-MM-DD]`
- 寫入交接：`sh .agents/scripts/memory.sh checkpoint <交接版本> [草稿檔]`
- 追加當日紀錄：`sh .agents/scripts/memory.sh log '<Agent 名稱>' '<標題>' < 內容檔`
- 完整性與密鑰檢查：`sh .agents/scripts/memory.sh check`

## 容易踩到的地方

- 靜態匯出（`output: "export"`）下，`sitemap.ts`、`opengraph-image.tsx` 與 route handler 都要 `export const dynamic = "force-static"`，否則建置失敗。`next.config.ts` 的 `headers()` 無效，標頭改寫在 `cloudflare/_headers`。
- 靜態匯出下不要用 `useSearchParams()`：它會讓整頁退回前端渲染，靜態 HTML 變成空殼（`/router`、`/stack` 曾因此沒有 `h1`）。讀網址參數用 `src/lib/useQueryParam.ts`。
- Next.js 產生的 OG 圖檔名沒有副檔名，Cloudflare 會當成 `application/octet-stream`。新增 `opengraph-image.tsx` 時，要在 `cloudflare/_headers` 補一條 `Content-Type: image/png`。
- header 在 1180px 以下收成漢堡選單、600px 以下隱藏深色模式切換與 `⌘K` 提示。加導覽項目或放大字級後，要重新量 320–1440px 的 header 是否溢出。
- `claude-seo` skill 的抓取腳本會擋 `localhost`，稽核要對正式網址跑；上線前只能對 `dist/pstack/` 做靜態檢查。
- `basePath: "/pstack"` 下，Next.js `<Link>`（已透過 `LinkProvider` 接進所有 Astryx `Link`／`Button href`）會自動加前綴；但純 `<img src>` 必須顯式帶 `/pstack/brand/...`。
- Astryx `Stack`/`HStack`/`VStack` 的 `gap` 只接受 `0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10`（沒有 `2.5`）；`Table` 資料 prop 是 `data`（不是 `rows`），`width` 為 `ColumnWidth` 而非自由 `number`/`px` 字串。
- `tenten.co/pstack` 的 Open Graph `opengraph-image.tsx` 使用 Satori `ImageResponse`，需要顯式 `display: "flex"` 與 `gap` 避免相鄰元素間空白被壓縮。
