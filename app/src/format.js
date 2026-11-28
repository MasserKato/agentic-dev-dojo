// tasklite の表示層。store から受け取ったタスクを文字列に整形する。

/**
 * @param {import('./store.js').Task} task
 * @returns {string}
 */
export function formatTask(task) {
  const mark = task.done ? 'x' : ' ';
  return `[${mark}] ${String(task.id).padStart(3)}  ${task.title}`;
}

/**
 * @param {import('./store.js').Task[]} tasks
 * @returns {string}
 */
export function formatList(tasks) {
  if (tasks.length === 0) return '(no tasks)';
  return tasks.map(formatTask).join('\n');
}
