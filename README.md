# tenten-pstack

[tenten.co/pstack](https://tenten.co/pstack) 的原始碼：Lauren Tan (@poteto) 開源的 [pstack](https://github.com/cursor/plugins/tree/main/pstack) 的非官方繁體中文導讀（介面可切換英文）。收錄 36 個工作流技能、22 套 Playbooks 與 24 條工程原則，每頁附可填入變數後直接複製的 Prompt，以及同網址加 `.md` 的 Markdown 版本。

## 開發

需要 Node.js 22 以上與 pnpm 11。

```sh
pnpm install
pnpm dev        # http://localhost:3215/pstack（Next.js 開發伺服器）
pnpm verify     # typecheck、測試、建置
pnpm start      # 用 wrangler 在本機模擬正式環境，同一個網址
```

`pnpm build` 會把 Next.js 靜態匯出的 `out/` 組到 `dist/pstack/`，讓檔案路徑與正式網址一致。

## 同步上游內容

技能、Playbook 與原則的原文來自上游 repo，由 `scripts/extract-pstack.mjs` 抽成 `src/data/generated/` 下的 JSON 後進版控，建置時不需要網路。

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/cursor/plugins.git .research/cursor-plugins
git -C .research/cursor-plugins sparse-checkout set pstack
pnpm extract
pnpm extract:check
```

繁中解說與 Prompt 範例寫在 `src/data/curated-*.ts`。上游新增技能時，建置會因缺少對應的解說而失敗，補上後再建置。

## 部署

站台是純靜態檔案，由 Cloudflare Workers 靜態資產代管，掛在 `tenten.co/pstack`。設定在 `wrangler.jsonc`，回應標頭在 `cloudflare/_headers`。

```sh
pnpm exec wrangler login
pnpm run deploy
pnpm indexnow
```

細節見 [cloudflare/README.md](cloudflare/README.md)。

## 給 AI Agent

本 repo 用 `.agents/` 讓不同的 coding agent 共用交接與記憶。規則在 [AGENTS.md](AGENTS.md)，運作方式在 [.agents/README.md](.agents/README.md)。

## 授權與致謝

pstack 由 Lauren Tan 以 MIT 授權釋出，本站收錄的技能原文著作權屬原作者。介面使用 Meta Astryx。網站由 [Tenten](https://tenten.co/) 製作。
