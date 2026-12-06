<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { lessons, lessonGroups } from './lessons'
import { typedLessons } from './typedLessons'
import CodeCompare from './CodeCompare.vue'
import SourceCode from './SourceCode.vue'
import TaskDemo from './TaskDemo.vue'
import ProjectGuide from './ProjectGuide.vue'
import { findProjectFile } from './projectGuide'
import { cases, sourceExcerpt } from './scenarios'

const flowSection = ref(null)
const route = ref('backend')
const section = ref('工程导览')
const selected = ref(3)
const directoryOpen = ref(false)
const query = ref('')
const useTypeScript = ref(false)
const previewLanguage = computed(() => useTypeScript.value ? 'TypeScript' : 'JavaScript')
const syntaxLanguages = computed(() => route.value === 'backend'
  ? [previewLanguage.value, 'Java']
  : ['Java', previewLanguage.value])
const matchingGroups = computed(() => {
  const term = query.value.trim().toLowerCase()
  return lessonGroups.map(group => ({
    title: group.title,
    indices: group.indices.filter(index => [...lessons[index], ...typedLessons[index]].join(' ').toLowerCase().includes(term)),
  })).filter(group => group.indices.length)
})
const visibleLesson = computed(() => {
  const indices = matchingGroups.value.flatMap(group => group.indices)
  return indices.includes(selected.value) ? selected.value : indices[0]
})
const activeCase = ref(0)
const sections = ['工程导览', '语法速查', '业务链路']
const lesson = computed(() => lessons[visibleLesson.value])
const typedLesson = computed(() => typedLessons[visibleLesson.value])
const scenario = computed(() => cases[activeCase.value])
const step = ref(0)
const activeStep = computed(() => scenario.value.steps[step.value])
const sourceLocation = ref(null)
const snippets = computed(() => {
  const preferred = route.value === 'backend' ? 'vue' : 'spring'
  const files = activeStep.value.files
  return [...files.filter(([side]) => side === preferred), ...files.filter(([side]) => side !== preferred)]
    .map(([side, name, marker]) => {
      const file = findProjectFile(side, name)
      return { side, file, marker, lines: sourceExcerpt(file.source, marker) }
    })
})

const sectionsByKey = { syntax: '语法速查', project: '工程导览', flow: '业务链路' }

function go(key, params = {}) {
  const tail = new URLSearchParams(params).toString()
  const hash = key + (tail ? '?' + tail : '')
  if (location.hash.slice(1) !== hash) history.pushState(null, '', '#' + hash)
  readLocation()
}

function validIndex(value, length, fallback = 0) {
  const index = Number(value)
  return value !== null && Number.isInteger(index) && index >= 0 && index < length ? index : fallback
}

function readLocation() {
  const [key, queryString] = (location.hash.slice(1) || 'project').split('?')
  const params = new URLSearchParams(queryString)
  section.value = Object.hasOwn(sectionsByKey, key) ? sectionsByKey[key] : '语法速查'
  if (section.value === '语法速查') {
    useTypeScript.value = params.get('lang') === 'ts'
    if (document.activeElement?.type !== 'search' && !matchingGroups.value.some(group => group.indices.includes(Number(params.get('topic'))))) query.value = ''
    selected.value = validIndex(params.get('topic'), lessons.length, 3)
  } else if (section.value === '业务链路') {
    activeCase.value = validIndex(params.get('case'), cases.length)
    step.value = validIndex(params.get('step'), scenario.value.steps.length)
  } else {
    sourceLocation.value = {
      topic: params.get('topic'),
      vue: params.get('vue'),
      spring: params.get('spring'),
      side: params.get('side'),
      file: params.get('file'),
      line: Number(params.get('line')),
      pair: params.get('pair'),
      from: params.get('from'),
    }
  }
}

function viewSource(snippet) {
  go('project', {
    side: snippet.side, file: snippet.file.path.split('/').at(-1),
    line: snippet.lines.find(line => line.active).number,
    from: location.hash.slice(1) || 'flow',
  })
}

async function restoreFlow(from) {
  if (from !== 'flow' && !from?.startsWith('flow?')) return
  go('flow', Object.fromEntries(new URLSearchParams(from.slice(5))))
  await nextTick()
  flowSection.value?.querySelector('.steps [aria-pressed="true"]')?.focus()
}

function openSyntax(index, typed = useTypeScript.value) {
  go('syntax', { topic: index, ...(typed && { lang: 'ts' }) })
}

function selectLesson(index) {
  openSyntax(index)
  directoryOpen.value = false
  nextTick(() => document.getElementById('lesson-title')?.focus())
}
function navigate(item) {
  if (item === '工程导览') go('project')
  else if (item === '业务链路') go('flow', { case: activeCase.value, step: step.value })
  else openSyntax(selected.value)
}

onMounted(() => {
  readLocation()
  window.addEventListener('popstate', readLocation)
  window.addEventListener('hashchange', readLocation)
})
onUnmounted(() => {
  window.removeEventListener('popstate', readLocation)
  window.removeEventListener('hashchange', readLocation)
})
</script>

