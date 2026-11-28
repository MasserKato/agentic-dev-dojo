# Copilot CLI チートシート（このリポジトリで使うもの）

> Copilot CLI は更新が速く、オプション名やエージェント定義のフロントマターはバージョンで変わることがあります。動かないときはまず `copilot --help` と公式ドキュメントで現行仕様を確認してください。

## インストールと起動
```bash
npm install -g @github/copilot
copilot                       # 対話モード
copilot --agent partner       # カスタムエージェントを指定して起動
copilot -p "プロンプト"         # 非対話（プログラマティック）モード。スクリプトから使う
```

## カスタムエージェント
- 置き場所: `.github/agents/<name>.agent.md`（リポジトリ単位）
- フロントマター: `name` / `description` / `tools` など
- 対話中の切り替え: `/agent`
- `tools` でエージェントごとに使えるツールを絞る（例: Reviewer は編集不可）。ツール名のエイリアス（`read`, `edit`, `search`, `execute`, `agent` など）は現行ドキュメントで確認すること。
- モデルはフロントマターで指定できない場合があるため、このリポジトリでは `run-task.ps1 -Model` / `copilot --model` で渡す方式にしている。

## 権限（スクリプト方式で重要）
```bash
--allow-tool 'write'               # ファイル書き込みを許可
--allow-tool 'shell(npm test)'     # 特定コマンドだけ許可
--allow-tool 'shell(git diff:*)'   # サブコマンド以下を許可
--deny-tool  'shell(git push:*)'   # 明示的に禁止（allow より優先）
```
`--allow-all-tools` は手軽ですが、Worker には最小権限を推奨。

## セッション中のコマンド
| コマンド | 用途 |
| --- | --- |
| `/usage` | セッションの使用量（プレミアムリクエスト等）を見る。演習の計測に使う |
| `/model` | モデル切り替え |
| `/clear` | コンテキストを捨てる。タスクが変わったら躊躇せず使う |
| `/agent` | カスタムエージェントの選択 |
| `/delegate` | Copilot coding agent（クラウド）に作業を渡して PR を作らせる |

## 他ツールでの読み替え
| 概念 | Copilot CLI | Claude Code |
| --- | --- | --- |
| 共通ルール | `AGENTS.md` / `.github/copilot-instructions.md` | `CLAUDE.md`（本リポジトリでは `@AGENTS.md` を参照） |
| カスタムエージェント | `.github/agents/*.agent.md` | `.claude/agents/*.md`（サブエージェント） |
| 非対話実行 | `copilot -p` | `claude -p` |
| 使用量 | `/usage` | `/cost`, `/context` |
