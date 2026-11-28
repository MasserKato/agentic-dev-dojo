---
id: BL-000
status: ready-for-merge
---
# Summary

- 完了条件: すべて満たした
- 変更ファイル: app/src/store.js, app/src/cli.js, app/test/store.test.js
- 追加テスト: removeTask の成功 / not found
- 人間に見てほしい点（最大 3 つ）:
  1. 存在しない ID のとき CLI はスタックトレースを出す（done と同じ挙動。BL-004 で別途対応を提案）
- コスト: エージェント起動 4 回 / リトライ 1 回 / 人間介入 2 回
