<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { externalResources } from '@/data/externalResources'
import { glossaryItems } from '@/data/glossary'
import { filePairs, findLineNumber, findProjectFile, projectFiles } from '@/data/projectFiles'
import { useLearningStore } from '@/stores/useLearningStore'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'
import GuideGlossaryTab from '@/components/GuideGlossaryTab.vue'
import GuideResourcesTab from '@/components/GuideResourcesTab.vue'
import GuideStandardsTab from '@/components/GuideStandardsTab.vue'

type GuideTab = 'pairs' | 'explorer' | 'standards' | 'glossary' | 'resources'
const validTabs: GuideTab[] = ['pairs', 'explorer', 'standards', 'glossary', 'resources']

const route = useRoute()
const router = useRouter()
const learning = useLearningStore()
const highlightFocus = ref(true)

const mode = computed<GuideTab>(() => {
  const raw = route.query.tab === 'roadmap' ? 'standards' : route.query.tab
  const q = typeof raw === 'string' ? (raw as GuideTab) : 'pairs'
  return validTabs.includes(q) ? q : 'pairs'
})

function setMode(next: GuideTab) {
  router.replace({ query: { ...route.query, tab: next } })
}

function selectPair(id: string) {
  router.replace({ query: { ...route.query, tab: 'pairs', pair: id } })
}

const currentPair = computed(() => {
  const qPair = typeof route.query.pair === 'string' ? route.query.pair : ''
  return filePairs.find(p => p.id === qPair) ?? filePairs[0]
})
const pairVueFile = computed(() => findProjectFile(currentPair.value.vueFileId))
const pairSpringFile = computed(() => findProjectFile(currentPair.value.springFileId))
const vueFocusLine = computed(() =>
  highlightFocus.value ? findLineNumber(pairVueFile.value.source, currentPair.value.vueFocusMarker) : 0,
)
const springFocusLine = computed(() =>
  highlightFocus.value ? findLineNumber(pairSpringFile.value.source, currentPair.value.springFocusMarker) : 0,
)

const vueFiles = computed(() => projectFiles.filter(f => f.side === 'vue'))
const springFiles = computed(() => projectFiles.filter(f => f.side === 'spring'))

const selectedVueId = computed({
  get: () => (typeof route.query.fe === 'string' ? route.query.fe : 'fe-store'),
  set: (val: string) => router.replace({ query: { ...route.query, tab: 'explorer', fe: val } }),
})
const selectedSpringId = computed({
  get: () => (typeof route.query.be === 'string' ? route.query.be : 'be-controller'),
  set: (val: string) => router.replace({ query: { ...route.query, tab: 'explorer', be: val } }),
})

const pickedVueFile = computed(() => findProjectFile(selectedVueId.value))
const pickedSpringFile = computed(() => findProjectFile(selectedSpringId.value))
</script>

