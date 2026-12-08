# pstack 實戰實驗紀錄（Built with pstack）

- 更新：2026-12-08，Antigravity
- 對象：`cursor/plugins/pstack` v0.15.51（commit `ecaecf2a`），實際用於建置本專案 `tenten.co/pstack`。
- 完整 append-only TSV 軌跡見 `docs/decisions.tsv`（並即時渲染在網站 `/pstack/experiment`）。

## 結論摘要

- **最高報酬（合計不到 60 行）**：`sharpen`（16L）、`architect`（11L）、`principle-build-the-lever`（14L）、`principle-prove-it-works`（11L）。這四個檔案直接帶來確定性抽取腳本、98.8 KB 索引／詳情分離、YAML 折行字串防護，以及截圖實測抓出的 5 個真實 UI／路由缺陷。
- **需要跨工具轉譯的摩擦點**：
  - `poteto-mode` 與 `feature` playbook 硬編碼 Cursor 的 `Task`、`subagent_type` 與 `claude-opus-5-5-xhigh-fast` model slug，在 Antigravity 需對應到 `invoke_subagent` 與現有模型。
  - `control-ui`（`cursor-team-kit`）未隨 `pstack` 打包，本機改由 Ego Lite Browser（`ego-browser`）取代。
  - `show-me-your-work` 要求跨供應商模型審查 TSV 軌跡；單一 CLI 環境需改派獨立 fresh subagent 並誠實標註審查模型。
  - `unslop` 部分規則（直引號、冠詞）針對英文散文，繁體中文需保留全形標點慣例。
- **刻意略過**：`arena`（多份原型對決）因版型基準（`tenten.co/whitepapers`）與 UI 庫（`meta/astryx`）已由使用者鎖定，依 `principle-laziness-protocol` 略過。

## 本次實際全文讀取並套用的 10 條原則

1. `principle-foundational-thinking`
2. `principle-build-the-lever`
3. `principle-model-the-domain`
4. `principle-type-system-discipline`
5. `principle-experience-first`
6. `principle-minimize-reader-load`
7. `principle-laziness-protocol`
8. `principle-prove-it-works`
9. `principle-sequence-verifiable-units`
10. `principle-encode-lessons-in-structure`
