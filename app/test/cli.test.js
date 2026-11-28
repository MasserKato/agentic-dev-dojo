// cli.js の結合テスト（一時ディレクトリの tasks.json を使う）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../src/cli.js';

function setup() {
  const file = join(mkdtempSync(join(tmpdir(), 'tasklite-')), 'tasks.json');
  const lines = [];
  const exec = (...argv) => run(argv, { file, out: (s) => lines.push(s) });
  return { exec, lines };
}

test('add then list shows the task', () => {
  const { exec, lines } = setup();
  assert.equal(exec('add', 'buy', 'milk'), 0);
  exec('list');
  assert.match(lines.at(-1), /\[ \]\s+1 {2}buy milk/);
});

test('done marks task and hides it from default list', () => {
  const { exec, lines } = setup();
  exec('add', 'a');
  exec('done', '1');
  exec('list');
  assert.equal(lines.at(-1), '(no tasks)');
  exec('list', '--all');
  assert.match(lines.at(-1), /\[x\]/);
});

test('unknown command prints usage and returns 1', () => {
  const { exec, lines } = setup();
  assert.equal(exec('nope'), 1);
  assert.match(lines[0], /^usage:/);
});
