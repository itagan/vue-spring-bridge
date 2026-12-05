<script setup>
import { computed, ref } from 'vue'
import { lessons } from './lessons'
import TaskDemo from './TaskDemo.vue'
import demoSource from './TaskDemo.vue?raw'
import apiSource from './api.js?raw'
import controller from '../../backend/src/main/java/learn/bridge/TaskController.java?raw'
import service from '../../backend/src/main/java/learn/bridge/TaskService.java?raw'
import repository from '../../backend/src/main/java/learn/bridge/TaskRepository.java?raw'
import model from '../../backend/src/main/java/learn/bridge/Task.java?raw'

const route = ref('backend')
const section = ref('语法速查')
const selected = ref(3)
const frontendFile = ref(0)
const backendFile = ref(0)
const activeCase = ref(0)
const sections = ['语法速查', '工程导览', '业务链路']
const lesson = computed(() => lessons[selected.value])
const frontend = [
  ['TaskDemo.vue', '表单输入、请求状态与列表渲染', demoSource],
  ['api.js', '封装 HTTP 请求并读取 JSON', apiSource],
]
const backend = [
  ['TaskController.java', '定义 HTTP 路由、请求校验与响应状态', controller],
  ['TaskService.java', '清理标题并协调存储', service],
  ['TaskRepository.java', '在内存中保存任务并分配 ID', repository],
  ['Task.java', '定义返回给浏览器的任务字段', model],
]
const cases = [
  { title: '新增任务', method: 'POST', steps: [
    ['填写标题', 'TaskDemo.vue', 'v-model 将输入框和 title 关联，表单提交时调用 run。'],
    ['发送 JSON', 'api.js', 'createTask 把标题序列化为 JSON，发送 POST 请求。'],
    ['接收并校验', 'TaskController.java', '@RequestBody 解析 JSON，@Valid 校验标题。'],
    ['保存并回显', 'TaskService.java · TaskDemo.vue', 'Service 调用 Repository 保存任务，Vue 读取 HTTP 201 的响应并显示新任务。'],
  ] },
  { title: '查询列表', method: 'GET', steps: [
    ['发起查询', 'TaskDemo.vue · api.js', '点击按钮后调用 listTasks，fetch 默认使用 GET。'],
    ['读取任务', 'TaskController.java · TaskRepository.java', '@GetMapping 接收请求，Repository 返回任务快照。'],
    ['渲染列表', 'TaskDemo.vue', 'Vue 读取 HTTP 200 的 JSON 数组，使用 v-for 渲染。'],
  ] },
  { title: '校验失败', method: 'POST', invalid: true, steps: [
    ['提交空标题', 'TaskDemo.vue · api.js', '本案例直接发送空字符串，观察服务器如何处理。'],
    ['返回校验错误', 'TaskController.java', '@NotBlank 拒绝空标题，异常处理器返回 HTTP 400 和 message。'],
    ['显示错误', 'TaskDemo.vue', 'fetch 将 HTTP 400 作为响应返回，页面检查 response.ok 并显示错误。'],
  ] },
]
const scenario = computed(() => cases[activeCase.value])
const step = ref(0)
</script>

<template>
  <header class="shell">
    <span class="brand">双向代码课</span>
    <nav aria-label="学习内容">
      <button v-for="item in sections" :key="item" :aria-pressed="section === item" @click="section = item">{{ item }}</button>
    </nav>
  </header>
  <main>
    <h1>Vue <span>×</span> Spring Boot</h1>
    <p class="intro">从熟悉的代码出发，学会读懂另一端。</p>
    <div class="choices" aria-label="学习方向">
      <button :aria-pressed="route === 'backend'" @click="route = 'backend'">我是前端，想学后端</button>
      <button :aria-pressed="route === 'frontend'" @click="route = 'frontend'">我是后端，想学 Vue</button>
    </div>
    <section v-if="section === '语法速查'" class="workspace">
      <aside aria-label="语法主题">
        <button v-for="(item, index) in lessons" :key="item[0]" :aria-pressed="selected === index" @click="selected = index">{{ item[0] }}</button>
      </aside>
      <article>
        <h2>{{ lesson[0] }}</h2>
        <p>{{ lesson[1] }}</p>
        <div class="comparison">
          <div v-for="lang in route === 'backend' ? ['JavaScript', 'Java'] : ['Java', 'JavaScript']" :key="lang">
            <h3>{{ lang }}</h3><pre><code>{{ lesson[lang === 'JavaScript' ? 2 : 3] }}</code></pre>
          </div>
        </div>
        <p><strong>结果</strong> <code>{{ lesson[4] }}</code></p>
        <p class="note">{{ lesson[5] }}</p>
      </article>
    </section>
    <section v-else-if="section === '工程导览'" class="pane">
      <h2>工程导览</h2>
      <p>Vue 负责 UI 与请求，Spring Boot 负责 HTTP、业务规则和存储。</p>
      <div class="comparison">
        <div v-for="side in route === 'backend' ? ['vue', 'spring'] : ['spring', 'vue']" :key="side">
          <h3>{{ side === 'vue' ? 'frontend/src' : 'backend/src/main/java/learn/bridge' }}</h3>
          <div class="choices">
            <button v-for="(file, index) in side === 'vue' ? frontend : backend" :key="file[0]"
              :aria-pressed="index === (side === 'vue' ? frontendFile : backendFile)"
              @click="side === 'vue' ? frontendFile = index : backendFile = index">{{ file[0] }}</button>
          </div>
          <p>{{ (side === 'vue' ? frontend[frontendFile] : backend[backendFile])[1] }}</p>
          <pre tabindex="0"><code>{{ (side === 'vue' ? frontend[frontendFile] : backend[backendFile])[2] }}</code></pre>
        </div>
      </div>
    </section>
    <section v-else class="pane">
      <h2>业务链路</h2>
      <div class="choices">
        <button v-for="(item, index) in cases" :key="item.title" :aria-pressed="index === activeCase"
          @click="activeCase = index; step = 0">{{ item.title }}</button>
      </div>
      <ol class="steps">
        <li v-for="(item, index) in scenario.steps" :key="item[0]">
          <button :aria-pressed="step === index" @click="step = index">{{ item[0] }}</button>
        </li>
      </ol>
      <p class="note"><code>{{ scenario.steps[step][1] }}</code> · {{ scenario.steps[step][2] }}</p>
      <TaskDemo :key="activeCase" :method="scenario.method" :invalid="scenario.invalid" />
      <p>动手练习：给任务增加优先级，同时修改 Vue 表单、请求体、Java DTO 和列表展示。</p>
    </section>
  </main>
</template>
