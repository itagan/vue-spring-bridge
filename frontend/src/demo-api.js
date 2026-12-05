// Browser-only task store for the static GitHub Pages edition.
const tasks = [{ id: 1, title: '阅读新增任务教程', done: true }]

export function listDemoTasks() {
  return { status: 200, ok: true, json: [...tasks] }
}

export function createDemoTask(title) {
  const cleanTitle = title.trim()
  if (!cleanTitle || title.length > 80) {
    const message = !cleanTitle ? '请输入任务标题' : '标题最多 80 个字符'
    return { status: 400, ok: false, json: { message } }
  }
  const task = { id: tasks.length + 1, title: cleanTitle, done: false }
  tasks.push(task)
  return { status: 201, ok: true, json: task }
}
