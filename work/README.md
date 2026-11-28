# work/ — 層間ハンドオフ領域

エージェント同士は **会話履歴ではなくここのファイル** で情報を受け渡します。各層は自分に必要なファイルだけを読むので、コンテキストが膨らみません。

```
work/
  _templates/          形式の定義（変更する場合は全エージェント定義も見直す）
  BL-001/
    brief.md           partner が書く / pm が読む
    plan.md            pm が書いて更新し続ける
    tasks/T01.md       pm が書く / worker が読む（worker はこれ 1 枚だけ読む）
    reports/T01.md     worker が書く / pm が読む
    summary.md         pm が書く / partner と人間が読む
```

| ファイル | 書く | 読む | 上限 |
| --- | --- | --- | --- |
| brief.md | partner | pm | 40 行 |
| plan.md | pm | pm | — |
| tasks/Txx.md | pm | worker 1 体 | 30 行 |
| reports/Txx.md | worker | pm | 10 行 |
| summary.md | pm | partner / 人間 | 15 行 |

`work/example-BL-000/` に記入済みの例があります。演習で作った `work/BL-xxx/` をコミットするかはお好みで（振り返りに便利）。
