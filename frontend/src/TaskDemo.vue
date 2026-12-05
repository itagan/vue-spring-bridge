<script setup>
import { computed, ref } from 'vue'
import { createTask, listTasks } from './api'
import { createDemoTask, listDemoTasks } from './demo-api'

const useDemo = import.meta.env.MODE === 'pages'

const props = defineProps({ method: { type: String, required: true }, invalid: Boolean })
const title = ref('读完双向代码课')
const tasks = ref([])
const exchange = ref(null)
const error = ref('')
const pending = ref(false)
const requestBody = computed(() => props.method === 'POST'
  ? { title: props.invalid ? '' : title.value.trim() }
  : null)

async function run() {
  exchange.value = null
  error.value = ''
  const body = requestBody.value
  if (body && !props.invalid && !body.title) {
    error.value = '请输入任务标题'
    return
  }
  pending.value = true
  try {
    const create = useDemo ? createDemoTask : createTask
    const list = useDemo ? listDemoTasks : listTasks
    const result = await (body ? create(body.title) : list())
    exchange.value = { request: body, status: result.status, response: result.json }
    if (!result.ok) {
      error.value = result.json?.message || '请求失败，请检查后端服务'
    } else {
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
  <p v-if="useDemo" class="note">在线演示在浏览器中模拟 Spring Boot 响应，刷新页面会重置任务。</p>
  <form @submit.prevent="run">
    <label v-if="method === 'POST' && !invalid">
      任务标题
      <input v-model="title" maxlength="80" :disabled="pending">
    </label>
    <button class="primary" :disabled="pending">{{ pending ? '请求中…' : useDemo ? '运行模拟请求' : '发送真实请求' }}</button>
  </form>
  <p v-if="error" role="alert" class="error">{{ error }}</p>
  <div class="comparison">
    <div><h3>请求</h3><pre>{{ method }} /api/tasks{{ requestBody ? '\n' + JSON.stringify(exchange ? exchange.request : requestBody, null, 2) : '' }}</pre></div>
    <div aria-live="polite"><h3>{{ useDemo ? '模拟响应' : '响应' }}</h3><pre>{{ exchange ? 'HTTP ' + exchange.status + '\n' + JSON.stringify(exchange.response, null, 2) : '发送后显示状态码和响应体' }}</pre></div>
  </div>
  <ul v-if="tasks.length" class="tasks">
    <li v-for="task in tasks" :key="task.id">{{ task.title }} · {{ task.done ? '已完成' : '待完成' }}</li>
  </ul>
</template>