<template>
  <a class="skip-link" href="#main-content" @click.prevent="$event.currentTarget.ownerDocument.getElementById('main-content').focus()">跳到正文</a>
  <header class="shell">
    <h1 class="brand">双向代码课</h1>
    <nav aria-label="学习内容">
      <button v-for="item in sections" :key="item" :aria-pressed="section === item" @click="navigate(item)">{{ item }}</button>
    </nav>
    <label class="direction">
      阅读顺序
      <select v-model="route">
        <option value="backend">Vue 在前</option>
        <option value="frontend">Java 在前</option>
      </select>
    </label>
  </header>
  <main id="main-content" tabindex="-1">
    <section v-if="section === '语法速查'" class="workspace">
      <aside aria-label="语法主题">
        <button class="directory-toggle" :aria-expanded="directoryOpen" @click="directoryOpen = !directoryOpen">{{ directoryOpen ? '收起目录' : '展开语法目录' }}</button>
        <div class="syntax-directory" :class="{ expanded: directoryOpen }">
        <label class="search">查语法
          <input v-model="query" type="search" placeholder="例如 Stream">
        </label>
        <div v-for="group in matchingGroups" :key="group.title" class="lesson-group">
          <h3>{{ group.title }}</h3>
          <button v-for="index in group.indices" :key="index" :aria-pressed="visibleLesson === index"
            @click="selectLesson(index)">{{ lessons[index][0] }}</button>
        </div>
        </div>
      </aside>
      <article v-if="lesson">
        <h2 id="lesson-title" tabindex="-1">{{ lesson[0] }}</h2>
        <p>{{ lesson[1] }}</p>
        <div class="choices" role="group" aria-label="前端语言">
          <button :aria-pressed="!useTypeScript" @click="openSyntax(visibleLesson, false)">JavaScript</button>
          <button :aria-pressed="useTypeScript" @click="openSyntax(visibleLesson, true)">TypeScript</button>
        </div>
        <CodeCompare :labels="syntaxLanguages">
          <div v-for="lang in syntaxLanguages" :key="lang">
            <h3>{{ lang }}</h3><SourceCode :key="visibleLesson" :source="lang === 'TypeScript' ? typedLesson[0] : lesson[lang === 'JavaScript' ? 2 : 3]" />
          </div>
        </CodeCompare>
        <p><strong>结果</strong> <code>{{ lesson[4] }}</code></p>
        <p class="note">{{ lesson[5] }}</p>
        <p v-if="useTypeScript" class="note"><strong>TypeScript</strong> · {{ typedLesson[1] }}</p>
      </article>
      <article v-else><p role="status">没有匹配的主题，试试「集合」或「Stream」。</p></article>
    </section>
    <ProjectGuide v-if="section === '工程导览'" :key="JSON.stringify(sourceLocation)" :route="route" :location="sourceLocation"
      @open="go('project', $event)" @return="restoreFlow($event)" />
    <section v-show="section === '业务链路'" ref="flowSection" class="pane">
      <h2>业务链路</h2>
      <div class="choices">
        <button v-for="(item, index) in cases" :key="item.title" :aria-pressed="index === activeCase"
          @click="go('flow', { case: index, step: 0 })">{{ item.title }}</button>
      </div>
      <ol class="steps">
        <li v-for="(item, index) in scenario.steps" :key="item.title">
          <button :aria-pressed="step === index" @click="go('flow', { case: activeCase, step: index })">{{ item.title }}</button>
        </li>
      </ol>
      <p class="note">{{ activeStep.detail }}</p>
      <div class="comparison">
        <div v-for="snippet in snippets" :key="snippet.marker">
          <h3>{{ snippet.file.path.split('/').at(-1) }}</h3>
          <pre tabindex="0" class="excerpt"><code><span v-for="line in snippet.lines" :key="line.number" class="code-line" :class="{ 'active-line': line.active }"><span class="line-number" aria-hidden="true">{{ line.number }}</span>{{ line.text }}</span></code></pre>
          <button class="source-link" @click="viewSource(snippet)">在工程导览打开文件</button>
        </div>
      </div>
      <TaskDemo :key="activeCase" :method="scenario.method" :invalid="scenario.invalid" :operation="scenario.operation" />
      <details class="exercise" :key="route">
        <summary>{{ route === 'backend' ? '前端练习路线' : '后端练习路线' }}</summary>
        <p v-if="route === 'backend'">新增任务后，从 api.js 找到请求体，再追踪 Controller 的 DTO、Service 和 Repository。试着限制标题最多 40 字。</p>
        <p v-else>从查询列表的 200 响应出发，找到 TaskDemo.vue 的 ref、v-for 和表单绑定。试着只显示待完成任务。</p>
        <details><summary>提示</summary><p>{{ route === 'backend' ? '从 CreateTask 的 @Size 和 Vue 表单的 maxlength 入手。' : '先从 tasks 派生一个列表，再修改 v-for 的输入。' }}</p></details>
        <details><summary>参考答案</summary><p>{{ route === 'backend' ? '同步调整 @Size、PATCH 校验、表单和 Pages 模拟校验的长度限制，验证 40 字通过、41 字返回 400。' : '添加 computed(() => tasks.value.filter(task => !task.done))，将 v-for 改为遍历派生列表，保留原始响应数据。' }}</p></details>
      </details>
      <details :key="activeCase" class="exercise">
        <summary>练习 · {{ scenario.exercise[0] }}</summary>
        <details><summary>提示</summary><p>执行请求后，先看 HTTP 状态，再核对响应体和对应源码。</p></details>
        <details><summary>参考答案</summary><p>{{ scenario.exercise[1] }}</p></details>
      </details>
    </section>
  </main>
</template>
