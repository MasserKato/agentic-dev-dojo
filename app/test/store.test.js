// store.js の単体テスト（ファイル I/O なし）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addTask, listTasks, completeTask, removeTask } from '../src/store.js';

const NOW = new Date('2026-01-01T00:00:00Z');

test('addTask assigns incremental ids and trims title', () => {
  const tasks = [];
  addTask(tasks, '  first ', NOW);
  const second = addTask(tasks, 'second', NOW);
  assert.equal(tasks[0].title, 'first');
  assert.equal(second.id, 2);
});

test('addTask rejects empty title', () => {
  assert.throws(() => addTask([], '   '), /title is required/);
});

test('listTasks hides done tasks unless all', () => {
  const tasks = [];
  addTask(tasks, 'a', NOW);
  addTask(tasks, 'b', NOW);
  completeTask(tasks, 1);
  assert.deepEqual(listTasks(tasks).map((t) => t.id), [2]);
  assert.deepEqual(listTasks(tasks, { all: true }).map((t) => t.id), [1, 2]);
});

test('removeTask removes by id and throws on unknown id', () => {
  const tasks = [];
  addTask(tasks, 'a', NOW);
  removeTask(tasks, 1);
  assert.equal(tasks.length, 0);
  assert.throws(() => removeTask(tasks, 99), /task 99 not found/);
});
