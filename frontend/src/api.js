async function request(options) {
  const response = await fetch('/api/tasks', options)
  const json = await response.json().catch(() => null)
  return { status: response.status, ok: response.ok, json }
}

export function listTasks() {
  return request()
}

export function createTask(title) {
  return request({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
}
