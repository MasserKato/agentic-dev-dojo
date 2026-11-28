#!/usr/bin/env node
// tasklite の CLI 層。引数を解釈して store / format を呼ぶだけに保つ。
import { fileURLToPath } from 'node:url';
import { load, save, addTask, listTasks, completeTask, removeTask } from './store.js';
import { formatList, formatTask } from './format.js';

const USAGE = `usage: tasklite <command> [args]
  add <title>      タスクを追加
  list [--all]     未完了（--all で全件）を表示
  done <id>        完了にする
  remove <id>      削除する`;

/**
 * @param {string[]} argv  コマンド以降の引数
 * @param {{ file: string, out?: (s: string) => void }} ctx
 * @returns {number} exit code
 */
export function run(argv, ctx) {
  const out = ctx.out ?? ((s) => console.log(s));
  const [command, ...rest] = argv;
  const tasks = load(ctx.file);

  switch (command) {
    case 'add': {
      const task = addTask(tasks, rest.join(' '));
      save(ctx.file, tasks);
      out(`added ${formatTask(task)}`);
      return 0;
    }
    case 'list': {
      out(formatList(listTasks(tasks, { all: rest.includes('--all') })));
      return 0;
    }
    case 'done': {
      const task = completeTask(tasks, Number(rest[0]));
      save(ctx.file, tasks);
      out(`done  ${formatTask(task)}`);
      return 0;
    }
    case 'remove': {
      const task = removeTask(tasks, Number(rest[0]));
      save(ctx.file, tasks);
      out(`removed ${formatTask(task)}`);
      return 0;
    }
    default:
      out(USAGE);
      return command ? 1 : 0;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.env.TASKLITE_FILE ?? 'tasks.json';
  process.exitCode = run(process.argv.slice(2), { file });
}
