# repo-map（自動生成: `npm run map`）

> エージェントはリポジトリを探索する前にまずこれを読む。手で編集しない。

| ファイル | 行数 | 役割 | export |
| --- | ---: | --- | --- |
| app/src/cli.js | 56 | tasklite の CLI 層。引数を解釈して store / format を呼ぶだけに保つ。 | run(argv, ctx) |
| app/src/format.js | 20 | tasklite の表示層。store から受け取ったタスクを文字列に整形する。 | formatTask(task), formatList(tasks) |
| app/src/store.js | 70 | tasklite のデータ層。JSON ファイル 1 つにタスク配列を保存する。 | load(file), save(file, tasks), addTask(tasks, title, now), listTasks(tasks, opts), completeTask(tasks, id), removeTask(tasks, id) |
| app/test/cli.test.js | 38 | cli.js の結合テスト（一時ディレクトリの tasks.json を使う） |  |
| app/test/store.test.js | 36 | store.js の単体テスト（ファイル I/O なし） |  |
| scripts/context-budget.mjs | 87 | 各エージェントが毎回読み込むコンテキスト量を概算し、予算超過を警告する。 | estimateTokens(text), filesToRead(card) |
| scripts/repo-map.mjs | 55 | docs/repo-map.md を生成する。 |  |
| scripts/run-task.ps1 | 81 | タスクカードごとに「新しいコンテキスト」で Copilot CLI の作業エージェントを起動する。 |  |
| scripts/run-task.sh | 25 | run-task.ps1 の bash 版（macOS / Linux / WSL 用）。タスクカード 1 枚 = 新規コンテキスト 1 つ。 |  |

## 主要コマンド

- `npm test` … 全テスト（失敗のみ詳細表示）
- `npm run tasklite -- <command>` … サンプル CLI 実行
