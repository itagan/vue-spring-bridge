<script setup>
import { engineeringTopics, featureTrees } from './engineeringTopics'
import CodeCompare from './CodeCompare.vue'
import SourceCode from './SourceCode.vue'
import { computed } from 'vue'
import { filePairs, findProjectFile, projects } from './projectGuide'

const props = defineProps({
  route: { type: String, required: true },
  location: { type: Object, default: null },
})
const emit = defineEmits(['open', 'return'])
const requestedPair = Number(props.location?.pair)
const activePair = Number.isInteger(requestedPair) && filePairs[requestedPair] ? requestedPair : 0
const topic = computed(() => engineeringTopics.find(item => item.id === props.location?.topic) || engineeringTopics[0])
const view = computed(() => {
  if (props.location?.pair != null) return '文件对照'
  if (props.location?.topic === 'start') return '从零开始'
  return props.location?.topic != null ? '工程专题' : '工程全景'
})
const projectViews = [
  { label: '工程全景', target: {} },
  { label: '从零开始', target: { topic: 'start' } },
  { label: '工程专题', target: { topic: topic.value.id } },
  { label: '文件对照', target: { pair: activePair } },
]
const selectedFiles = computed(() => Object.fromEntries(['vue', 'spring'].map(side => [
  side, findProjectFile(side, props.location?.[side] || (props.location?.side === side ? props.location.file : null)),
])))
const sides = computed(() => props.route === 'backend' ? ['vue', 'spring'] : ['spring', 'vue'])
const topicSides = computed(() => topic.value.labels ? ['vue', 'spring'] : sides.value)
const topicPairs = computed(() => [topic.value.pair, ...(topic.value.morePairs || [])]
  .map(title => ({ title, index: filePairs.findIndex(item => item.title === title) })))
const pair = computed(() => filePairs[activePair])
const pairedFiles = computed(() => sides.value.map(side => findProjectFile(side, pair.value[side])))

function openFile(side, file) {
  const selection = Object.fromEntries(Object.entries(selectedFiles.value)
    .filter(([, selected]) => selected)
    .map(([key, selected]) => [key, selected.path.split('/').at(-1)]))
  emit('open', {
    ...selection, [side]: file.path.split('/').at(-1), side,
    ...(props.location?.from && { from: props.location.from }),
  })
}
</script>

