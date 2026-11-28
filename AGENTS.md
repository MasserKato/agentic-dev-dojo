# AGENTS.md（全エージェント共通・常時ロード）

> このファイルは毎リクエストで読まれる。**60 行以内** を保つこと（`npm run budget` で検査）。詳細は docs/ に置き、必要なときだけ読む。

## 役割
- partner: 人間と対話し `work/<ID>/brief.md` を作る。コードは書かない。
- pm: brief を `plan.md` と `tasks/Txx.md` に分解し、作業エージェントに割り当て、`reports/` で受入判定する。コードは書かない。
- implementer / tester / reviewer: 1 つのタスクカードだけを処理し `reports/Txx.md` を書く。

自分の役割は `.github/agents/<role>.agent.md` を参照。

## 受け渡しはファイルで（会話履歴に頼らない）
- `work/<ID>/brief.md`   … 何を・なぜ・完了条件（partner → pm）
- `work/<ID>/plan.md`    … タスク一覧と依存関係・状態（pm が管理）
- `work/<ID>/tasks/Txx.md`   … 1 タスク 1 枚（pm → worker）
- `work/<ID>/reports/Txx.md` … 結果 10 行以内（worker → pm）
- テンプレートは `work/_templates/`。**形式を崩さない**。

## トークン節約ルール（必須）
1. リポジトリ全体を探索しない。まず `docs/repo-map.md` を読み、タスクカードの「読むファイル」だけ開く。
2. 「触ってよいファイル」以外を編集しない。必要なら report に書いて pm に戻す。
3. コマンド出力は要約して扱う。テストは `npm test` の失敗部分だけ読む。
4. report にコードや diff 全文を貼らない。ファイル名と要点のみ。
5. 同じ失敗で 2 回リトライしたら止めて `status: blocked` で報告する。
6. 推測で仕様を足さない。曖昧なら `questions:` に書いて戻す。

## コード規約（app/）
- Node.js 20+、ESM、外部依存なし。テストは `node:test`。
- 振る舞いを変えたら `app/test/` にテストを追加する。
- コミットメッセージ: `<BL-ID> <Txx>: 要約`（例: `BL-001 T02: add --priority option`）

## 人間の承認が必要なこと
- brief の確定（ゲート 1）、main へのマージ（ゲート 2）
- 依存パッケージの追加、ファイル削除、`work/` 外のドキュメント方針変更
