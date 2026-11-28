# BL-004 [バグ] 存在しない ID を done すると落ちる

## 再現
```bash
npm run tasklite -- done 999
```
`TypeError: Cannot set properties of undefined` でスタックトレースが出る。

## 期待
`remove` と同じく「task 999 not found」と表示して終了コード 1 で終わる。

<!-- 演習用: バグ修正は「再現テストを先に書く → 直す」を PM に計画させる。CLI 側で例外をどう終了コードに変換するかも論点 -->
