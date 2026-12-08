#!/bin/sh
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
AGENTS="$ROOT/.agents"
MEM="$AGENTS/memory"
CURRENT="$AGENTS/handoff/CURRENT.md"
REQUESTS="$AGENTS/handoff/.requests.tsv"
LOGDIR="$AGENTS/log"
SIBLINGS="$AGENTS/siblings"
NUDGE_MINUTES=${AGENT_MEMORY_NUDGE_MINUTES:-20}
NUDGE_EXIT=3
REQUEST_MAX_BYTES=2000
REQUEST_KEEP_LINES=200
PENDING_REQUEST_LIMIT=8
DRIFT_LIST_LIMIT=12
BRIEF_BUDGET_BYTES=12000
TAB=$(printf '\t')
SECRET_PATTERN='(sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|glpat-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{30,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(api[_-]?key|secret|password|token)[[:space:]]*[:=][[:space:]]*[A-Za-z0-9/+_-]{16,})'

section() {
  printf '\n===== %s =====\n' "$1"
}

show_file() {
  if [ -f "$1" ]; then
    cat "$1"
  else
    printf '(缺少 %s)\n' "${1#"$ROOT"/}"
  fi
}

revision() {
  printf '%s\n' "$1" | cksum | tr ' ' '-'
}

mtime() {
  stat -c %Y "$1" 2>/dev/null || stat -f %m "$1" 2>/dev/null || printf '0\n'
}

stamp() {
  date -d "@$1" '+%m-%d %H:%M' 2>/dev/null || date -r "$1" '+%m-%d %H:%M' 2>/dev/null || printf '%s\n' "$1"
}

in_git() {
  git -C "$ROOT" rev-parse --is-inside-work-tree >/dev/null 2>&1
}

work_files() {
  if in_git; then
    git -C "$ROOT" -c core.quotePath=false ls-files -m -o --exclude-standard
  else
    (cd "$ROOT" && find . -type f -newer "$CURRENT" \
      ! -path './.git/*' ! -path './node_modules/*' ! -path './.next/*' ! -path './out/*' ! -path './dist/*' \
      | sed 's|^\./||')
  fi
}

