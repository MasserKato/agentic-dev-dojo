#!/usr/bin/env node
// 各エージェントが毎回読み込むコンテキスト量を概算し、予算超過を警告する。
// 使い方: node scripts/context-budget.mjs [work/<ID>/tasks/Txx.md ...]
// 引数なし: 常時ロード（AGENTS.md + エージェント定義）と work/ 配下の全タスクカードを検査する。
//
// 見積りは目安: ASCII は 4 文字 ≒ 1 トークン、それ以外（日本語など）は 1 文字 ≒ 1 トークン。
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BUDGET = {
  alwaysLoaded: 1500, // AGENTS.md + copilot-instructions.md
  agentDef: 800, // .github/agents/*.agent.md 1 つ
  taskBundle: 6000, // タスクカード + 「読むファイル」すべて
  agentsMdLines: 60,
};

const rel = (p) => relative(ROOT, p).replaceAll('\\', '/');
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');

export function estimateTokens(text) {
  let ascii = 0;
  let other = 0;
  for (const ch of text) ch.charCodeAt(0) < 128 ? ascii++ : other++;
  return Math.ceil(ascii / 4) + other;
}

/** タスクカードの「## 読むファイル」節からパスを取り出す */
export function filesToRead(card) {
  const section = card.split(/^## /m).find((s) => s.startsWith('読むファイル'));
  if (!section) return [];
  return [...section.matchAll(/^\s*-\s+`?([^`\s]+)`?/gm)].map((m) => m[1]);
}

function findCards(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === '_templates' ? [] : findCards(p);
    return /[\\/]tasks[\\/]T\d+\.md$/.test(p) ? [p] : [];
  });
}

function main(args) {
  const rows = [];
  let over = 0;
  const check = (label, tokens, budget) => {
    const ok = tokens <= budget;
    if (!ok) over++;
    rows.push(`${ok ? 'OK  ' : 'OVER'}  ${String(tokens).padStart(6)} / ${String(budget).padEnd(6)} ${label}`);
  };

  if (args.length === 0) {
    const agentsMd = read(join(ROOT, 'AGENTS.md'));
    const always = agentsMd + read(join(ROOT, '.github', 'copilot-instructions.md'));
    check('常時ロード (AGENTS.md + copilot-instructions.md)', estimateTokens(always), BUDGET.alwaysLoaded);
    const lines = agentsMd.split(/\r?\n/).length;
    if (lines > BUDGET.agentsMdLines) {
      over++;
      rows.push(`OVER  AGENTS.md が ${lines} 行（上限 ${BUDGET.agentsMdLines} 行）`);
    }
    const agentsDir = join(ROOT, '.github', 'agents');
    for (const f of existsSync(agentsDir) ? readdirSync(agentsDir) : []) {
      check(`エージェント定義 ${f}`, estimateTokens(read(join(agentsDir, f))), BUDGET.agentDef);
    }
  }

  const cards = args.length ? args.map((a) => join(ROOT, a)) : findCards(join(ROOT, 'work'));
  for (const card of cards) {
    const text = read(card);
    const files = filesToRead(text);
    const missing = files.filter((f) => !existsSync(join(ROOT, f)));
    const total = estimateTokens(text) + files.reduce((n, f) => n + estimateTokens(read(join(ROOT, f))), 0);
    check(`タスク ${rel(card)}（読むファイル ${files.length} 件）`, total, BUDGET.taskBundle);
    for (const m of missing) rows.push(`WARN  ${rel(card)}: 読むファイル ${m} が存在しない`);
  }

  console.log(rows.join('\n'));
  console.log(over ? `\n${over} 件が予算超過。docs/token-economy.md の対策を参照。` : '\nすべて予算内。');
  return over ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
