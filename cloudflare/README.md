# 部署到 `https://tenten.co/pstack`

站台是 Next.js 靜態匯出（`output: "export"`，`basePath: "/pstack"`），由 Cloudflare Workers 靜態資產代管。沒有伺服器端程式，也不經過 Vercel。

```mermaid
flowchart LR
  B[pnpm build] --> O[out/]
  O -->|scripts/assemble-dist.mjs| D[dist/pstack/ 與 dist/_headers]
  D -->|wrangler deploy| W[Worker: tenten-pstack]
  R[tenten.co/pstack 與 /pstack/*] --> W
  X[tenten.co 其他路徑] --> M[官網]
```

## 部署步驟

```sh
pnpm exec wrangler login   # 第一次才需要
pnpm run deploy            # 建置後執行 wrangler deploy
pnpm indexnow              # 把 sitemap 裡的網址送到 IndexNow（Bing 等搜尋引擎）
```

`wrangler.jsonc` 的兩條路由只接管 `tenten.co/pstack` 與 `tenten.co/pstack/*`，官網其他路徑不受影響。

## 行為

| 要求 | 回應 |
|---|---|
| `/pstack`、`/pstack/guide` | 200，對應 `index.html`、`guide.html` |
| `/pstack/`、`/pstack/guide/` | 307 轉到沒有結尾斜線的網址 |
| 不存在的路徑 | 404，內容為 `dist/pstack/404.html` |
| `/pstack/_next/static/*` | 快取一年（檔名含雜湊） |
| `/pstack/opengraph-image` 等 OG 圖 | 檔案沒有副檔名，由 `_headers` 指定 `image/png` |
| `/pstack/index.md`、`/pstack/skills/<slug>.md` 等 | 各頁的 Markdown 版本，`text/markdown`，帶 `X-Robots-Tag: noindex` |
| `/pstack/*.txt`（`llms.txt` 除外）、`/pstack/search-index.json` | Next.js 與站內搜尋用的資料檔，帶 `X-Robots-Tag: noindex` |

## 注意事項

- `robots.txt` 只在網域根目錄有效，本站不產生自己的 `robots.txt`。爬蟲規則由官網的 `https://tenten.co/robots.txt` 決定。
- Sitemap 在 `https://tenten.co/pstack/sitemap.xml`，已在 Search Console 與 Bing Webmaster 提交。官網的 `robots.txt` 還沒有宣告它。
- IndexNow 的金鑰檔是 `public/` 裡那個 32 碼檔名的 `.txt`，內容就是檔名，公開是協定的設計。金鑰放在 `/pstack/` 之下，只能提交 `/pstack/` 開頭的網址；首頁 `https://tenten.co/pstack` 要在 Search Console 或 Bing 手動提交。
- `_headers` 的 `/pstack/*` 不會比對到 `/pstack` 本身，所以首頁另有一段相同的標頭。
- 本機用 `pnpm start` 模擬正式環境的路由、轉址與標頭。
