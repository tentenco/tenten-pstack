# 專案經驗

開工必讀。使用者糾正 Agent 或踩到值得避免的坑時，加一條能改變之後做法的規則，格式：

`- 當 X，應 Y。（YYYY-MM-DD，Agent 名稱）適用：範圍。驗證：怎麼確認。`

新的放最上面。同類錯誤再發生時改寫原條目，不要重複加。

## 規則

- 當收到新任務或排隊任務時，應先把任務寫進 `CURRENT.md` 再動手，不要等做完才記。（2026-12-08，Claude Code）適用：所有 Agent。起因：Antigravity 額度用盡中斷時，交接仍寫「進行中的任務：無」，typography 與 GitHub push 兩個要求只能靠使用者截圖找回。驗證：開工幾分鐘內執行 `sh .agents/scripts/memory.sh brief`，交接已列出該任務。
- 當要記錄專案相關知識、決策或進度時，應寫進 `.agents/` 對應檔案並同步 `INDEX.md`，不要只留在單一 Agent 的私有記憶。（2026-12-08，Antigravity）適用：所有 Agent。驗證：`sh .agents/scripts/memory.sh check` 通過，且下一個工具執行 `brief` 看得到最新內容。
- 當回覆使用者（含進度更新與收工摘要）時，應一律使用繁體中文，僅保留程式識別名稱、指令與路徑為英文。（2026-12-08，Antigravity）適用：所有對使用者的輸出。驗證：回覆內文沒有整段英文。
- 當要將設定或紀錄寫入 `.agents/` 時，應只記錄變數名稱與取得路徑，不要寫入任何 API key、token、密碼或私鑰。（2026-12-08，Antigravity）適用：所有記憶、交接與紀錄檔。驗證：`sh .agents/scripts/memory.sh check` 的密鑰掃描無 `FAIL`。
