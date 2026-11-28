#!/usr/bin/env node
// docs/repo-map.md を生成する。
// エージェントが「どこに何があるか」を知るためにリポジトリ全体を探索する代わりに、
// この 1 ファイル（数百トークン）を読めば済むようにするのが目的。
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TARGETS = ['app', 'scripts'];
const EXTS = new Set(['.js', '.mjs', '.ts', '.ps1', '.sh']);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function describe(file) {
  const text = readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  const purpose =
    lines.map((l) => l.match(/^\s*(?:\/\/|#)\s?(.+)/)?.[1]).find((c) => c && !c.startsWith('!')) ?? '';
  const exports = [...text.matchAll(/export\s+(?:async\s+)?(?:function\s+(\w+)\s*\(([\s\S]*?)\)\s*\{|const\s+(\w+))/g)].map(
    // 既定値は省いて引数名だけにする（短く保つため）
    (m) => (m[1] ? `${m[1]}(${m[2].replace(/\s*=[^,]+/g, '').replace(/\s+/g, ' ').trim()})` : m[3]),
  );
  return { lines: lines.length, purpose, exports };
}

const out = [
  '# repo-map（自動生成: `npm run map`）',
  '',
  '> エージェントはリポジトリを探索する前にまずこれを読む。手で編集しない。',
  '',
  '| ファイル | 行数 | 役割 | export |',
  '| --- | ---: | --- | --- |',
];

for (const target of TARGETS) {
  for (const file of walk(join(ROOT, target)).sort()) {
    if (!EXTS.has(extname(file))) continue;
    const { lines, purpose, exports } = describe(file);
    const rel = relative(ROOT, file).replaceAll('\\', '/');
    out.push(`| ${rel} | ${lines} | ${purpose.replaceAll('|', '\\|')} | ${exports.join(', ').replaceAll('|', '\\|')} |`);
  }
}

out.push('', '## 主要コマンド', '', '- `npm test` … 全テスト（失敗のみ詳細表示）', '- `npm run tasklite -- <command>` … サンプル CLI 実行', '');

const dest = join(ROOT, 'docs', 'repo-map.md');
writeFileSync(dest, out.join('\n'), 'utf8');
console.log(`wrote ${relative(ROOT, dest)} (${out.length} lines)`);