changed_since_handoff() {
  [ -f "$CURRENT" ] || return 0
  base=$(mtime "$CURRENT")
  work_files | while IFS= read -r path; do
    case "$path" in
      .agents/handoff/*|.agents/log/*|.agents/memory/*) continue ;;
    esac
    if [ -f "$ROOT/$path" ] && [ "$ROOT/$path" -nt "$CURRENT" ]; then
      at=$(mtime "$ROOT/$path")
      if [ "$at" -gt "$base" ]; then
        printf '%s\t%s\n' "$at" "$path"
      fi
    fi
  done | sort -rn
}

commits_since_handoff() {
  [ -f "$CURRENT" ] || return 0
  in_git || return 0
  git -C "$ROOT" rev-parse --verify -q HEAD >/dev/null 2>&1 || return 0
  handoff_path=.agents/handoff/CURRENT.md
  if [ -z "$(git -C "$ROOT" status --porcelain -- "$handoff_path" 2>/dev/null)" ]; then
    recorded=$(git -C "$ROOT" log -1 --format=%H -- "$handoff_path" 2>/dev/null || true)
    [ -n "$recorded" ] || return 0
    git -C "$ROOT" log --format='%h %s' -n "$DRIFT_LIST_LIMIT" "$recorded..HEAD" 2>/dev/null || true
  else
    git -C "$ROOT" log --format='%h %s' -n "$DRIFT_LIST_LIMIT" --since="@$(mtime "$CURRENT")" 2>/dev/null || true
  fi
}

pending_requests() {
  if [ -f "$REQUESTS" ] && [ -f "$CURRENT" ]; then
    awk -F '\t' -v base="$(mtime "$CURRENT")" '$1 + 0 > base + 0' "$REQUESTS" | tail -n "$PENDING_REQUEST_LIMIT"
  fi
}

last_request_epoch() {
  if [ -s "$REQUESTS" ]; then
    tail -n 1 "$REQUESTS" | cut -f 1
  else
    printf '0\n'
  fi
}

workspace() {
  in_git || return 0
  section '工作區'
  branch=$(git -C "$ROOT" symbolic-ref --short -q HEAD || printf '(detached)')
  head=$(git -C "$ROOT" log -1 --format='%h %s' 2>/dev/null) || head='尚無 commit'
  dirty=$(git -C "$ROOT" status --porcelain 2>/dev/null | wc -l | tr -d ' ')
  printf '分支：%s｜HEAD：%s｜未提交：%s 項\n' "$branch" "$head" "$dirty"
}

drift_report() {
  limit=$1
  [ -f "$CURRENT" ] || return 0
  changed=$(changed_since_handoff)
  commits=$(commits_since_handoff)
  pending=$(pending_requests)
  [ -n "$changed$commits$pending" ] || return 0
  section '交接可能落後'
  printf '交接最後寫入：%s。以下發生在那之後，交接可能沒有涵蓋：\n' "$(stamp "$(mtime "$CURRENT")")"
  if [ -n "$pending" ]; then
    printf '\n使用者要求（hook 自動記錄，內容已截短）：\n'
    printf '%s\n' "$pending" | while IFS="$TAB" read -r at agent text; do
      printf -- '- %s｜%s｜%s\n' "$(stamp "$at")" "$agent" "$text"
    done
  fi
  if [ -n "$changed" ]; then
    total=$(printf '%s\n' "$changed" | wc -l | tr -d ' ')
    printf '\n檔案變動 %s 個（新的在前）：\n' "$total"
    printf '%s\n' "$changed" | head -n "$limit" | while IFS="$TAB" read -r at path; do
      printf -- '- %s  %s\n' "$(stamp "$at")" "$path"
    done
    if [ "$total" -gt "$limit" ]; then
      printf -- '- …另有 %s 個：sh .agents/scripts/memory.sh drift\n' "$((total - limit))"
    fi
  fi
  if [ -n "$commits" ]; then
    printf '\n未隨交接更新的 commit：\n'
    printf '%s\n' "$commits" | sed 's/^/- /'
  fi
  printf '\n先用這些線索與 git diff 重建前情，必要時向使用者確認，再更新交接。\n'
}

siblings() {
  [ -f "$SIBLINGS" ] || return 0
  while IFS='|' read -r name path || [ -n "$name" ]; do
    case "$name" in
      ''|\#*) continue ;;
    esac
    [ -n "$path" ] || continue
    section "姊妹資料夾：$name"
    printf '路徑：%s\n' "$path"
    sibling_handoff="$path/.agents/handoff/CURRENT.md"
    if [ -f "$sibling_handoff" ]; then
      awk '/^- (更新|進行中的任務)：/ { print } /^## 下一步$/ { on = 1; print; next } /^## / { on = 0 } on && NF { print }' "$sibling_handoff"
      printf '完整交接：sh %s/.agents/scripts/memory.sh brief\n' "$path"
    else
      printf '這台機器上找不到它的交接。\n'
    fi
  done < "$SIBLINGS"
}

brief() {
  section "交接 .agents/handoff/CURRENT.md"
  if [ -f "$CURRENT" ]; then
    snapshot=$(cat "$CURRENT")
    printf '交接版本：%s\n\n%s\n' "$(revision "$snapshot")" "$snapshot"
  else
    show_file "$CURRENT"
  fi
  drift_report "$DRIFT_LIST_LIMIT"
  workspace
  section "記憶目錄 .agents/memory/INDEX.md"
  show_file "$MEM/INDEX.md"
  section "經驗 .agents/memory/lessons.md"
  show_file "$MEM/lessons.md"
  siblings
  printf '\n工作流程：.agents/skills/project-memory/SKILL.md\n前情：sh .agents/scripts/memory.sh history\n搜尋：sh .agents/scripts/memory.sh find <關鍵詞>\n'
}

drift() {
  report=$(drift_report 500)
  if [ -n "$report" ]; then
    printf '%s\n' "$report"
  else
    printf '交接與工作區一致，沒有未記錄的變動。\n'
  fi
}

history() {
  if [ "$#" -eq 0 ]; then
    log=''
    for file in "$LOGDIR"/????-??-??.md; do
      [ -f "$file" ] && log=$file
    done
    if [ -n "$log" ]; then
      section "${log#"$ROOT"/}（最後 40 行）"
      tail -n 40 "$log"
    else
      printf '目前沒有工作紀錄。\n'
    fi
    return
  fi

  case "$1" in
    [0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]) ;;
    *) usage ;;
  esac
  if [ ! -f "$LOGDIR/$1.md" ]; then
    printf '找不到 %s 的工作紀錄。\n' "$1" >&2
    exit 1
  fi
  cat "$LOGDIR/$1.md"
}

find_memory() {
  query=$1
  cd "$AGENTS"
  set --
  for file in handoff/*.md memory/*.md log/*.md; do
    [ -f "$file" ] && set -- "$@" "$file"
  done
  if [ "$#" -eq 0 ]; then
    printf '目前沒有可搜尋的記憶檔。\n' >&2
    exit 1
  fi
  status=0
  grep -inF -e "$query" "$@" || status=$?
  if [ "$status" -eq 1 ]; then
    printf '找不到符合「%s」的記憶。\n' "$query" >&2
  fi
  return "$status"
}

die() {
  printf '%s\n' "$1" >&2
  exit 1
}

fails=0
warns=0

fail() {
  printf 'FAIL %s\n' "$1"
  fails=$((fails + 1))
}

warn() {
  printf 'WARN %s\n' "$1"
  warns=$((warns + 1))
}

has_secret() {
  LC_ALL=C grep -qiE -e "$SECRET_PATTERN"
}

check_handoff() {
  handoff=$1
  grep -Eq '^- 更新：[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}，[^[:space:]]' "$handoff" \
    || fail "交接需有「- 更新：YYYY-MM-DD HH:MM，Agent」"
  for field in '- 基準：' '- 進行中的任務：'; do
    count=$(grep -c "^$field" "$handoff" || true)
    [ "$count" -eq 1 ] && grep -q "^$field[[:blank:]]*[^[:space:]]" "$handoff" \
      || fail "交接需有一行「${field}」並填寫內容"
  done
  for heading in '現況' '下一步' '卡住／待使用者決定' '待辦佇列'; do
    count=$(grep -Fxc "## $heading" "$handoff" || true)
    [ "$count" -eq 1 ] || fail "交接需有一個「## ${heading}」段落"
  done
}

checkpoint() {
  expected=$1
  shift
  [ -f "$CURRENT" ] || die '找不到 .agents/handoff/CURRENT.md，無法進行版本比對。'
  staging=$(mktemp "$AGENTS/handoff/.checkpoint.XXXXXX")
  lock="$AGENTS/handoff/.checkpoint.lock"
  locked=false
  trap 'rm -f "$staging"; if "$locked"; then rmdir "$lock" 2>/dev/null || true; fi' 0
  trap 'exit 1' HUP INT TERM

  if [ "$#" -eq 0 ]; then
    cat > "$staging"
  else
    [ -f "$1" ] || die "找不到草稿檔：$1"
    cat < "$1" > "$staging"
  fi
  check_handoff "$staging"
  [ "$fails" -eq 0 ] || exit 1
  if has_secret < "$staging"; then
    die '交接包含疑似密鑰，請移除後再儲存。'
  fi

  mkdir "$lock" 2>/dev/null || die '另一個程序正在儲存交接，請重讀 brief 後再試。'
  locked=true
  snapshot=$(cat "$CURRENT")
  [ "$(revision "$snapshot")" = "$expected" ] \
    || die '交接已更新。請重讀 brief，合併最新內容後再儲存。'
  chmod 644 "$staging"
  touch "$staging"
  mv -f "$staging" "$CURRENT"
  printf '已儲存交接。新版本：%s\n' "$(revision "$(cat "$CURRENT")")"
}

request_add() {
  agent=$(printf '%s' "$1" | LC_ALL=C tr '\t\n\r' '   ')
  text=$(head -c "$REQUEST_MAX_BYTES" | LC_ALL=C tr '\t\n\r' '   ' | LC_ALL=C tr -s ' ' | LC_ALL=C sed 's/^ //; s/ $//')
  [ -n "$text" ] || return 0
  if printf '%s' "$text" | has_secret; then
    text='（內容含疑似密鑰，未記錄）'
  fi
  mkdir -p "$AGENTS/handoff"
  if [ -s "$REQUESTS" ]; then
    last=$(tail -n 1 "$REQUESTS" | cut -f 2-)
    if [ "$last" = "$agent$TAB$text" ]; then
      return 0
    fi
  fi
  printf '%s\t%s\t%s\n' "$(date +%s)" "$agent" "$text" >> "$REQUESTS"
  lines=$(wc -l < "$REQUESTS" | tr -d ' ')
  if [ "$lines" -gt "$((REQUEST_KEEP_LINES * 2))" ]; then
    tail -n "$REQUEST_KEEP_LINES" "$REQUESTS" > "$REQUESTS.tmp"
    mv -f "$REQUESTS.tmp" "$REQUESTS"
  fi
}

append_log() {
  agent=$1
  title=$2
  body=$(cat)
  [ -n "$agent" ] && [ -n "$title" ] || die 'Agent 名稱與標題不可為空。'
  [ -n "$body" ] || die '紀錄內容不可為空（從標準輸入讀取）。'
  if printf '%s\n%s\n' "$title" "$body" | has_secret; then
    die '紀錄包含疑似密鑰，請移除後再追加。'
  fi
  today=$(date +%Y-%m-%d)
  mkdir -p "$LOGDIR"
  [ -f "$LOGDIR/$today.md" ] || printf '# %s 工作紀錄\n' "$today" > "$LOGDIR/$today.md"
  printf '\n## %s — %s｜%s\n\n%s\n' "$(date +%H:%M)" "$agent" "$title" "$body" >> "$LOGDIR/$today.md"
  printf '已追加到 .agents/log/%s.md\n' "$today"
}

guard() {
  case "$NUDGE_MINUTES" in
    ''|*[!0-9]*|0) return 0 ;;
  esac
  [ -f "$CURRENT" ] || return 0
  age=$(( ($(date +%s) - $(mtime "$CURRENT")) / 60 ))
  [ "$age" -ge "$NUDGE_MINUTES" ] || return 0
  changed=$(changed_since_handoff)
  [ -n "$changed" ] || return 0
  newest=$(printf '%s\n' "$changed" | head -n 1 | cut -f 1)
  turn_start=$(last_request_epoch)
  [ "$newest" -ge "${turn_start:-0}" ] || return 0
  total=$(printf '%s\n' "$changed" | wc -l | tr -d ' ')
  sample=$(printf '%s\n' "$changed" | head -n 6 | cut -f 2 | tr '\n' ' ')
  current_revision=$(revision "$(cat "$CURRENT")")
  printf '共用交接已 %s 分鐘沒有更新，這段期間有 %s 個檔案變動（%s）。結束前請把目前任務、已驗證成果、下一步與待辦寫回 .agents/handoff/CURRENT.md：以現有內容為底整理完整草稿後執行 sh .agents/scripts/memory.sh checkpoint %s <草稿檔>，並用 sh .agents/scripts/memory.sh log <Agent> <標題> 追加紀錄。這些變動若與你這輪工作無關，說明一句即可結束。\n' \
    "$age" "$total" "${sample% }" "$current_revision"
  return "$NUDGE_EXIT"
}

check_index() {
  index="$MEM/INDEX.md"
  [ -f "$index" ] || return 0
  links=$(awk '{
    while (match($0, /\]\([^)]*\.md\)/)) {
      print substr($0, RSTART + 2, RLENGTH - 3)
      $0 = substr($0, RSTART + RLENGTH)
    }
  }' "$index")

  for file in "$MEM"/*.md; do
    name=${file##*/}
    [ -f "$file" ] || continue
    [ "$name" = INDEX.md ] && continue
    count=$(printf '%s\n' "$links" | grep -Fxc "$name" || true)
    [ "$count" -eq 1 ] || fail "INDEX.md 需登記一次 memory/$name"
  done
  while IFS= read -r link; do
    [ -n "$link" ] || continue
    case "$link" in
      */*|INDEX.md) fail "INDEX.md 應指向同資料夾的主題檔：$link" ;;
      *) [ -f "$MEM/$link" ] || fail "INDEX.md 找不到 memory/$link" ;;
    esac
  done <<EOF
$links
EOF
}

check_json() {
  command -v python3 >/dev/null 2>&1 || return 0
  for jf in .claude/settings.json .agents/hooks.json .codex/hooks.json; do
    [ -f "$ROOT/$jf" ] || continue
    python3 -m json.tool "$ROOT/$jf" >/dev/null 2>&1 || fail "$jf 不是合法 JSON"
  done
}

check_hooks() {
  command -v python3 >/dev/null 2>&1 || warn '找不到 python3：自動記錄要求與收工提醒的 hook 不會運作'
  for wiring in \
    '.claude/settings.json|SessionStart' '.claude/settings.json|UserPromptSubmit' '.claude/settings.json|Stop' \
    '.codex/hooks.json|SessionStart' '.codex/hooks.json|UserPromptSubmit' '.codex/hooks.json|Stop' \
    '.agents/hooks.json|SessionStart' '.agents/hooks.json|PreInvocation' '.agents/hooks.json|Stop'; do
    config=${wiring%%|*}
    event=${wiring##*|}
    [ -f "$ROOT/$config" ] || continue
    grep -q "\"$event\"" "$ROOT/$config" || warn "$config 沒有 $event hook"
  done
}

check_private_files() {
  in_git || return 0
  journal=.agents/handoff/.requests.tsv
  git -C "$ROOT" check-ignore -q "$journal" 2>/dev/null \
    || fail ".gitignore 需排除 $journal（內含使用者原始要求，只留本機）"
  if git -C "$ROOT" ls-files --error-unmatch "$journal" >/dev/null 2>&1; then
    fail "$journal 已被 Git 追蹤，請執行 git rm --cached $journal"
  fi
}

check_budget() {
  size=0
  for file in "$CURRENT" "$MEM/INDEX.md" "$MEM/lessons.md"; do
    [ -f "$file" ] || continue
    size=$((size + $(wc -c < "$file" | tr -d ' ')))
  done
  [ "$size" -le "$BRIEF_BUDGET_BYTES" ] \
    || warn "開工摘要約 ${size} bytes，超過 ${BRIEF_BUDGET_BYTES}：把交接裡的歷史移到 log，合併重複的經驗規則"
}

check() {
  for file in AGENTS.md CLAUDE.md GEMINI.md .agents/README.md \
    .claude/settings.json .agents/hooks.json .codex/hooks.json \
    .agents/scripts/agent-hook.py \
    .agents/handoff/CURRENT.md .agents/memory/INDEX.md .agents/memory/lessons.md \
    .agents/skills/project-memory/SKILL.md .agents/skills/project-memory/references/handoff.md; do
    [ -f "$ROOT/$file" ] || fail "缺少 $file"
  done
  for entry in CLAUDE.md GEMINI.md; do
    [ -f "$ROOT/$entry" ] || continue
    [ "$(head -n 1 "$ROOT/$entry")" = '@AGENTS.md' ] || fail "$entry 應匯入 AGENTS.md"
  done
  for entry in .claude/skills .agent/skills; do
    target=$(readlink "$ROOT/$entry" || true)
    [ "$target" = '../.agents/skills' ] || warn "$entry 應連到 ../.agents/skills"
  done

  check_json
  check_hooks
  check_private_files
  check_index
  check_budget
  today=$(date +%Y-%m-%d)
  if [ -f "$CURRENT" ]; then
    check_handoff "$CURRENT"
    grep -q "^- 更新：${today}" "$CURRENT" || warn "最近的交接不是今天（${today}）"
    drifted=$(changed_since_handoff | wc -l | tr -d ' ')
    [ "$drifted" -eq 0 ] || warn "交接之後有 ${drifted} 個檔案變動，收工前請更新交接（sh .agents/scripts/memory.sh drift）"
  fi
  [ -f "$LOGDIR/$today.md" ] || warn "今天沒有 log：.agents/log/$today.md"
  if [ -f "$SIBLINGS" ]; then
    while IFS='|' read -r name path || [ -n "$name" ]; do
      case "$name" in
        ''|\#*) continue ;;
      esac
      [ -n "$path" ] || continue
      [ -f "$path/.agents/handoff/CURRENT.md" ] || warn "找不到姊妹資料夾 ${name} 的交接：$path"
    done < "$SIBLINGS"
  fi

  locations=$(cd "$AGENTS" && find memory handoff log -type f -name '*.md' \
    -exec grep -HniE "$SECRET_PATTERN" {} + 2>/dev/null | cut -d : -f 1,2 || true)
  if [ -n "$locations" ]; then
    printf '%s\n' "$locations"
    fail '記憶有疑似密鑰，請在這些位置確認並移除'
  fi
  local_paths=$(cd "$AGENTS" && find memory handoff log -type f -name '*.md' \
    -exec grep -HnE '(/Users|/home)/[A-Za-z0-9._-]+/' {} + 2>/dev/null | cut -d : -f 1,2 || true)
  if [ -n "$local_paths" ]; then
    printf '%s\n' "$local_paths"
    warn '記憶含本機絕對路徑，換機器或公開 repo 時會失效或外洩，請改用相對路徑'
  fi

  printf '\n結果：%s FAIL，%s WARN\n' "$fails" "$warns"
  [ "$fails" -eq 0 ]
}

usage() {
  printf '用法：sh .agents/scripts/memory.sh [brief | drift | history [YYYY-MM-DD] | find 關鍵詞 | checkpoint 交接版本 [交接檔] | log Agent 標題 | request Agent | guard | check]\n' >&2
  exit 2
}

command=${1:-brief}
[ "$#" -eq 0 ] || shift
case "$command" in
  brief) [ "$#" -eq 0 ] || usage; brief ;;
  drift) [ "$#" -eq 0 ] || usage; drift ;;
  history) [ "$#" -le 1 ] || usage; history "$@" ;;
  find) [ "$#" -eq 1 ] && [ -n "$1" ] || usage; find_memory "$1" ;;
  checkpoint) [ "$#" -ge 1 ] && [ "$#" -le 2 ] || usage; checkpoint "$@" ;;
  log) [ "$#" -eq 2 ] || usage; append_log "$1" "$2" ;;
  request) [ "$#" -eq 1 ] && [ -n "$1" ] || usage; request_add "$1" ;;
  guard) [ "$#" -eq 0 ] || usage; guard ;;
  check) [ "$#" -eq 0 ] || usage; check ;;
  *) usage ;;
esac
