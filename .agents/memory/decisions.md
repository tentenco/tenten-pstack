# 決策紀錄

新的放最上面。作廢的不刪，狀態改成 `已取代` 並註明取代它的決策。

## 2026-12-08 改用系統字型、關閉連結預先下載、程式碼採 MIT 授權（Claude Code）

- 狀態：有效。
- 原因：使用者要求不用中文字型、檔案越小越好，授權交給 Agent 決定。使用者也明確說 UI 庫（Meta Astryx）不用優化。
- 做法：
  - 移除 `next/font` 的 Figtree、Noto Sans TC、JetBrains Mono，字型堆疊改成系統字（`src/themes/tenten/tentenTheme.ts`，改完要重跑 `astryx theme build`）。建置後不再有任何 `.woff2`。
  - `AppProvider` 的 `NextLinkAdapter` 設 `prefetch={false}`。原本開一個技能頁會預先下載 31 個 `.txt`、約 169 KB，比頁面本身大 8 倍；關掉後點擊時才抓 1 個檔。
  - 授權選 MIT，與上游 pstack 相同；`LICENSE` 版權人為 Tenten。技能原文的著作權仍屬原作者。
  - 署名一律寫「Tenten」。
- 不做：Astryx 元件帶來的 JS（每頁約 890 KB 未壓縮）與 CSS（約 320 KB）不碰。

## 2026-12-08 依 SEO／GEO 稽核調整網站定位與結構（Claude Code）

- 狀態：有效。
- 原因：上線當天用 `claude-seo` 的 8 個專家子代理稽核正式網址。主要問題是首頁沒有定義句、沒有安裝頁、每頁 HTML 過大、Playbook 頁只有英文原文、59 個上游相對連結變成死連結。
- 做法：
  - 網站自稱「pstack 中文指南」，並在首頁、頁尾與 `llms.txt` 說明是 Tenten 製作的非官方導讀。原本的「互動技能工作台」不再當標題。
  - 新增 `/install`，頂部導覽以「安裝」取代「對標」；`/benchmarks` 改名「資源比較」並移到頁尾。
  - 技能頁與 Playbook 頁的 H1、H2 都帶指令或 Playbook 名稱；所有 Prompt 範例的三種工具寫法都輸出成靜態 HTML（收在 `<details>`）。
  - 每頁另外產生 Markdown 版本，`llms.txt` 連到 `.md`。`.md` 設 `noindex`，避免和 HTML 頁搶排名。
  - 效能：zod 移出 client bundle、搜尋索引改成開啟時才抓、對話框第一次開啟才掛載、字型改 variable 且次要字型不 preload、GA 改 `lazyOnload`。
  - 22 套 Playbook 補上繁中步驟導讀，寫明 Agent 實際執行的是英文原文。
- 沒做的：英文版獨立網址（`/en`）、與同類技能包的比較頁、改用系統中文字型（可再省每頁約 1 MB 的字型切片）、伺服器端預先渲染 Markdown。原因是工作量較大或需要使用者決定。
- 影響：首頁 HTML 從 1,054 KB 降到 626 KB（Brotli 160 KB → 52 KB），`/guide` 688 KB → 354 KB。詳見 `reports/pstack-seo-audit.html`。

## 2026-12-08 改由 Cloudflare Workers 靜態資產代管，不用 Vercel（Claude Code）

- 狀態：有效。取代下方「以 Next.js `basePath` + Meta Astryx 建置」決策中的部署方式（Vercel 加反向代理 Worker）；該決策其餘內容仍有效。
- 原因：使用者要求改用 Cloudflare 免費方案直接代管。全站 66 個頁面都能預先產生，不需要伺服器端執行環境，靜態資產的請求也不計入 Workers 免費額度。
- 做法：
  - `next.config.ts` 設 `output: "export"`；`scripts/assemble-dist.mjs` 把 `out/` 放進 `dist/pstack/`，讓檔案路徑等於網址路徑，Worker 不需要任何程式碼。
  - `wrangler.jsonc` 只宣告 `assets` 與兩條路由（`tenten.co/pstack`、`tenten.co/pstack/*`），`workers_dev` 與 `preview_urls` 關閉，避免出現第二個可被索引的網址。
  - `html_handling: "drop-trailing-slash"` 讓 `/pstack` 與 `/pstack/guide` 直接回 200、帶斜線的版本 307 轉回來，和 canonical 一致。
  - 移除 `vercel.json`、`cloudflare/worker.ts` 與 `src/app/robots.ts`（子路徑的 `robots.txt` 對爬蟲無效）。
- 影響：部署只剩 `pnpm run deploy`。之後若需要伺服器端功能（例如複製次數排行），要另外加 Worker 程式或改用 OpenNext。

## 2026-12-08 共用記憶加上不靠模型的保存端防呆（Claude Code）

