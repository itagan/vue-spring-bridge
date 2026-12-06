import { cleanTitle } from './utils/titles.js'

// Browser-only task store for the static GitHub Pages edition.
const tasks = [{ id: 1, title: '阅读新增任务教程', done: true }]

let nextId = 2

export function listDemoTasks() {
  return { status: 200, ok: true, json: [...tasks] }
}

export function createDemoTask(title) {
  const trimmedTitle = cleanTitle(title)
  if (!trimmedTitle || title.length > 80) {
    const message = !trimmedTitle ? '请输入任务标题' : '标题最多 80 个字符'
    return { status: 400, ok: false, json: { message } }
  }
  const task = { id: nextId++, title: trimmedTitle, done: false }
  tasks.push(task)
  return { status: 201, ok: true, json: task }
}

export function mutateDemoTask(method, id, patch) {
  if (method === 'PATCH') {
    if (!patch || !Object.keys(patch).length || Object.keys(patch).some(key => key !== 'title' && key !== 'done')) {
      return { status: 400, ok: false, json: { message: '请提供 title 或 done' } }
    }
    if ('title' in patch && (typeof patch.title !== 'string' || !cleanTitle(patch.title) || patch.title.length > 80)) {
      return { status: 400, ok: false, json: { message: '标题必须为 1 到 80 个字符' } }
    }
    if ('done' in patch && typeof patch.done !== 'boolean') {
      return { status: 400, ok: false, json: { message: 'done 必须为布尔值' } }
    }
  }
  const index = tasks.findIndex(task => task.id === id)
  if (index < 0) return { status: 404, ok: false, json: { message: '任务不存在' } }
  if (method === 'DELETE') {
    tasks.splice(index, 1)
    return { status: 204, ok: true, json: null }
  }
  const task = { ...tasks[index], ...patch }
  task.title = cleanTitle(task.title)
  tasks[index] = task
  return { status: 200, ok: true, json: task }
}