<template>
  <section class="pane">
    <div class="section-heading">
      <div>
        <h2>工程导览</h2>
        <p>并排查看 Vue 与 Spring Boot 的目录、职责和源码。</p>
      </div>
      <button v-if="location?.from" class="quiet-button" @click="emit('return', location.from)">返回业务步骤</button>
    </div>
    <div class="choices view-nav" role="group" aria-label="工程导览视图">
      <button v-for="item in projectViews" :key="item.label" :aria-pressed="view === item.label" @click="emit('open', item.target)">{{ item.label }}</button>
    </div>
    <section v-if="view === '从零开始'" class="reading-path" aria-labelledby="path-heading">
      <h3 id="path-heading">沿同一个任务模块读下去</h3>
      <p>Vue 3 + Vite 在浏览器运行页面，Java 17 + Spring Boot 在 JVM 中提供 HTTP 接口。TypeScript 为前端增加编译期类型检查。</p>
      <ol>
        <li>
          <strong>语言基础</strong>
          <p>从变量、字符串和函数开始，再看对象、集合、空值与错误处理。</p>
          <div class="path-links"><a href="#syntax?topic=0">JavaScript 对比 Java</a><a href="#syntax?topic=0&lang=ts">TypeScript 对比 Java</a></div>
        </li>
        <li>
          <strong>读懂工程和工具</strong>
          <p>先找应用入口、按任务模块组织的目录，再看包管理、构建和调试。</p>
          <div class="path-links"><a href="#project?topic=structure">项目结构</a><a href="#project?topic=tools">开发工具</a><a href="#project?topic=bundlers">Vite 与 webpack</a></div>
        </li>
        <li>
          <strong>知道怎样引入依赖和自定义代码</strong>
          <p>从 package.json 与 pom.xml 找安装声明，再沿 import 找函数定义和调用方。</p>
          <div class="path-links"><a href="#project?topic=dependencies">常用依赖</a><a href="#project?topic=utilities">自定义 Util</a><a href="#project?topic=vue-typescript">Vue 3 + TypeScript</a></div>
        </li>
        <li>
          <strong>把语法和工程连起来</strong>
          <p>沿新增任务请求，从表单、JSON、校验读到 Service 和 Repository，再看响应如何回到页面。</p>
          <div class="path-links"><a href="#flow?case=0&step=0">新增任务链路</a><a href="#syntax?topic=29&lang=ts">外部数据校验</a></div>
        </li>
      </ol>
    </section>
    <template v-else-if="view === '工程专题'">
      <div class="choices pair-choices topic-nav" role="group" aria-label="工程专题">
        <button v-for="item in engineeringTopics" :key="item.id" :aria-pressed="topic.id === item.id" @click="emit('open', { topic: item.id })">{{ item.title }}</button>
      </div>
      <template v-if="topic.id === 'structure'">
        <h3 class="pair-choices">按任务模块组织的示例</h3>
        <CodeCompare :labels="sides.map(side => projects[side].title)">
          <div v-for="side in sides" :key="side">
            <h3>{{ projects[side].title }}</h3>
            <pre tabindex="0"><code>{{ featureTrees[side] }}</code></pre>
          </div>
        </CodeCompare>
      </template>
      <section class="engineering-topic" :aria-label="topic.title">
        <section v-for="[title, vue, spring] in topic.rows" :key="title" class="engineering-row">
          <h3>{{ title }}</h3>
          <div class="comparison">
            <div v-for="side in topicSides" :key="side">
              <strong>{{ topic.labels?.[side] || projects[side].title }}</strong>
              <p>{{ side === 'vue' ? vue : spring }}</p>
            </div>
          </div>
        </section>
      </section>
      <p v-if="topic.note" class="note">{{ topic.note }}</p>
      <div class="choices" role="group" aria-label="相关源码">
        <button v-for="item in topicPairs" :key="item.title" @click="emit('open', { pair: item.index })">查看源码对照 · {{ item.title }}</button>
      </div>
      <p v-if="topic.links" class="path-links">
        <a v-for="[label, url] in topic.links" :key="url" :href="url">{{ label }}</a>
      </p>
    </template>
    <template v-else-if="view === '工程全景'">
      <CodeCompare :labels="sides.map(side => projects[side].title)" group-label="工程目录"
        :initial-side="Math.max(0, sides.indexOf(location?.side))">
      <section v-for="side in sides" :key="side" class="project-column">
        <h3 class="project-title">{{ projects[side].title }}</h3>
        <dl class="project-summary">
          <dt>启动</dt><dd><code>{{ projects[side].dev }}</code></dd>
          <dt>构建</dt><dd><code>{{ projects[side].build }}</code></dd>
          <dt>产物</dt><dd>{{ projects[side].output }}</dd>
        </dl>
        <ul class="project-tree">
          <li v-for="group in projects[side].groups" :key="group.dir">
            <code>{{ group.dir }}</code>
            <ul>
              <li v-for="file in group.files" :key="file.path">
                <button :aria-pressed="selectedFiles[side]?.path === file.path" @click="openFile(side, file)">{{ file.path.split('/').at(-1) }}</button>
              </li>
            </ul>
          </li>
        </ul>
      </section>
      </CodeCompare>
      <section v-if="selectedFiles.vue || selectedFiles.spring" class="source-workspace" aria-label="已选源码">
        <CodeCompare :labels="sides.map(side => projects[side].title)" :initial-side="Math.max(0, sides.indexOf(location?.side))">
          <div v-for="side in sides" :key="side">
            <template v-if="selectedFiles[side]">
              <h3><code>{{ selectedFiles[side].path }}</code></h3>
              <p>{{ selectedFiles[side].detail }}</p>
              <SourceCode :source="selectedFiles[side].source" :line="location?.side === side ? location.line : undefined"
                :focus-on-mount="location?.side === side" />
            </template>
            <p v-else class="source-empty">从 {{ projects[side].title }} 的目录选择文件，开始并排比较。</p>
          </div>
        </CodeCompare>
      </section>
    </template>
    <template v-else>
      <div class="choices pair-choices topic-nav" role="group" aria-label="文件对照主题">
        <button v-for="(item, index) in filePairs" :key="item.title" :aria-pressed="activePair === index" @click="emit('open', { pair: index })">{{ item.title }}</button>
      </div>
      <p class="note">{{ pair.detail }}</p>
      <CodeCompare :labels="sides.map(side => projects[side].title)">
        <div v-for="file in pairedFiles" :key="file.path">
          <h3><code>{{ file.path }}</code></h3>
          <p>{{ file.detail }}</p>
          <SourceCode :source="file.source" />
        </div>
      </CodeCompare>
    </template>
  </section>
</template>
