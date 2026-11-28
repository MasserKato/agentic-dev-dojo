# agentic-dev-dojo

**人間が PM をやらなくて済む、3 レイヤー型 AI 駆動開発の練習場。**
GitHub Copilot CLI を前提に、`Partner → PM → Workers` の分業フローと、トークン（プレミアムリクエスト）を抑える工夫を、小さなサンプルアプリで繰り返し試せるようにしたリポジトリです。

```
 ┌────────────┐  会話   ┌──────────────────┐
 │   人間      │◀──────▶│ Partner エージェント │  要望を聞き取り brief.md に固める
 └────────────┘        └─────────┬────────┘
   承認ゲートだけ担当            │ brief.md（契約ファイル）
   (brief確定 / マージ前)        ▼
                       ┌──────────────────┐
                       │   PM エージェント    │  分解・割当・受入判定・リトライ制御
                       └─────────┬────────┘
                tasks/Txx.md     │     reports/Txx.md
             ┌───────────────────┼───────────────────┐
             ▼                   ▼                   ▼
      ┌────────────┐     ┌────────────┐      ┌────────────┐
      │ implementer│     │   tester   │      │  reviewer  │   作業エージェント群
      └────────────┘     └────────────┘      └────────────┘   （1タスク=1新規コンテキスト）
```

## なぜこの構成か

| 課題（よくある現状） | このリポジトリでの解き方 |
| --- | --- |
| PM 役を人間がやっていて、AI の速度に人間が追いつかない | PM をエージェント化し、人間は **2 つの承認ゲート** だけ担当 |
| 会話が長くなるほどコンテキストが膨らみ、品質もコストも悪化 | 層の間は **会話ではなくファイル（契約）で受け渡す**。各層は自分に必要な分だけ読む |
| 作業エージェントがリポジトリ全体を探索してトークンを浪費 | タスクカードに「読むファイル / 触ってよいファイル」を明記し、`repo-map` で探索を代替 |
| 失敗→再試行が無限ループ | PM にリトライ上限（2 回）とエスカレーション規則を持たせる |

詳細は [docs/architecture.md](docs/architecture.md) と [docs/token-economy.md](docs/token-economy.md)。

## ディレクトリ

```
AGENTS.md                    全エージェント共通の最小ルール（常時ロードされるので短く保つ）
.github/copilot-instructions.md  AGENTS.md への参照だけ（重複ロード防止）
.github/agents/*.agent.md    Copilot CLI カスタムエージェント定義（partner / pm / implementer / tester / reviewer）
work/                        層間のハンドオフ領域（brief / plan / tasks / reports）
  _templates/                契約ファイルのテンプレート
scripts/                     コンテキスト分離実行・リポジトリマップ・トークン予算チェック
app/                         練習用サンプルアプリ「tasklite」（依存ゼロの Node.js CLI）
backlog/                     練習用の要望チケット
docs/                        設計・トークン節約・演習・チートシート
```

## クイックスタート

前提: Node.js 20+、GitHub Copilot CLI（`npm install -g @github/copilot`）、Copilot のライセンス。

```bash
git clone https://github.com/MasserKato/agentic-dev-dojo.git
cd agentic-dev-dojo
npm test                      # サンプルアプリのテスト（依存インストール不要）
npm run map                   # docs/repo-map.md を再生成（エージェントの探索コスト削減用）
npm run budget                # 常時ロードされる指示ファイルのトークン見積り
```

### 3 レイヤーで 1 機能を作る

```bash
copilot --agent partner
> backlog/BL-001-priority.md をやりたい
```

1. **Partner** が質問しながら `work/BL-001/brief.md` を作り、あなたに承認を求めます（ゲート 1）。
2. 承認後、Partner の指示どおり PM を起動します（または Partner がサブエージェントとして PM を呼びます）。
   ```bash
   copilot --agent pm -p "work/BL-001/brief.md を計画・実行して"
   ```
3. **PM** は `plan.md` と `tasks/Txx.md` を作り、作業エージェントを **タスクごとに新規コンテキストで** 起動します。
   ```powershell
   ./scripts/run-task.ps1 -Task work/BL-001/tasks/T01.md -Agent implementer
   ```
4. PM が `reports/` を見て受入判定し、`work/BL-001/summary.md` を書いたらあなたがレビューしてマージ（ゲート 2）。

演習メニューは [docs/exercises.md](docs/exercises.md) へ。Lv1（単一エージェントのベースライン）→ Lv6（指示ファイルのダイエット）まで段階的に進めます。

## Copilot CLI 以外でも

`AGENTS.md` は Copilot / Claude Code / Codex など多くのエージェントが読む共通形式です。Claude Code を使う場合は `CLAUDE.md`（`@AGENTS.md` を参照するだけ）が読まれます。エージェント定義のフロントマター形式はツールごとに違うので、[docs/copilot-cli-cheatsheet.md](docs/copilot-cli-cheatsheet.md) の注意も参照してください。

## ライセンス

MIT
