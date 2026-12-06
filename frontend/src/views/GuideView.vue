<script setup lang="ts">
import { computed, ref } from 'vue'
import { filePairs, findProjectFile, projectFiles } from '@/data/projectFiles'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'

const mode = ref<'pairs' | 'explorer'>('pairs')
const activePairId = ref(filePairs[0].id)
const selectedVueId = ref('fe-store')
const selectedSpringId = ref('be-controller')

const currentPair = computed(
  () => filePairs.find(p => p.id === activePairId.value) ?? filePairs[0],
)
const pairVueFile = computed(() => findProjectFile(currentPair.value.vueFileId))
const pairSpringFile = computed(() => findProjectFile(currentPair.value.springFileId))

const vueFiles = computed(() => projectFiles.filter(f => f.side === 'vue'))
const springFiles = computed(() => projectFiles.filter(f => f.side === 'spring'))
const pickedVueFile = computed(() => findProjectFile(selectedVueId.value))
const pickedSpringFile = computed(() => findProjectFile(selectedSpringId.value))
</script>

<template>
  <section class="card" aria-label="工程与源码对照">
    <div class="section-header">
      <div>
        <h2>工程与源码对照</h2>
        <p>直接读取当前仓库的真实 TypeScript / Vue 与 Java / Spring Boot 源码进行并排对比。</p>
      </div>
      <div class="pill-group" role="group" aria-label="浏览模式">
        <button type="button" :aria-pressed="mode === 'pairs'" @click="mode = 'pairs'">
          核心文件对照（5 组）
        </button>
        <button type="button" :aria-pressed="mode === 'explorer'" @click="mode = 'explorer'">
          完整工程浏览器（20 个文件）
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
          @click="activePairId = pair.id"
        >
          {{ pair.title }}
        </button>
      </div>

      <p class="callout-note">{{ currentPair.summary }}</p>

      <DualCodeCompare>
        <template #vue>
          <span class="side-badge">{{ pairVueFile.path }}</span>
          <span style="font-size: 0.85rem; color: var(--muted);">{{ pairVueFile.role }}</span>
          <CodeBlock
            :source="pairVueFile.source"
            :language="pairVueFile.language"
            :title="pairVueFile.path"
          />
        </template>
        <template #spring>
          <span class="side-badge">{{ pairSpringFile.path }}</span>
          <span style="font-size: 0.85rem; color: var(--muted);">{{ pairSpringFile.role }}</span>
          <CodeBlock
            :source="pairSpringFile.source"
            :language="pairSpringFile.language"
            :title="pairSpringFile.path"
          />
        </template>
      </DualCodeCompare>
    </template>

    <template v-else>
      <DualCodeCompare>
        <template #vue>
          <span class="side-badge">Frontend 工程目录（Vue 3 + TS + Pinia）</span>
          <div class="pill-group">
            <button
              v-for="file in vueFiles"
              :key="file.id"
              type="button"
              :aria-pressed="selectedVueId === file.id"
              @click="selectedVueId = file.id"
            >
              {{ file.path.split('/').slice(-2).join('/') }}
            </button>
          </div>
          <p class="callout-note" style="margin-top: 0.4rem;">
            <strong>{{ pickedVueFile.path }}</strong> — {{ pickedVueFile.role }}
          </p>
          <CodeBlock
            :source="pickedVueFile.source"
            :language="pickedVueFile.language"
            :title="pickedVueFile.path"
          />
        </template>

        <template #spring>
          <span class="side-badge">Backend 工程目录（Spring Boot + JPA + H2）</span>
          <div class="pill-group">
            <button
              v-for="file in springFiles"
              :key="file.id"
              type="button"
              :aria-pressed="selectedSpringId === file.id"
              @click="selectedSpringId = file.id"
            >
              {{ file.path.split('/').at(-1) }}
            </button>
          </div>
          <p class="callout-note" style="margin-top: 0.4rem;">
            <strong>{{ pickedSpringFile.path }}</strong> — {{ pickedSpringFile.role }}
          </p>
          <CodeBlock
            :source="pickedSpringFile.source"
            :language="pickedSpringFile.language"
            :title="pickedSpringFile.path"
          />
        </template>
      </DualCodeCompare>
    </template>
  </section>
</template>
