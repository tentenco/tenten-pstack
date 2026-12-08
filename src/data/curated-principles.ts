import type { CuratedPrincipleOverlay } from "@/domain/pstack";

export const CURATED_PRINCIPLES: Readonly<Record<string, CuratedPrincipleOverlay>> = {
  "principle-attack-the-premise": {
    titleZh: "質疑前提",
    ruleZh: "當兩個以上基於同一前提的修法都在同一個關卡失敗，把該前提寫下來並直接驗證，再動手寫下一個修法。",
    whenToApplyZh: "連續兩次以上修補都沒過同一個測試、CI 或重現條件，且每次都假設同一個成因時。",
    insteadOfZh: "沿用原本的猜測，不斷加上第三、第四個微調修補或補救機制。",
    doThisZh: "把失敗修法共用的前提寫成一句話，設計一個能推翻它的觀察並先執行，看失敗怎麼分布。",
    insteadOfEn: "Stack a third or fourth patch on the same assumption after earlier fixes fail the same gate.",
    doThisEn: "Write the shared premise in one sentence and run an observation that would differ if the premise were false before writing another fix.",
    promptTemplate:
      "Stop patching under the same assumption. Write down the single-sentence premise shared by the failed attempts, design a direct observation that can falsify it, check how the failures are distributed, and share the evidence before proposing the next edit.",
  },
  "principle-boundary-discipline": {
    titleZh: "邊界紀律",
    ruleZh: "把驗證、型別收窄與錯誤處理集中在系統邊界（CLI、設定檔、網路、外部 API）；內部直接信任型別，核心邏輯寫成純函式。",
    whenToApplyZh: "接線輸入驗證、錯誤處理、設定載入或框架轉接層時。",
    insteadOfZh: "在每個內部函式重複做 null 檢查、schema 驗證，或把 HTTP 與框架物件一路傳進核心邏輯。",
    doThisZh: "只在資料跨越邊界時解析成領域型別；內部殼層保持薄，業務規則抽成無副作用的純函式。",
    insteadOfEn: "Repeat null checks and validation inside every internal helper, passing raw transport or framework objects deep into core logic.",
    doThisEn: "Parse raw data into domain types once at the system boundary, keep framework adapters thin, and write core logic as pure functions.",
    promptTemplate:
      "Audit where data enters this flow. Parse, narrow types, and handle errors strictly at the boundary (CLI, config, API, storage). Remove redundant inner nil checks and extract core logic into pure functions free of framework types.",
  },
  "principle-build-the-lever": {
    titleZh: "打造槓桿工具",
    ruleZh: "凡是非瑣碎的工作（修改、遷移、分析、檢查），寫出能執行或驗證它的工具，不要純手工做；工具本身就是審查者可重跑的產物。",
    whenToApplyZh: "工作超過幾處明顯修改，涵蓋批次改動、資料轉換、盤點分析或重複性驗證時。",
    insteadOfZh: "逐檔手動複製貼上 Markdown、改程式碼，或用一次性的目視檢查宣告完成。",
    doThisZh: "先手工做完第一個單元，接著寫出可安全重跑的最小腳本、codemod、產生器或 subagent 技能並回頭驗證。",
    insteadOfEn: "Copy files, apply migrations, or run audits by hand with one-off manual checks that no reviewer can rerun.",
    doThisEn: "Do one unit by hand, then write the smallest rerunnable script, codemod, generator, or delegate skill that performs and verifies the rest.",
    promptTemplate:
      "Treat this task as non-trivial. Prove the shape on one unit first, then build the smallest deterministic, rerunnable script, codemod, or verification check to execute and validate the rest so a reviewer can rerun the exact artifact.",
    usedInThisBuild: true,
    buildEvidenceZh:
      "撰寫具確定性的 scripts/extract-pstack.mjs（含 --check 驗證模式），自動解析上游全部 86 份來源檔案，而非人工複製貼上 Markdown。",
    buildEvidenceEn:
      "Wrote deterministic scripts/extract-pstack.mjs with --check mode to parse all 86 upstream files instead of hand-copying markdown.",
  },
  "principle-encode-lessons-in-structure": {
    titleZh: "把教訓編進結構",
    ruleZh: "把重複出現的規則寫成 lint、中繼資料旗標、執行期檢查或腳本，而不是再堆更多說明文字。",
    whenToApplyZh: "第二次寫下相同提醒，或在審查中反覆糾正同一類錯誤時。",
    insteadOfZh: "在 prompt、README 或 AGENTS.md 繼續補長篇警告與人工勾選清單。",
    doThisZh: "直接加入會自動失敗的型別、測試、lint 或腳本檢查；唯有必須靠人工判斷的規則才保留精簡文字與反例。",
    insteadOfEn: "Keep appending prose reminders and manual checklists whenever the same mistake repeats.",
    doThisEn: "Encode the rule as a lint rule, schema flag, runtime assertion, test, or check script, removing the redundant prose rule once enforced.",
    promptTemplate:
      "We hit this correction before. Instead of adding more prose instructions, encode the invariant as a lint rule, type constraint, metadata flag, automated test, or check script that fails loudly when broken.",
    usedInThisBuild: true,
    buildEvidenceZh:
      "把完整性要求（全部 36 個 skills、24 條 principles、22 份 playbooks 與 {{vars}} 變數對應）寫進 Vitest 測試與 extract:check，而非只留文字清單。",
    buildEvidenceEn:
      "Encoded completeness checks (all 36 skills, 24 principles, 22 playbooks, and matching {{vars}}) into Vitest tests and extract:check instead of prose checklists.",
  },
  "principle-exhaust-the-design-space": {
    titleZh: "窮舉設計空間",
    ruleZh: "面對專案裡沒有先例的介面互動或架構抉擇時，先做 2 到 3 個競爭原型並排比較，再決定採用哪一個。",
    whenToApplyZh: "新互動手感、版面配置或陌生架構取捨，無法單靠邏輯推論高低時。",
    insteadOfZh: "直接把腦中第一個想到的方案寫進正式程式碼，邊做邊硬修手感。",
    doThisZh: "快速做出 2 到 3 個方向明確不同的低成本原型，並排實際操作與比較取捨後再定案。",
    insteadOfEn: "Commit to the first layout or architecture idea and build it straight into production code.",
    doThisEn: "Build 2-3 genuinely distinct throwaway prototypes, compare them side by side on feel and tradeoffs, then commit to the winner.",
    promptTemplate:
      "Do not commit to the first design. Build 2 to 3 distinct, low-cost prototypes covering contrasting layouts or structural approaches, compare them side by side with concrete tradeoffs, and wait to implement production code until one direction wins.",
  },
  "principle-experience-first": {
    titleZh: "體驗優先",
    ruleZh: "當實作方便與使用者體驗衝突時，選擇體驗；寧可交付少數打磨到位的核心功能，也不堆一堆粗糙選項。",
    whenToApplyZh: "面臨產品範圍、介面互動、API 設計或程式碼可維護性的取捨時。",
    insteadOfZh: "為了省事直接倒出原始資料、塞滿未經篩選的控制項，把理解成本丟給使用者。",
    doThisZh: "收緊核心使用迴圈，每個選項都必須站得住腳；同時把終端使用者、匯入 API 的同事與下一位維護者都當成使用者。",
    insteadOfEn: "Dump raw internals or ship ten rough toggles because it matches the backend structure more easily.",
    doThisEn: "Tighten the core loop, justify every control, polish feedback and error states, and ship fewer complete features over many rough ones.",
    promptTemplate:
      "Evaluate this change from the consumer's perspective (end user, API caller, and next maintainer). Cut unjustified options, tighten the core workflow, and polish alignment, feedback, and error states instead of taking the implementation shortcut.",
    usedInThisBuild: true,
    buildEvidenceZh:
      "打造互動式參數化 Prompt 工作台、⌘K 指令面板、情境路由器與可分享的 ?stack= 網址，而非靜態 Markdown 傾印頁。",
    buildEvidenceEn:
      "Built live parameterized prompt builders, a ⌘K command palette, scenario router, and shareable ?stack= URLs instead of a static markdown dump.",
  },
  "principle-explain-the-number": {
    titleZh: "解釋每個數字",
    ruleZh: "在採信、回報或依據任何量測數據（加速、退化、吞吐量、延遲、評測分數）做決定前，找出真正的瓶頸並排除量錯對象的可能。",
    whenToApplyZh: "準備跑基準測試、效能分析或評測，以及解讀與回報量測結果前。",
    insteadOfZh: "跑一次 benchmark 看到變快 30% 就直接貼進 PR，不附次數、離散度或 profiler 證據。",
    doThisZh: "先寫下會改變決策的門檻與雜訊下限；用 profile 或計數器回答「為何沒快兩倍」，排除快取、錯誤與跳過的工作，並附上樣本數與分布。",
    insteadOfEn: "Report a single-run speedup or eval delta as fact without checking noise, caching, skipped work, or the actual bottleneck.",
    doThisEn: "State the decision threshold and noise floor first, identify the limiter from a live profile or counter, rule out confounders, and report run count and spread.",
    promptTemplate:
      "Before reporting this metric, state what threshold would change our decision and the run-to-run noise floor. Explain what bounds the number using profile or counter evidence (ask why not 2x), rule out cached or skipped work, and include run count and spread.",
  },
  "principle-fix-root-causes": {
    titleZh: "根治成因",
    ruleZh: "把每個症狀一路追回系統第一次出錯的位置並在源頭修復；唯有該狀態本來就合法時，加上防呆檢查才算修復。",
    whenToApplyZh: "追查 bug、異常狀態、錯誤日誌或測試失敗時。",
    insteadOfZh: "在發生錯誤的位置補上 try/catch、靜默重試、optional chaining 或數值截斷把症狀蓋過去。",
    doThisZh: "先重現問題，追問為何會產生非法狀態直到找到錯誤決策點；一次修掉整個專案的同類模式，並思考能否加上低成本常駐訊號。",
    insteadOfEn: "Hide the failure at the symptom site with a defensive guard, silent retry, swallowed error, or clamped value.",
    doThisEn: "Reproduce the failure, trace back to the first illegitimate state transition, fix the fault and sibling occurrences there, and guard only legitimate states.",
    promptTemplate:
      "Reproduce this symptom first and trace it back to the first place the system made a wrong decision. Do not mask an illegal state with a retry, fallback, or catch block. Fix the root pattern across every call site that shares it.",
  },
  "principle-foundational-thinking": {
    titleZh: "從地基思考",
    ruleZh: "寫業務邏輯前先定好核心型別與資料結構、排對鷹架與功能的順序，並確認並行角色共用哪些狀態；資料形狀對了，下游程式碼自然清楚。",
    whenToApplyZh: "開始新功能、重構、規劃資料流或設計多執行緒／多 Agent 共用狀態前。",
    insteadOfZh: "急著寫元件與分支邏輯，做到一半才反覆改欄位名稱與補轉型膠水。",
    doThisZh: "先清掉死碼，再建好型別、測試與共用鷹架；依主要存取路徑選對資料結構，並隔離會被同時修改的狀態。",
    insteadOfEn: "Jump straight into UI or business logic and patch the data shape with adapter glue later.",
    doThisEn: "Define core types, access patterns, concurrency isolation, and shared test scaffolding first so downstream code stays obvious.",
    promptTemplate:
      "Before writing implementation logic, define the core data structures and types matched to the dominant access patterns. Check whether concurrent actors share mutable state, and sequence shared scaffolding (schemas, tests, scripts) ahead of feature code.",
    usedInThisBuild: true,
    buildEvidenceZh:
      "在動手寫任何 UI 前，先定義 src/domain/pstack.ts 的 Zod schema，並將產出拆分為 catalog.json 索引與逐筆 details/ 檔案。",
    buildEvidenceEn:
      "Defined src/domain/pstack.ts Zod schemas and split catalog.json plus per-entry details/ payloads before building UI.",
  },
  "principle-guard-the-context-window": {
    titleZh: "守住脈絡視窗",
    ruleZh: "把龐大輸出、長檔掃描與分片任務交給 subagent，主對話只保留精煉摘要，不塞原始 payload。",
    whenToApplyZh: "面臨大型 log、trace、長檔全文、重複讀取或展開多路規劃時。",
    insteadOfZh: "把幾萬行 profile、完整 transcript 或全部搜尋結果直接倒進主對話視窗。",
    doThisZh: "控制每個階段的檔案數與輪次預算，派 subagent 消化大量資料並只回傳具引用的結論與關鍵行號。",
    insteadOfEn: "Dump raw multi-megabyte logs, traces, or repeated full-file reads directly into the main conversation thread.",
    doThisEn: "Delegate bulky parsing and fan-out reads to subagents with scoped phase budgets, keeping only compact cited summaries in the main thread.",
    promptTemplate:
      "Protect the main context window. Cap files per phase and delegate bulky log, trace, transcript, or multi-file scans to a subagent that returns only a compact summary with exact file paths and evidence.",
  },
  "principle-laziness-protocol": {
    titleZh: "極簡懶人協議",
    ruleZh: "優先刪除與最小改動；用能解決問題的最少程式碼完成任務，避免多餘抽象層與重複決策。",
    whenToApplyZh: "重構、檢視 diff 大小，或想新增共用層、設定旗標與訊號傳遞時。",
    insteadOfZh: "為了假想中的未來擴充，把改動包成三層抽象、五個檔案與重複的條件判斷。",
    doThisZh: "把同一個決策收斂在單一來源並往下傳遞簡單旗標，刪掉不需要的程式碼，讓 diff 保持最小。",
    insteadOfEn: "Introduce speculative layers, boilerplate factories, or duplicate decision logic across several modules.",
    doThisEn: "Consolidate each decision behind one source of truth, delete what is unneeded, and ship the smallest diff that solves the problem.",
    promptTemplate:
      "Apply the smallest change that solves the problem. Consolidate repeated decisions into a single source of truth, remove speculative abstractions or boilerplate, and keep the diff as small as possible.",
    usedInThisBuild: true,
    buildEvidenceZh:
      "在 skills、playbooks、情境路由器與組合建構器之間共用同一套 PromptWorkbench 與 formatHarnessPrompt()，避免重複撰寫複製邏輯。",
    buildEvidenceEn:
      "Reused one PromptWorkbench and one formatHarnessPrompt() helper across skills, playbooks, router, and stack builder instead of duplicating copy logic.",
  },
  "principle-make-operations-idempotent": {
    titleZh: "讓操作具冪等性",
    ruleZh: "無論重跑幾次或上次中途在哪裡中斷，狀態變更操作都能收斂到同一個正確結果。",
    whenToApplyZh: "設計會在崩潰、重啟或重試環境下執行的指令、生命週期步驟、腳本或排程迴圈時。",
    insteadOfZh: "假設上一次執行一定完整成功，直接盲目 append、建檔或沿用未清理的鎖檔。",
    doThisZh: "先讀實際現況再比對目標，只套用差異；用暫存檔加 atomic rename 寫入，並讓殘留的鎖或半成品可被下次執行辨識與協調。",
    insteadOfEn: "Assume prior runs finished cleanly and blindly append records, recreate files, or stall on leftover locks.",
    doThisEn: "Derive every step from observed current state against the target, write via temp path plus atomic rename, and detect stale artifacts so reruns converge.",
    promptTemplate:
      "Make this operation idempotent across crashes and retries. Derive each step from current on-disk or DB state rather than assumed history, write atomically via temp file plus rename, and handle stale locks or half-written records cleanly.",
  },
  "principle-migrate-callers-then-delete-legacy-apis": {
    titleZh: "遷移呼叫端後即刪舊 API",
    ruleZh: "在同一波改動裡把所有呼叫端遷到新內部 API 並直接刪掉舊 API，不保留過渡相容層。",
    whenToApplyZh: "沒有外部相容義務、專案能吸收同步調整，且正在以新內部介面取代舊介面時。",
    insteadOfZh: "留下 deprecated wrapper、雙軌參數或只保護舊實作細節的測試，打算「之後再清」。",
    doThisZh: "一次把所有內部呼叫端換成新介面、更新測試驗證新契約，並在同一個 PR 波段刪除舊 API 與過時測試。",
    insteadOfEn: "Keep deprecated internal wrappers, dual code paths, and legacy tests around indefinitely for backward compatibility nobody needs.",
    doThisEn: "Migrate every internal caller to the new API, update tests to assert the new contract, and delete the legacy API in the same wave.",
    promptTemplate:
      "Migrate all internal callers to the new API in this same wave, update tests to verify the new contract, and delete the legacy API plus any tests tied only to pre-refactor internals instead of keeping a compatibility shim.",
  },
  "principle-minimize-reader-load": {
    titleZh: "降低讀者認知負荷",
    ruleZh: "計算從問題到答案之間有幾層跳轉，以及讀者腦中要記多少隱藏狀態；摺疊單一呼叫端包裝並縮小可變狀態範圍。",
    whenToApplyZh: "撰寫或審查難以追蹤來源、跳轉過多或狀態散落的程式碼時。",
    insteadOfZh: "建立只有一個呼叫端的轉發函式、沒有第二實作的 adapter，或散落各處的模組與全域可變狀態。",
    doThisZh: "把純轉發包裝內聯、以回傳值取代原地修改、用衍生值取代手動同步，讓新讀者在 30 秒內答出資料從哪來、誰能改它。",
    insteadOfEn: "Scatter one-caller pass-through wrappers, single-implementation adapters, and synced mutable state across files.",
    doThisEn: "Inline forwarding layers, narrow mutable scope (returns over mutations, locals over globals), derive instead of sync, and validate invariants once at the boundary.",
    promptTemplate:
      "Reduce reader load on this code. Inline one-caller forwarding wrappers and unused adapters, shrink mutable state scope (prefer return values and derived values over synced state), and make sure a reader can trace origin and writers in under 30 seconds.",
    usedInThisBuild: true,
    buildEvidenceZh:
      "將 98.8 KB 輕量索引與原始 SKILL.md 詳情載荷分離，並把格式化輔助函式收斂為單一檔案內的純函式。",
    buildEvidenceEn:
      "Split the 98.8 KB index from raw SKILL.md detail payloads and collapsed formatting helpers into pure single-file functions.",
  },
  "principle-model-the-domain": {
    titleZh: "用結構表達領域",
    ruleZh: "用資料結構直接編碼領域規則，而不是把狀態判斷散落在四處的條件分支裡。",
    whenToApplyZh: "撰寫帶狀態邏輯、發現 if/else 鏈越長越長，或多個檔案重複相同形狀假設時。",
    insteadOfZh: "加第二個必須與第一個手動同步的 boolean 旗標，或在五個檔案各補一段 if/else。",
    doThisZh: "視需求選用狀態機、discriminated union、宣告式 map／registry 或 reducer 讓無效狀態無法出現；若範圍單純且不成長則保持樸素。",
    insteadOfEn: "Add another boolean that must stay in sync with the first, or extend parallel if/else chains across multiple files.",
    doThisEn: "Encode valid states and transitions in a discriminated union, state machine, declarative registry, or typed model that deletes scattered branches.",
    promptTemplate:
      "Replace these scattered conditionals or paired booleans with an explicit domain structure (discriminated union, state machine, or declarative registry) that eliminates invalid states. Keep it plain if the logic is truly local and static.",
    usedInThisBuild: true,
    buildEvidenceZh:
      "採用 discriminated kind 聯集型別、明確的 HarnessTarget / SkillCategory 列舉與宣告式分類 registry，取代零散的布林旗標。",
    buildEvidenceEn:
      "Used discriminated kind unions, explicit HarnessTarget / SkillCategory enums, and declarative category registries instead of scattered booleans.",
  },
  "principle-never-block-on-the-human": {
    titleZh: "不卡在等待人工確認",
    ruleZh: "可逆工作先做完並呈現結果，讓人工事後微調；只把確認留給不可逆操作。",
    whenToApplyZh: "正在進行寫程式碼、編輯筆記、拆任務等可逆操作，卻想停下來問「我可以做 X 嗎」時。",
    insteadOfZh: "每遇到一個小設計或命名選擇就中斷流程詢問使用者，讓非同步執行停擺。",
    doThisZh: "做出合理選擇直接推進並說明理由與取捨；僅在 force-push、刪除正式資料、對外發訊或正式部署前停下確認。",
    insteadOfEn: "Pause async work to ask 'should I do X?' before making reversible, reviewable code edits.",
    doThisEn: "Pick a reasonable reversible option, execute, explain the choice, and reserve confirmation prompts strictly for irreversible actions.",
    promptTemplate:
      "Do not stop to ask permission on reversible edits. Make the most reasonable decision, complete the work, note what you chose and why in the summary, and pause only for irreversible actions (force-push, destructive data deletion, deploy, or external messages).",
  },
  "principle-outcome-oriented-execution": {
    titleZh: "結果導向執行",
    ruleZh: "在有明確階段邊界的重寫與遷移中，直接朝目標架構收斂，不要為了維持每個中間步驟平滑而寫一次性相容碼。",
    whenToApplyZh: "執行已規劃、具階段邊界且可逆的系統重寫或大規模遷移時。",
    insteadOfZh: "為了讓每個暫存提交都維持舊架構運作，硬寫大量最後會變長期技術債的過渡橋接碼。",
    doThisZh: "明確宣告允許暫時中斷的範圍，遷移中針對正在改動的區域跑高訊號檢查，並在計畫完成邊界跑完整靜態與執行期驗證。",
    insteadOfEn: "Write throwaway transitional compatibility code just to keep every intermediate step green during a planned rewrite.",
    doThisEn: "Declare the scoped migration boundary, converge directly onto the target architecture, keep targeted checks running mid-flight, and verify fully at completion.",
    promptTemplate:
      "This is a scoped migration with an explicit phase boundary. Declare where temporary breakage is acceptable, converge directly toward the target architecture without throwaway bridge shims, and run full static and runtime verification once the phase lands.",
  },
  "principle-prove-it-works": {
    titleZh: "證明它真的有效",
    ruleZh: "宣告完成前直接驗證真實產出（實際執行功能、讀出實際值、檢視 diff），不拿代理指標、自我回報或「有編譯過」充數。",
    whenToApplyZh: "完成任何改動後、準備回報成功或送出 PR 前。",
    insteadOfZh: "只憑檔案修改時間、快取輸出、靜態推論或「tsc 過了」就說功能正常。",
    doThisZh: "實際啟動並操作真實產出、核對實際回傳與 diff；盡量把比對寫成可重跑腳本，檢查失敗時先懷疑觀察方式是否準確。",
    insteadOfEn: "Declare done based on file mtimes, cached logs, self-reports, or 'it compiles' without inspecting the real output.",
    doThisEn: "Exercise the real artifact, read the actual value, inspect the diff, and script repeatable verification whose output the reviewer can inspect.",
    promptTemplate:
      "Do not declare done yet. Verify the change against the real artifact—run the actual feature or command, inspect the concrete output and git diff, and report exact command results rather than inferring success from compilation alone.",
    usedInThisBuild: true,
    buildEvidenceZh:
      "以真實產出逐項驗證：extract:check、tsc --noEmit、vitest run、next build、astryx doctor，以及本機 Ego Lite Browser 實機 QA。",
    buildEvidenceEn:
      "Verified against real artifacts (extract:check, tsc --noEmit, vitest run, next build, astryx doctor, and live Ego Lite Browser QA).",
  },
  "principle-redesign-from-first-principles": {
    titleZh: "從第一性原理重設計",
    ruleZh: "把新需求整合進既有設計時，當作這個需求從第一天就是核心假設來重新設計，而不是外掛補丁。",
    whenToApplyZh: "新需求與現行架構假設衝突，硬塞會產生特例分支或外掛欄位時。",
    insteadOfZh: "在原本介面旁邊外掛一個 optional flag 或特殊處理分支，讓設計越來越零碎。",
    doThisZh: "先讀完所有受影響檔案，問「若一開始就有這需求會怎麼設計」，將調整同步到型別、文件、範例與理由，再分步交付。",
    insteadOfEn: "Bolt a new requirement onto an old design with sidecar flags and special-case workarounds.",
    doThisEn: "Design as if the requirement were foundational from day one, propagate it through types, docs, and examples, and land the redesign incrementally.",
    promptTemplate:
      "Read every affected file first and ask what we would build from scratch if this requirement had existed on day one. Avoid bolting it on with special-case flags; propagate the clean design across types, docs, and examples, then deliver incrementally.",
  },
  "principle-separate-before-serializing-shared-state": {
    titleZh: "先分離再序列化共用狀態",
    ruleZh: "當並行角色可能寫入同一份狀態時，先消除共用；唯有單一共用寫入目標是真正不變量時，才用結構手段序列化。",
    whenToApplyZh: "多個 worker、subagent、工作程序或非同步任務可能寫入同一個檔案、分支、key 或物件時。",
    insteadOfZh: "讓兩個 worker 各自改寫同一份 state.json 的不同欄位，或只在 prompt 裡口頭叮嚀不要互蓋。",
    doThisZh: "預設給每個角色獨立檔案、key、分支或目錄並在讀取端合併；真的必須共用時，改用 lockfile、單一 writer、順序階段或 CAS。",
    insteadOfEn: "Have concurrent workers edit the same file or state.json field and rely on prose instructions or premature locks to avoid races.",
    doThisEn: "Give each concurrent actor its own file, key, branch, or directory and merge on read; serialize structurally (lockfile, single writer, CAS) only when one writer is a true invariant.",
    promptTemplate:
      "Check whether concurrent actors actually need a shared write target. Default to isolating each actor into its own file, key, branch, or directory and merging on read. Only if one shared target is a real invariant, add structural serialization (single writer, lockfile, or CAS).",
  },
  "principle-sequence-verifiable-units": {
    titleZh: "切分為可驗證的小單元",
    ruleZh: "把多步驟工作、遷移與 PR 堆疊切成各自收尾於可驗證狀態的小單元，當前一關變綠才往下一步前進。",
    whenToApplyZh: "進行大範圍掃描修改、跨檔遷移、多階段計畫或整理 commit 與 PR 順序時。",
    insteadOfZh: "一口氣改完 40 個檔案最後才跑一次測試，壞掉時分不清是哪一步引入的問題。",
    doThisZh: "每個單元都走「已知良好 → 單一改動 → 跑檢查 → 繼續」；依能自我證明的順序交付（先失敗測試再修法、先減法再重塑、先基準再優化）。",
    insteadOfEn: "Batch dozens of edits across phases and run verification only once at the very end.",
    doThisEn: "Bracket each small unit between known-good checks, never advance on red, and order commits so the sequence proves itself (failing test before fix, baseline before optimization).",
    promptTemplate:
      "Break this multi-step task into small verifiable units. Start from a known-good state, make one focused change, run its check, and proceed only when green. Order commits so each unit proves the next (e.g., subtraction before reshape, failing test before fix).",
    usedInThisBuild: true,
    buildEvidenceZh:
      "依序推進 extractor → schema 與測試 → 主題樣式 → 頁面 → 建置 → 瀏覽器 QA，每一道關卡通過後才進入下一階段。",
    buildEvidenceEn:
      "Sequenced extractor -> schema/tests -> theme -> pages -> build -> browser QA, checking each gate before advancing.",
  },
  "principle-subtract-before-you-add": {
    titleZh: "先減法再加法",
    ruleZh: "演進系統時先刪掉死碼、多餘驗證器與空殼參照，在更精簡的基底上再開始建置。",
    whenToApplyZh: "準備新增功能、安排重構順序或精簡既有 prompt 與規則檔時。",
    insteadOfZh: "在堆滿舊相容碼與過時設定的系統上直接疊加新功能與新驗證。",
    doThisZh: "把移除排在建置前面、先砍到最小集合再打磨，只針對實際觀察到的使用情境設計，不留毫無新意的空殼檔案。",
    insteadOfEn: "Layer new features, speculative guards, and extra validators directly on top of dead code and stub files.",
    doThisEn: "Delete dead weight, redundant validators, and empty stubs first, trim to observed usage before polishing, then build on the cleaner base.",
    promptTemplate:
      "Before adding new code or abstractions, subtract first. Identify and delete dead code, speculative validators, redundant prompt lines, and empty stubs, then build the new change on the simpler base.",
  },
  "principle-test-behavior-not-implementation": {
    titleZh: "測行為，不測實作",
    ruleZh: "測試應斷言使用者透過公開介面可觀察到的結果，讓行為壞掉時必失敗、內部重構時仍保持通過。",
    whenToApplyZh: "新增、修改或決定是否保留任何單元與整合測試時。",
    insteadOfZh: "斷言私有函式呼叫順序、mock 內部 helper、比對由被測程式碼算出的預期值，或鎖死錯誤訊息字句。",
    doThisZh: "從公開介面送入具體輸入，依需求推導預期值；用兩個假想改動檢驗測試——弄壞行為要會紅燈、只改內部實作要維持綠燈。",
    insteadOfEn: "Assert internal helper call order, mirror code-under-test calculations, or pin fragile error message wording.",
    doThisEn: "Drive the public interface with concrete inputs and requirement-derived outputs so the test catches broken observable behavior and survives internal refactors.",
    promptTemplate:
      "Review or write tests against observable public behavior only (return values, typed errors, readable state, external side effects). Verify each test would fail if the behavior broke and still pass if internal helpers were rewritten.",
  },
  "principle-type-system-discipline": {
    titleZh: "型別系統紀律",
    ruleZh: "讓編譯器直接拒絕不可能的狀態、混用的原始型別與漏處理的分支；外部資料在邊界解析，型別從權威 schema 推導。",
    whenToApplyZh: "在靜態型別語言設計資料結構、函式簽章、API 介面或資料載入層時。",
    insteadOfZh: "到處用 any、as 強制轉型、裸 string 傳遞不同語意的 ID，或手寫一份與 schema 脫節的平行 interface。",
    doThisZh: "為不同語意的原始型別建立 brand、在邊界用 parse 函式驗證外部輸入、用 exhaustive never 窮舉 union，並直接從權威 schema 推導型別。",
    insteadOfEn: "Use any, blind type casts, interchangeable raw strings for distinct IDs, or hand-maintained parallel types copied from schemas.",
    doThisEn: "Brand semantic primitives, parse untyped external inputs at boundaries, exhaust union variants with never checks, and derive types directly from authoritative schemas.",
    promptTemplate:
      "Enforce strict type discipline here: eliminate any and unsafe casts, parse external inputs at the boundary into validated models, use exhaustive never checks on union switches, brand distinct primitive IDs where helpful, and derive types from the authoritative schema.",
    usedInThisBuild: true,
    buildEvidenceZh:
      "於資料載入邊界（src/data/catalog.ts）用 Zod schema 解析產生的 JSON，switch 皆以 never 窮舉檢查，全程零 any。",
    buildEvidenceEn:
      "Parsed generated JSON with Zod schemas at the loader boundary (src/data/catalog.ts), used exhaustive never switch arms, and kept zero any.",
  },
} satisfies Record<string, CuratedPrincipleOverlay>;
