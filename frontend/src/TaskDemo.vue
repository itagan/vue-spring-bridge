<script setup>
import { computed, ref } from 'vue'
import { cleanTitle } from './utils/titles.js'
import { createTask, listTasks, mutateTask } from './api'
import { createDemoTask, listDemoTasks, mutateDemoTask } from './demo-api'

const useDemo = import.meta.env.MODE === 'pages'

const props = defineProps({ method: { type: String, required: true }, invalid: Boolean, operation: String })
const id = ref(1)
const done = ref(true)
const path = computed(() => props.operation ? '/api/tasks/' + id.value : '/api/tasks')
const title = ref('读完双向代码课')
const tasks = ref([])
const exchange = ref(null)
const error = ref('')
const pending = ref(false)
const requestBody = computed(() => props.method === 'POST'
  ? { title: props.invalid ? '' : cleanTitle(title.value) }
  : props.operation === 'rename' ? { title: cleanTitle(title.value) }
  : props.operation === 'complete' ? { done: done.value }
  : null)

async function run() {
  if (pending.value) return
  exchange.value = null
  error.value = ''
  const body = requestBody.value
  if (props.method === 'POST' && !props.invalid && !body.title) {
    error.value = '请输入任务标题'
    return
  }
  const sentPath = path.value
  pending.value = true
  try {
    const create = useDemo ? createDemoTask : createTask
    const list = useDemo ? listDemoTasks : listTasks
    const mutate = useDemo ? mutateDemoTask : mutateTask
    const result = await (props.operation ? mutate(props.method, id.value, body) : body ? create(body.title) : list())
    exchange.value = { path: sentPath, request: body, status: result.status, response: result.json }
    if (!result.ok) {
      error.value = result.json?.message || '请求失败，请检查后端服务'
    } else if (!props.operation) {
      tasks.value = body ? [...tasks.value, result.json] : result.json
    }
  } catch {
    error.value = '请求未完成，请确认 Spring Boot 已在 8080 端口启动'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <p v-if="useDemo" class="demo-mode">浏览器模拟 · 刷新重置任务</p>
  <form @submit.prevent="run">
    <label v-if="(method === 'POST' && !invalid) || operation === 'rename'">
      任务标题
      <input v-model="title" maxlength="80" :disabled="pending">
    </label>
    <label v-if="operation">任务 ID <input v-model.number="id" type="number" min="1" required :disabled="pending"></label>
    <label v-if="operation === 'complete'"><input v-model="done" type="checkbox" :disabled="pending">已完成</label>
    <button class="primary" :disabled="pending">{{ pending ? '请求中…' : useDemo ? '运行模拟请求' : '发送真实请求' }}</button>
  </form>
  <p v-if="error" role="alert" class="error">{{ error }}</p>
  <div class="comparison" :aria-busy="pending">
    <div><h3>{{ exchange ? '已发送请求' : '请求预览' }}</h3><pre>{{ method }} {{ exchange?.path || path }}{{ requestBody ? '\n' + JSON.stringify(exchange ? exchange.request : requestBody, null, 2) : '' }}</pre></div>
    <div aria-live="polite"><h3>{{ useDemo ? '模拟响应' : '响应' }}</h3><pre>{{ exchange ? 'HTTP ' + exchange.status + '\n' + (exchange.status === 204 ? '无响应体' : JSON.stringify(exchange.response, null, 2)) : pending ? '等待响应…' : '发送后显示状态码和响应体' }}</pre></div>
  </div>
  <p v-if="method === 'GET' && exchange?.status === 200 && !tasks.length">任务列表为空。</p>
  <ul v-if="tasks.length" class="tasks">
    <li v-for="task in tasks" :key="task.id">{{ task.title }} · {{ task.done ? '已完成' : '待完成' }}</li>
  </ul>
</template>
