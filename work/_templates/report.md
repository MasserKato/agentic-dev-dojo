---
task: BL-000/T01
status: done         # done | failed | blocked
---
- changed: app/src/store.js, app/test/store.test.js
- what: <何をしたか 1〜2 行>
- verify: `npm test` → 12 pass / 0 fail
- notes: <PM が知るべきこと。なければ省略>
- questions: <仕様の疑問。なければ省略>
