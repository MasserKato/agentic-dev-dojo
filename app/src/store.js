// tasklite のデータ層。JSON ファイル 1 つにタスク配列を保存する。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

/** @typedef {{ id: number, title: string, done: boolean, createdAt: string }} Task */

/**
 * @param {string} file
 * @returns {Task[]}
 */
export function load(file) {
  if (!existsSync(file)) return [];
  const text = readFileSync(file, 'utf8');
  return text.trim() === '' ? [] : JSON.parse(text);
}

/**
 * @param {string} file
 * @param {Task[]} tasks
 */
export function save(file, tasks) {
  writeFileSync(file, JSON.stringify(tasks, null, 2) + '\n', 'utf8');
}

/**
 * @param {Task[]} tasks
 * @param {string} title
 * @param {Date} [now]
 * @returns {Task}
 */
export function addTask(tasks, title, now = new Date()) {
  const trimmed = title.trim();
  if (trimmed === '') throw new Error('title is required');
  const id = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
  const task = { id, title: trimmed, done: false, createdAt: now.toISOString() };
  tasks.push(task);
  return task;
}

/**
 * @param {Task[]} tasks
 * @param {{ all?: boolean }} [opts]
 * @returns {Task[]}
 */
export function listTasks(tasks, opts = {}) {
  return opts.all ? [...tasks] : tasks.filter((t) => !t.done);
}

/**
 * @param {Task[]} tasks
 * @param {number} id
 * @returns {Task}
 */
export function completeTask(tasks, id) {
  const task = tasks.find((t) => t.id === id);
  // NOTE: 存在しない id のときの扱いは BL-004 を参照
  task.done = true;
  return task;
}

/**
 * @param {Task[]} tasks
 * @param {number} id
 * @returns {Task}
 */
export function removeTask(tasks, id) {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) throw new Error(`task ${id} not found`);
  return tasks.splice(index, 1)[0];
}
