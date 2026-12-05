<script setup>
import { computed, ref } from 'vue'
import { lessons, lessonGroups } from './lessons'
import TaskDemo from './TaskDemo.vue'
import ProjectGuide from './ProjectGuide.vue'
import { findProjectFile } from './projectGuide'
import { cases, sourceExcerpt } from './scenarios'

const route = ref('backend')
const section = ref('语法速查')
const selected = ref(3)
const query = ref('')
const matchingGroups = computed(() => {
  const term = query.value.trim().toLowerCase()
  return lessonGroups.map(group => ({
    title: group.title,
    indices: group.indices.filter(index => lessons[index].join(' ').toLowerCase().includes(term)),
  })).filter(group => group.indices.length)
})
const visibleLesson = computed(() => {
  const indices = matchingGroups.value.flatMap(group => group.indices)
  return indices.includes(selected.value) ? selected.value : indices[0]
})
const activeCase = ref(0)
const sections = ['语法速查', '工程导览', '业务链路']
const lesson = computed(() => lessons[visibleLesson.value])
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

function viewSource(snippet) {
  sourceLocation.value = { side: snippet.side, path: snippet.file.path }
  section.value = '工程导览'
}

function navigate(item) {
  sourceLocation.value = null
  section.value = item
}
</script>

<template>
  <header class="shell">
    <span class="brand">双向代码课</span>
    <nav aria-label="学习内容">
      <button v-for="item in sections" :key="item" :aria-pressed="section === item" @click="navigate(item)">{{ item }}</button>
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
        <label class="search">查语法
          <input v-model="query" type="search" placeholder="例如 Stream">
        </label>
        <div v-for="group in matchingGroups" :key="group.title" class="lesson-group">
          <h3>{{ group.title }}</h3>
          <button v-for="index in group.indices" :key="index" :aria-pressed="visibleLesson === index"
            @click="selected = index">{{ lessons[index][0] }}</button>
        </div>
      </aside>
      <article v-if="lesson">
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
      <article v-else><p role="status">没有匹配的主题，试试「集合」或「Stream」。</p></article>
    </section>
    <ProjectGuide v-else-if="section === '工程导览'" :route="route" :location="sourceLocation" />
    <section v-else class="pane">
      <h2>业务链路</h2>
      <div class="choices">
        <button v-for="(item, index) in cases" :key="item.title" :aria-pressed="index === activeCase"
          @click="activeCase = index; step = 0">{{ item.title }}</button>
      </div>
      <ol class="steps">
        <li v-for="(item, index) in scenario.steps" :key="item.title">
          <button :aria-pressed="step === index" @click="step = index">{{ item.title }}</button>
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
      <TaskDemo :key="activeCase" :method="scenario.method" :invalid="scenario.invalid" />
      <details :key="activeCase" class="exercise">
        <summary>练习 · {{ scenario.exercise[0] }}</summary>
        <p>{{ scenario.exercise[1] }}</p>
      </details>
    </section>
  </main>
</template>
