export const cases = [
  {
    title: '新增任务', method: 'POST',
    steps: [
      { title: '填写标题', detail: 'v-model 将输入框与 title 关联，提交表单时运行 run。', files: [['vue', 'TaskDemo.vue', '<form @submit.prevent']] },
      { title: '发送 JSON', detail: 'createTask 序列化标题并指定 POST 和 Content-Type。', files: [['vue', 'api.js', 'export function createTask']] },
      { title: '接收并校验', detail: 'Spring 把 JSON 绑定到 CreateTask，校验通过后再调用 Service。', files: [['spring', 'TaskController.java', 'record CreateTask'], ['spring', 'TaskController.java', '@PostMapping']] },
      { title: '保存并回显', detail: 'Repository 分配 ID 并保存，Vue 将 201 响应中的任务加入列表。', files: [['spring', 'TaskRepository.java', 'synchronized Task insert'], ['vue', 'TaskDemo.vue', 'tasks.value = body']] },
    ],
    exercise: ['试着在标题首尾各加一个空格。201 响应中的 title 包含这些空格吗？', '响应是清理过的标题。Vue 正常提交时使用 trim()，Spring 的 Service 也会用 strip() 清理直接调用 API 时传入的标题。'],
  },
  {
    title: '查询列表', method: 'GET',
    steps: [
      { title: '发起查询', detail: 'listTasks 调用 request，fetch 默认使用 GET。', files: [['vue', 'api.js', 'export function listTasks']] },
      { title: '读取任务', detail: 'Controller 委托 Service 读任务，Repository 返回不可修改的列表快照。', files: [['spring', 'TaskController.java', '@GetMapping'], ['spring', 'TaskRepository.java', 'synchronized List<Task> findAll']] },
      { title: '渲染列表', detail: 'Vue 从任务数组读取 title 和 done，并将 id 用作渲染键。', files: [['vue', 'TaskDemo.vue', 'v-for="task in tasks"'], ['spring', 'Task.java', 'public record Task']] },
    ],
    exercise: ['先新增一条任务，再返回查询列表。通过什么字段可以定位刚才新增的任务？', '用 201 响应返回的 id 在 200 响应的数组里查找。标题可以重复，id 也被 Vue 用作列表渲染的 key。'],
  },
  {
    title: '校验失败', method: 'POST', invalid: true,
    steps: [
      { title: '提交空标题', detail: '这个案例构造空字符串并跳过普通表单的空标题检查。', files: [['vue', 'TaskDemo.vue', 'const requestBody']] },
      { title: '返回校验错误', detail: '@NotBlank 拒绝空标题，异常处理器给出 HTTP 400 与 message。', files: [['spring', 'TaskController.java', '@NotBlank'], ['spring', 'TaskController.java', '@ExceptionHandler']] },
      { title: '显示错误', detail: 'fetch 收到 HTTP 400 时仍会返回响应，页面检查 ok 字段并显示 message。', files: [['vue', 'api.js', 'const response = await fetch'], ['vue', 'TaskDemo.vue', 'if (!result.ok)']] },
    ],
    exercise: ['发送空标题，再查询列表。为什么列表里没有新增记录？', '请求参数校验发生在 Controller 方法执行前。校验失败时直接返回 400，因此 Service 与 Repository 没有执行写入。'],
  },
  {
    title: '修改标题', method: 'PATCH', operation: 'rename',
    steps: [
      { title: '发送部分更新', detail: 'PATCH 只发送需要修改的 title。', files: [['vue', 'api.js', 'export function mutateTask'], ['spring', 'TaskController.java', '@PatchMapping']] },
      { title: '校验并保存', detail: '空标题返回 400，找不到任务返回 404，成功返回更新后的记录。', files: [['spring', 'TaskController.java', 'title.isTextual()'], ['spring', 'TaskRepository.java', 'synchronized Task update']] },
    ],
    exercise: ['试着清空标题后发送。', '服务端返回 400，原任务标题保留。'],
  },
  {
    title: '标记完成', method: 'PATCH', operation: 'complete',
    steps: [
      { title: '绑定复选框', detail: '复选框把布尔值存进 done，再作为 JSON 发送。', files: [['vue', 'TaskDemo.vue', 'v-model="done"'], ['spring', 'TaskController.java', '!done.isBoolean()']] },
      { title: '读取更新结果', detail: '只替换完成状态，标题沿用原值。', files: [['spring', 'TaskRepository.java', 'var updated = new Task']] },
    ],
    exercise: ['取消勾选后提交，响应会怎样？', 'done 变为 false，id 与 title 保持原值。'],
  },
  {
    title: '删除任务', method: 'DELETE', operation: 'delete',
    steps: [
      { title: '按 ID 删除', detail: 'DELETE 将任务 ID 放在路径里。', files: [['vue', 'api.js', 'export function mutateTask'], ['spring', 'TaskController.java', '@DeleteMapping']] },
      { title: '处理无响应体', detail: '成功返回 204，浏览器跳过 JSON 解析。', files: [['vue', 'api.js', 'response.status === 204'], ['spring', 'TaskRepository.java', 'synchronized boolean delete']] },
    ],
    exercise: ['用同一个 ID 连续删除两次。', '首次返回 204，第二次返回 404。'],
  },
]

export function sourceExcerpt(source, marker) {
  const lines = source.split('\n')
  const match = lines.findIndex(line => line.includes(marker))
  if (match < 0) return null
  const start = Math.max(0, match - 2)
  return lines.slice(start, match + 6).map((text, index) => ({
    text,
    number: start + index + 1,
    active: start + index === match,
  }))
}
