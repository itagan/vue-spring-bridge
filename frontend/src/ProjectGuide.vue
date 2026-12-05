<script setup>
import { computed, ref } from 'vue'
import { filePairs, findProjectFile, projects } from './projectGuide'

const props = defineProps({
  route: { type: String, required: true },
  location: { type: Object, default: null },
})
const activePair = ref(0)
const view = ref('工程全景')
const selectedFiles = ref({ vue: null, spring: null })
if (props.location) {
  const { side, path } = props.location
  selectedFiles.value[side] = projects[side].groups.flatMap(group => group.files)
    .find(file => file.path === path)
}
const sides = computed(() => props.route === 'backend' ? ['vue', 'spring'] : ['spring', 'vue'])
const pair = computed(() => filePairs[activePair.value])
const pairedFiles = computed(() => sides.value.map(side => findProjectFile(side, pair.value[side])))

function openFile(side, file) {
  selectedFiles.value[side] = file
}
</script>

<template>
  <section class="pane">
    <h2>工程导览</h2>
    <div class="choices" aria-label="工程导览视图">
      <button v-for="item in ['工程全景', '文件对照']" :key="item" :aria-pressed="view === item" @click="view = item">{{ item }}</button>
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
          <pre tabindex="0"><code>{{ selectedFiles[side].source }}</code></pre>
        </template>
      </section>
    </div>
    <template v-else>
      <div class="choices pair-choices" aria-label="文件对照主题">
        <button v-for="(item, index) in filePairs" :key="item.title" :aria-pressed="activePair === index" @click="activePair = index">{{ item.title }}</button>
      </div>
      <p class="note">{{ pair.detail }}</p>
      <div class="comparison">
        <div v-for="file in pairedFiles" :key="file.path">
          <h3><code>{{ file.path }}</code></h3>
          <p>{{ file.detail }}</p>
          <pre :key="file.path" tabindex="0"><code>{{ file.source }}</code></pre>
        </div>
      </div>
    </template>
  </section>
</template>
