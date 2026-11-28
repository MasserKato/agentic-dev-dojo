---
id: BL-000
brief: work/example-BL-000/brief.md
---
# Plan

| Task | 担当 | 依存 | parallel | 状態 | リトライ |
| --- | --- | --- | --- | --- | --- |
| T01 | implementer | - | false | ✅ | 0 |
| T02 | implementer | T01 | false | ✅ | 1 |
| T03 | reviewer | T02 | false | ✅ | 0 |

- T01: store に removeTask を追加（+テスト）
- T02: CLI に remove サブコマンドと USAGE を追加
- T03: T01〜T02 の diff レビュー

## コスト記録（演習の比較用）
- 起動したエージェント数: 4（T02 リトライ 1 回含む）
- リトライ合計: 1（T02: USAGE の更新漏れでテスト失敗）
- `/usage` で見たプレミアムリクエスト数: （各自記入）
- 人間が介入した回数: 2（ゲート 1・ゲート 2 のみ）
