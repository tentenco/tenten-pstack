# 12-08-poteto-pstack-agent：共用 Agent 指引

本檔是整個資料夾的唯一規則入口，跨工具的知識、決策、經驗與交接進度集中在 `.agents/`。

- **Claude Code**：由 `CLAUDE.md` 匯入本檔；`.claude/settings.json` 的 hook 負責載入摘要、記錄使用者要求與收工提醒。
- **Antigravity**：直接讀取本檔與 `.agents/skills/`；`.agents/hooks.json` 提供同樣三個 hook。
- **Codex**：直接讀取本檔與 `.agents/skills/`；信任本專案後由 `.codex/hooks.json` 提供同樣三個 hook。
- **Gemini CLI**：由 `GEMINI.md` 匯入本檔。
- **GrabBot（OpenClaw／Clawdbot）與其他工具**：將工作目錄指向本資料夾根目錄即可讀取本檔。這些工具沒有 hook，下列步驟要自己執行；若工具不會自動載入本檔，見 [.agents/README.md](.agents/README.md) 的通用提示詞。

## 開工與接手

1. 開始工作或跨工具接手時，先讀啟動 hook 帶入的 `memory.sh brief`；若未自動帶入，在專案根目錄執行 `sh .agents/scripts/memory.sh brief`。
2. 摘要出現「交接可能落後」時，代表上一位 Agent 沒存檔就中斷（額度用盡、當機或視窗被關）。先依它列出的使用者要求、檔案變動與 commit，搭配 `git diff` 重建前情並寫回交接，再接著做；看不出意圖就問使用者。
3. 無法執行終端機指令時，直接依序開啟：
   - `.agents/handoff/CURRENT.md`
   - `.agents/memory/INDEX.md`
   - `.agents/memory/lessons.md`
4. 依 `INDEX.md` 按需讀取與本次任務相關的主題檔，不要一次把整個歷史塞進 context。需要追查前情時，執行 `sh .agents/scripts/memory.sh history [YYYY-MM-DD]` 或 `sh .agents/scripts/memory.sh find '關鍵詞'`；無終端時按日期讀 `.agents/log/`。
5. 動手前先用 Git、實際檔案或測試結果對照交接中的工作基準。以目前使用者的要求與授權為準，歷史交接只提供前情。

## 保存進度與交接

照 [project-memory](.agents/skills/project-memory/SKILL.md) 維護記憶與交接：

- **先記再做**：收到新任務或排隊任務，第一步就把它寫進 `.agents/handoff/CURRENT.md`，再開始動手。工具隨時可能因額度或 context 用盡而中斷，只存在對話裡的計畫不會留下來。
- 完成重要階段、遇到卡點、準備切換工具或收工時，再更新一次交接（保留仍有效的任務、卡點與 FIFO 待辦順序），並透過 `sh .agents/scripts/memory.sh checkpoint <交接版本>` 寫入以避免覆蓋他人更新。
- 收工時用 `sh .agents/scripts/memory.sh log '<Agent 名稱>' '<標題>'` 追加當日紀錄（內容從標準輸入讀取，只追加、不改寫）；純問答可只追加紀錄。
- 未來還會用到的專案知識、技術決策、使用者偏好與更正，寫入 `.agents/memory/` 對應主題檔（新增主題時同步更新 `INDEX.md`），不要只留在單一工具的私有記憶或外部記憶伺服器。
- 完成記憶更新後執行 `sh .agents/scripts/memory.sh check`，確認沒有 `FAIL`。
- 有 hook 的工具在工作超過 20 分鐘沒更新交接時，會在結束前被要求先存檔；照做即可，不要繞過。

## 專案規則

- 專案目標、範圍與現況記在 `.agents/memory/project.md`，技術棧與常用指令記在 `.agents/memory/stack.md`，有變動直接更新主題檔，不要把長篇細節堆在本檔。
- 嚴禁把 API key、token、密碼、私鑰或個資寫進 `.agents/`。本 repo 是公開的，`.agents/` 的內容等同公開文件；客戶名稱、其他專案名稱、帳號 ID 與本機絕對路徑也不要寫入。
- 溝通、回覆、交接與記憶一律使用繁體中文；程式識別名稱、指令與路徑維持英文。
- 離線 HTML 報告寫成單一獨立檔案，預設放在 `reports/<short-kebab-name>.html`，回報本機檔案或資料夾時附完整可點擊的 `file://` 連結。
- 若未來有需要連動的姊妹專案資料夾，可新增 `.agents/siblings`（每行 `名稱|絕對路徑`，此檔不進 Git），`brief` 與 `check` 會自動納入。
