# 專案共用記憶

在任何工具開啟同一個專案根目錄，即可讀寫這份 Markdown 知識庫。換工具接手時，先看 [目前交接](handoff/CURRENT.md)，再依 [記憶目錄](memory/INDEX.md) 按需讀取專案背景、技術棧、決策與經驗。保存與交接流程寫在 [project-memory 技能](skills/project-memory/SKILL.md)。

## 運作方式

```mermaid
flowchart LR
  U[使用者要求] -->|hook 自動落盤| J[handoff/.requests.tsv<br/>只留本機]
  A[Agent 工作] -->|checkpoint| C[handoff/CURRENT.md]
  A -->|log| L[log/YYYY-MM-DD.md]
  A -->|沉澱| M[memory/*.md]
  C --> B[brief 開工摘要]
  M --> B
  J -->|交接之後才收到的要求| B
  W[工作區檔案與 commit] -->|交接之後的變動| B
  B -->|SessionStart hook| N[下一位 Agent]
```

Agent 正常收工時，交接是完整的。Agent 被迫中斷時（額度用盡、當機、視窗被關），`brief` 會用三種不靠模型的線索補上缺口：hook 記下的使用者要求、交接之後變動的檔案、沒有隨交接更新的 commit。

## 各工具入口

| 工具 | 讀取規則 | 開工自動載入 | 自動記錄要求 | 收工提醒 |
|---|---|---|---|---|
| Claude Code | `CLAUDE.md` → `AGENTS.md` | `SessionStart` | `UserPromptSubmit` | `Stop` |
| Codex（需先信任本專案） | `AGENTS.md` | `SessionStart` | `UserPromptSubmit` | `Stop` |
| Antigravity | `AGENTS.md`、`GEMINI.md` | `SessionStart` | `PreInvocation` | `Stop`（異常中止另留一筆原因） |
| Gemini CLI／Hermes／Cursor | `GEMINI.md` 或 `AGENTS.md` | 無，依 `AGENTS.md` 手動執行 | 無 | 無 |
| GrabBot（OpenClaw／Clawdbot）／其他 | 工作目錄指向專案根目錄 | 無，貼下方提示詞 | 無 | 無 |

hook 設定檔：`.claude/settings.json`、`.codex/hooks.json`、`.agents/hooks.json`，三者都呼叫 `scripts/agent-hook.py` 與 `scripts/memory.sh`。技能由 `.claude/skills` 與 `.agent/skills` 連結到 `.agents/skills`，只有一份來源。

不會自動載入 `AGENTS.md` 的工具，把這段貼進它的專案指示（System／Project Prompt）：

> 開工或接手時先讀工作區根目錄的 `AGENTS.md`，執行 `sh .agents/scripts/memory.sh brief`。如果只能讀檔，直接開啟 `.agents/handoff/CURRENT.md`、`.agents/memory/INDEX.md` 和 `.agents/memory/lessons.md`。收到新任務先寫進交接再動手，照 `.agents/skills/project-memory/SKILL.md` 保存進度與交接。

## 常用指令

在專案根目錄執行：

```sh
sh .agents/scripts/memory.sh brief
sh .agents/scripts/memory.sh drift
sh .agents/scripts/memory.sh find '關鍵詞'
sh .agents/scripts/memory.sh history
sh .agents/scripts/memory.sh history 2026-12-08
sh .agents/scripts/memory.sh checkpoint <交接版本> <草稿檔>
sh .agents/scripts/memory.sh log '<Agent 名稱>' '<標題>' < 內容檔
sh .agents/scripts/memory.sh check
```

`request` 與 `guard` 兩個子指令由 hook 呼叫，平常不必手動執行。

## 收工提醒的條件

`Stop` hook 只在三個條件同時成立時要求 Agent 先存檔：交接超過 20 分鐘沒更新、交接之後有檔案變動、變動發生在這一輪。同一輪只提醒一次。要調整間隔，設定環境變數 `AGENT_MEMORY_NUDGE_MINUTES`，設為 `0` 即停用。

## 權威來源與外部記憶工具

`.agents/` 是本專案唯一跨工具、可版控、可離線使用的權威知識庫。即使個別工具另外掛載了私有記憶或本機 `agentmemory` 服務，凡是下一位 Agent 接手時需要知道的專案事實、決策、經驗與交接進度，都必須寫回 `.agents/`。

`handoff/.requests.tsv` 是例外：它存放 hook 截短後的使用者原始要求，只留在本機（已列入 `.gitignore`），不會進版控，也不會帶到其他機器。

## 並行編輯與多工作樹

- **同一 checkout**：各工具立即讀寫同一份檔案。
- **不同 clone、worktree 或遠端環境**：接手前先透過 Git 同步程式碼與 `.agents/`，並確認交接列出的未提交變更是否已帶入。
- **並行寫入保護**：`memory.sh checkpoint <交接版本>` 會比對 `brief` 給出的版本雜湊，若期間已被另一個 Agent 更新就會拒絕寫入；收到衝突提示時先重讀 `brief`、合併最新內容再儲存。
- **殘留鎖處理**：若程序被強制中斷導致持續提示有其他寫入者，確認沒有 `memory.sh checkpoint` 正在執行後，移除空目錄 `.agents/handoff/.checkpoint.lock` 再重試。

## 姊妹資料夾（選用）

若本專案之後需要與其他 Agent folder 連動，新增 `.agents/siblings`，每行填一筆 `名稱|絕對路徑`。`brief` 會自動附上對方交接的更新時間、進行中任務與下一步，`check` 也會在找不到對方交接檔時提醒。