<template>
  <section class="card" aria-label="工程与源码对照">
    <div class="section-header">
      <div>
        <h2>工程与源码对照</h2>
        <p>读取当前仓库真实源码（动态行号锚定），查看全栈工程规范、CLI 命令与跨端术语。</p>
      </div>
      <div class="guide-tabs" role="tablist" aria-label="浏览模式">
        <button type="button" class="guide-tab" :aria-pressed="mode === 'pairs'" @click="setMode('pairs')">
          核心文件对照（{{ filePairs.length }} 组）
        </button>
        <button type="button" class="guide-tab" :aria-pressed="mode === 'explorer'" @click="setMode('explorer')">
          工程浏览器（{{ projectFiles.length }}）
        </button>
        <button type="button" class="guide-tab" :aria-pressed="mode === 'standards'" @click="setMode('standards')">
          工程规范与命令
        </button>
        <button type="button" class="guide-tab" :aria-pressed="mode === 'glossary'" @click="setMode('glossary')">
          术语词典（{{ glossaryItems.length }}）
        </button>
        <button type="button" class="guide-tab" :aria-pressed="mode === 'resources'" @click="setMode('resources')">
          权威名站与版本对比（{{ externalResources.length }}）
        </button>
      </div>
    </div>

    <template v-if="mode === 'pairs'">
      <div class="pill-group" role="group" aria-label="选择对照主题">
        <button
          v-for="pair in filePairs"
          :key="pair.id"
          type="button"
          :aria-pressed="currentPair.id === pair.id"
          @click="selectPair(pair.id)"
        >
          {{ pair.title }}
        </button>
      </div>

      <div class="callout-note" style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 16rem;">
          <div>{{ currentPair.summary }}</div>
          <div
            v-if="learning.isVueFirst ? currentPair.springHint : currentPair.vueHint"
            style="margin-top: 0.35rem; font-size: 0.9rem; color: var(--green);"
          >
            <strong>初学者导读：</strong>{{ learning.isVueFirst ? currentPair.springHint : currentPair.vueHint }}
          </div>
        </div>
        <button type="button" :aria-pressed="highlightFocus" @click="highlightFocus = !highlightFocus">
          {{ highlightFocus ? '✓ 已高亮关键行' : '高亮关键行' }}
        </button>
      </div>

      <DualCodeCompare>
        <template #vue>
          <span style="font-size: 0.88rem; color: var(--muted);">{{ pairVueFile.role }}</span>
          <CodeBlock
            :source="pairVueFile.source"
            :language="pairVueFile.language"
            :title="pairVueFile.path"
            :active-line="vueFocusLine"
          />
        </template>
        <template #spring>
          <span style="font-size: 0.88rem; color: var(--muted);">{{ pairSpringFile.role }}</span>
          <CodeBlock
            :source="pairSpringFile.source"
            :language="pairSpringFile.language"
            :title="pairSpringFile.path"
            :active-line="springFocusLine"
          />
        </template>
      </DualCodeCompare>
    </template>

    <template v-else-if="mode === 'explorer'">
      <DualCodeCompare>
        <template #vue>
          <div class="explorer-selector">
            <label class="side-badge">
              Frontend 文件
              <select v-model="selectedVueId" style="flex: 1; min-width: 0;">
                <option v-for="file in vueFiles" :key="file.id" :value="file.id">
                  {{ file.path.replace('frontend/', '') }}
                </option>
              </select>
            </label>
            <p class="explorer-role">{{ pickedVueFile.role }}</p>
          </div>
          <CodeBlock
            :source="pickedVueFile.source"
            :language="pickedVueFile.language"
            :title="pickedVueFile.path"
          />
        </template>

        <template #spring>
          <div class="explorer-selector">
            <label class="side-badge">
              Backend 文件
              <select v-model="selectedSpringId" style="flex: 1; min-width: 0;">
                <option v-for="file in springFiles" :key="file.id" :value="file.id">
                  {{ file.path.replace('backend/src/main/java/learn/bridge/', '').replace('backend/', '') }}
                </option>
              </select>
            </label>
            <p class="explorer-role">{{ pickedSpringFile.role }}</p>
          </div>
          <CodeBlock
            :source="pickedSpringFile.source"
            :language="pickedSpringFile.language"
            :title="pickedSpringFile.path"
          />
        </template>
      </DualCodeCompare>
    </template>

    <GuideStandardsTab v-else-if="mode === 'standards'" />
    <GuideGlossaryTab v-else-if="mode === 'glossary'" />
    <GuideResourcesTab v-else />
  </section>
</template>

<style scoped>
.guide-tabs {
  display: flex;
  gap: 0.25rem;
  border-bottom: 1px solid var(--line);
  padding-bottom: 0.35rem;
  flex-wrap: wrap;
}

.guide-tab {
  border: none;
  border-bottom: 2px solid transparent;
  border-radius: 6px 6px 0 0;
  padding: 0.45rem 0.85rem;
  font-size: 0.92rem;
}

.guide-tab[aria-pressed="true"] {
  background: var(--green-soft);
  border-bottom-color: var(--green);
}

.explorer-selector {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--surface);
}

.explorer-selector label {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.explorer-role {
  margin: 0;
  font-size: 0.84rem;
  color: var(--muted);
}
</style>
