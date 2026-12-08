import json
import subprocess
import sys
from pathlib import Path

MEMORY_SCRIPT = Path(__file__).resolve().with_name("memory.sh")
AGENT_NAMES = {"claude": "Claude Code", "codex": "Codex", "antigravity": "Antigravity"}
JSON_REPLY_TOOLS = {"antigravity"}
NORMAL_STOPS = {"NO_TOOL_CALL", "TERMINAL_STEP_TYPE"}
ABNORMAL_STOPS = {"ERROR", "MAX_TOKEN_BUDGET_EXCEEDED", "MAX_INVOCATIONS", "MAX_FORCED_INVOCATIONS"}
NUDGE_EXIT = 3
REQUEST_MAX_CHARS = 160
ERROR_MAX_CHARS = 200
MEMORY_TIMEOUT_SECONDS = 8
FALLBACK_BRIEF = "請依 AGENTS.md 讀取 .agents/handoff/CURRENT.md、記憶索引與經驗。"


def run_memory(*args, stdin_text=None):
    return subprocess.run(
        ["sh", str(MEMORY_SCRIPT), *args],
        input=stdin_text,
        text=True,
        encoding="utf-8",
        capture_output=True,
        timeout=MEMORY_TIMEOUT_SECONDS,
    )


def read_payload():
    try:
        payload = json.load(sys.stdin)
    except (ValueError, OSError):
        return {}
    return payload if isinstance(payload, dict) else {}


def shorten(text, limit):
    collapsed = " ".join(str(text).split())
    return collapsed if len(collapsed) <= limit else collapsed[:limit] + "…"


def reply(tool, body=None):
    if body is not None:
        print(json.dumps(body, ensure_ascii=False))
    elif tool in JSON_REPLY_TOOLS:
        print("{}")


def record_request(tool, text):
    if text:
        run_memory("request", AGENT_NAMES[tool], stdin_text=text)


def on_session_start(tool, payload):
    result = run_memory("brief")
    brief = result.stdout if result.returncode == 0 and result.stdout else FALLBACK_BRIEF
    if tool in JSON_REPLY_TOOLS:
        reply(tool, {"injectSteps": [{"systemMessage": {"systemMessage": brief}}]})
    else:
        print(brief)


def on_prompt(tool, payload):
    prompt = payload.get("prompt") or payload.get("lastUserInput") or ""
    record_request(tool, shorten(prompt, REQUEST_MAX_CHARS))
    reply(tool)


def on_stop(tool, payload):
    allow = {"decision": "stop"} if tool in JSON_REPLY_TOOLS else None
    termination = payload.get("terminationReason", "NO_TOOL_CALL")
    if termination in ABNORMAL_STOPS:
        detail = shorten(payload.get("error") or "", ERROR_MAX_CHARS)
        record_request(tool, f"⚠ 工作階段異常中止（{termination}）{detail}")
        return reply(tool, allow)
    if termination not in NORMAL_STOPS:
        return reply(tool, allow)
    if payload.get("stop_hook_active") or payload.get("continuationActive"):
        return reply(tool, allow)
    result = run_memory("guard")
    nudge = result.stdout.strip()
    if result.returncode == NUDGE_EXIT and nudge:
        decision = "continue" if tool == "antigravity" else "block"
        return reply(tool, {"decision": decision, "reason": nudge})
    reply(tool, allow)


HANDLERS = {"session-start": on_session_start, "prompt": on_prompt, "stop": on_stop}


def main():
    tool = sys.argv[1] if len(sys.argv) > 1 else ""
    event = sys.argv[2] if len(sys.argv) > 2 else ""
    if tool not in AGENT_NAMES or event not in HANDLERS:
        return
    try:
        HANDLERS[event](tool, read_payload())
    except (OSError, subprocess.SubprocessError, ValueError):
        if event == "session-start" and tool in JSON_REPLY_TOOLS:
            reply(tool, {"injectSteps": [{"systemMessage": {"systemMessage": FALLBACK_BRIEF}}]})
        else:
            reply(tool)


main()