- 狀態：有效。補強下方「採用 `.agents/` Markdown 共用知識庫」，不取代它。
- 原因：原設計只有讀取是自動的，保存全靠 Agent 自律。Antigravity 額度用盡中斷時沒寫交接，兩個使用者要求因此遺失。
- 做法：
  - `memory.sh brief` 新增「交接可能落後」段落，從三種不靠模型的線索推算：hook 記下的使用者要求、`CURRENT.md` 之後變動的檔案、沒有隨交接更新的 commit。
  - `scripts/agent-hook.py` 統一處理三個工具的 hook JSON：Claude Code 與 Codex 用 `UserPromptSubmit`／`Stop`，Antigravity 用 `PreInvocation`／`Stop`。合約依本機 `codex` 0.174.0 與 `agy` 1.5.25 內建的 hook schema 與文件核對。
  - 使用者要求截短後寫入 `.agents/handoff/.requests.tsv`，含疑似密鑰時不記內容。此檔只留本機、不進 Git，因為 repo 是公開的。
  - `Stop` hook 在「交接超過 20 分鐘沒更新、之後有檔案變動、變動發生在這一輪」三者成立時要求先存檔，同一輪只提醒一次；`AGENT_MEMORY_NUDGE_MINUTES=0` 可停用。
  - 所有 hook 失敗時一律放行，不阻擋工具運作。
- 影響：最多約 20 分鐘的工作沒有書面交接；即使整段遺失，下一位 Agent 仍看得到使用者要求與變動檔案。GrabBot、Gemini CLI、Hermes 沒有接 hook，仍靠 `AGENTS.md` 的規則。
- 驗證範圍：以模擬的 hook 輸入在沙盒 repo 測過三個工具的路徑。Claude Code 的設定要重開 session 才載入；Codex 與 Antigravity 尚未以真實 session 實測。

## 2026-12-08 以 Next.js `basePath: "/pstack"` + Meta Astryx 建置 `tenten.co/pstack`（Antigravity）

- 狀態：部分已取代。部署方式（`vercel.json` 與反向代理 Worker）已由「改由 Cloudflare Workers 靜態資產代管」取代，其餘有效。
- 原因：對標 `https://tenten.co/whitepapers`（實測為 Cloudflare 代理 Vercel 上 Next.js `/whitepapers` 子路徑），並依使用者要求採用 `meta/astryx`（`@astryxdesign/core` v0.7.20）為 UI 基礎。
- 做法：
  - `scripts/extract-pstack.mjs` 從 sparse-cloned 上游 `cursor/plugins/pstack`（v0.15.51 / `ecaecf2a`）確定性抽取 `catalog.json`（98.8 KB）與 85 份 `details/<kind>/<slug>.json`（拆分索引與原文，避免首屏載入過大）。`.research/` 不入 Git，產出 JSON 與抽取腳本入庫，確保 Vercel 無需外部網路即可建置。
  - 建立本地 Astryx 主題 `src/themes/tenten/tentenTheme.ts` 繼承 `neutralTheme`，對齊 Tenten 編輯風色票（`#FFFFFF`、`#FAFAF8`、`#111111`、`#FF0421`）並完整支援深色模式。
  - 全部 106 條路由採靜態／SSG 預渲染，含首頁與 36 頁技能動態 `opengraph-image.tsx` PNG。
  - 提供 `vercel.json` 與 `cloudflare/worker.ts` 供掛載 `https://tenten.co/pstack`。
  - 同步記錄 `docs/decisions.tsv`（append-only，`show-me-your-work` 格式）並直接呈現於 `/pstack/experiment`。
- 影響：零資料庫、免登入即可支援 `?stack=` URL 分享、即時變數 Prompt 工作台與情境路由器。

## 2026-12-08 採用 `.agents/` Markdown 共用知識庫與跨工具入口（Antigravity）

- 狀態：有效。
- 原因：使用者希望本資料夾無論透過 Claude Code、Antigravity、GrabBot 或 Codex 開啟，都能共用同一份知識庫、避免失憶並平滑接手開發。
- 做法：
  - 以根目錄 `AGENTS.md` 為唯一主入口，`CLAUDE.md` 與 `GEMINI.md` 用 `@AGENTS.md` 匯入，避免多份規則漂移。
  - 沿用同工作區既有慣例，以純 Markdown 的 `.agents/` 作為可版控、可離線的權威記憶層：`handoff/CURRENT.md` 存即時交接、`memory/` 存漸進式載入主題知識、`log/YYYY-MM-DD.md` 存 append-only 每日紀錄、`skills/` 存共用技能。
  - 提供 `memory.sh`（`brief`、`history`、`find`、`checkpoint`、`check`），以 `cksum` 樂觀鎖與 `mkdir` 鎖檔防止並行寫入互相覆蓋，並做索引雙向檢查與疑似密鑰掃描。
  - 為 Claude Code（`.claude/settings.json`）、Antigravity（`.agents/hooks.json`）與 Codex（`.codex/hooks.json`）設定 `SessionStart` hook 自動載入 `brief`；GrabBot（OpenClaw／Clawdbot）直接讀 `AGENTS.md`，另於 `.agents/README.md` 提供不支援自動匯入工具的通用提示詞。
  - `.claude/skills` 與 `.agent/skills` 以相對軟連結指向 `../.agents/skills`，確保技能只有單一來源。
  - 初始化 Git（`main` 分支，未自動 commit）讓各工具能正確辨識專案根目錄邊界。
- 影響：不依賴任何外部常駐服務即可跨工具共用記憶；即使個別工具掛載 `agentmemory` 或私有記憶，仍須以 `.agents/` 為專案權威紀錄。
