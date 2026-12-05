<script setup>
import CodeCompare from './CodeCompare.vue'
import SourceCode from './SourceCode.vue'
import { computed, ref } from 'vue'
import { filePairs, findProjectFile, projects } from './projectGuide'

const props = defineProps({
  route: { type: String, required: true },
  location: { type: Object, default: null },
})
const emit = defineEmits(['open', 'return'])
const requestedPair = Number(props.location?.pair)
const activePair = Number.isInteger(requestedPair) && filePairs[requestedPair] ? requestedPair : 0
const view = ref(props.location?.pair != null ? '文件对照' : '工程全景')
const selectedFiles = ref({ vue: null, spring: null })
if (props.location && Object.hasOwn(projects, props.location.side)) {
  const { side, file } = props.location
  selectedFiles.value[side] = findProjectFile(side, file)
}
const sides = computed(() => props.route === 'backend' ? ['vue', 'spring'] : ['spring', 'vue'])
const pair = computed(() => filePairs[activePair])
const pairedFiles = computed(() => sides.value.map(side => findProjectFile(side, pair.value[side])))

function openFile(side, file) {
  emit('open', { side, file: file.path.split('/').at(-1) })
}
</script>

<template>
  <section class="pane">
    <h2>工程导览</h2>
    <button v-if="location?.from" @click="emit('return', location.from)">返回业务步骤</button>
    <div class="choices" aria-label="工程导览视图">
      <button v-for="item in ['工程全景', '文件对照']" :key="item" :aria-pressed="view === item" @click="emit('open', item === '文件对照' ? { pair: activePair } : {})">{{ item }}</button>
    </div>
    <div v-if="view === '工程全景'" class="comparison">
      <section v-for="side in sides" :key="side" class="project-column">
        <h3>{{ projects[side].title }}</h3>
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
        <template v-if="selectedFiles[side]">
          <p>{{ selectedFiles[side].detail }}</p>
          <SourceCode :source="selectedFiles[side].source" :line="location?.side === side ? location.line : undefined" />
        </template>
      </section>
    </div>
    <template v-else>
      <div class="choices pair-choices" aria-label="文件对照主题">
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
