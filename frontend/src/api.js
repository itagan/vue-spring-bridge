async function request(options, path = '/api/tasks') {
  const response = await fetch(path, options)
  const json = response.status === 204 ? null : await response.json().catch(() => null)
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

export function mutateTask(method, id, body) {
  return request({
    method,
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  }, '/api/tasks/' + id)
}
