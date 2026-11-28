#!/usr/bin/env bash
# run-task.ps1 の bash 版（macOS / Linux / WSL 用）。タスクカード 1 枚 = 新規コンテキスト 1 つ。
# 例: scripts/run-task.sh work/BL-001/tasks/T01.md [agent] [model]
#     DRY_RUN=1 scripts/run-task.sh work/BL-001/tasks/T01.md
set -euo pipefail
cd "$(dirname "$0")/.."

card="${1:?usage: run-task.sh <task-card> [agent] [model]}"
field() { sed -n "s/^[[:space:]]*$1:[[:space:]]*\([^[:space:]#]*\).*/\1/p" "$card" | head -n1; }
agent="${2:-$(field agent)}"; agent="${agent:-implementer}"
model="${3:-$(field model)}"
report="${card/\/tasks\//\/reports\/}"
log="${card/\/tasks\//\/logs\/}"; log="${log%.md}.log"

prompt="タスクカード $card を実行し、結果を $report に書いて終了して。カードに書かれていないファイルは読まない・触らない。"
args=(--agent "$agent" -p "$prompt"
  --allow-tool 'write' --allow-tool 'shell(npm test)' --allow-tool 'shell(node:*)'
  --allow-tool 'shell(git diff:*)' --allow-tool 'shell(git status)'
  --deny-tool 'shell(git push:*)' --deny-tool 'shell(npm install:*)')
[[ -n "$model" && "$model" != "default" ]] && args+=(--model "$model")

if [[ -n "${DRY_RUN:-}" ]]; then printf 'copilot'; printf " '%s'" "${args[@]}"; echo " > $log"; exit 0; fi
mkdir -p "$(dirname "$log")"
copilot "${args[@]}" >"$log" 2>&1 && echo "$card: ok" || echo "$card: exit $?"
