<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { glossaryItems } from '@/data/glossary'
import { projectFiles } from '@/data/projectFiles'
import { stackComparisons } from '@/data/stackComparisons'
import { syntaxTopics } from '@/data/syntaxTopics'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

interface SearchResult {
  id: string
  kind: '专题' | '语法' | '术语' | '源码'
  title: string
  subtitle: string
  to: { path: string; query?: Record<string, string> }
}

const router = useRouter()
const query = ref('')
const activeIdx = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)

const allItems = computed<SearchResult[]>(() => [
  ...stackComparisons.map(p => ({
    id: `p-${p.id}`,
    kind: '专题' as const,
    title: `${p.stage} · ${p.title}`,
    subtitle: p.subtitle,
    to: { path: '/compare', query: { pillar: p.id } },
  })),
  ...syntaxTopics.map(t => ({
    id: `s-${t.id}`,
    kind: '语法' as const,
    title: `${t.title}（${t.group}）`,
    subtitle: t.scenario,
    to: { path: '/syntax', query: { topic: t.id } },
  })),
  ...glossaryItems.map(g => ({
    id: `g-${g.id}`,
    kind: '术语' as const,
    title: `${g.frontendTerm} ↔ ${g.backendTerm}`,
    subtitle: g.explanation,
    to: { path: '/guide', query: { tab: 'glossary' } },
  })),
  ...projectFiles.map(f => ({
    id: `f-${f.id}`,
    kind: '源码' as const,
    title: f.path,
    subtitle: f.role,
    to: {
      path: '/guide',
      query: {
        tab: 'explorer',
        [f.side === 'vue' ? 'fe' : 'be']: f.id,
      },
    },
  })),
])

const results = computed(() => {
  const term = query.value.trim().toLowerCase()
  const list = term
    ? allItems.value.filter(item =>
        `${item.kind} ${item.title} ${item.subtitle}`.toLowerCase().includes(term),
      )
    : allItems.value.slice(0, 12)
  return list.slice(0, 16)
})

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      query.value = ''
      activeIdx.value = 0
      await nextTick()
      inputRef.value?.focus()
    }
  },
)

watch(results, () => {
  activeIdx.value = 0
})

function selectItem(item: SearchResult) {
  router.push(item.to)
  emit('close')
}

function handleKeydown(e: KeyboardEvent) {
  if (!props.open) return
  if (e.key === 'Escape') {
    emit('close')
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    activeIdx.value = (activeIdx.value + 1) % Math.max(1, results.value.length)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    activeIdx.value =
      (activeIdx.value - 1 + Math.max(1, results.value.length)) % Math.max(1, results.value.length)
  } else if (e.key === 'Enter' && results.value[activeIdx.value]) {
    e.preventDefault()
    selectItem(results.value[activeIdx.value])
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="search-backdrop" role="dialog" aria-modal="true" aria-label="全站快速检索" @click.self="emit('close')">
      <div class="search-modal">
        <div class="search-input-row">
          <input
            ref="inputRef"
            v-model="query"
            type="search"
            placeholder="搜索专题、58张语法卡、术语或 24 个源码文件（↑↓ 选择，Enter 跳转）"
          >
          <button type="button" class="btn-ghost" @click="emit('close')">Esc</button>
        </div>

        <ul v-if="results.length" class="search-results">
          <li v-for="(item, idx) in results" :key="item.id">
            <button
              type="button"
              class="search-item"
              :class="{ 'is-selected': idx === activeIdx }"
              @mouseenter="activeIdx = idx"
              @click="selectItem(item)"
            >
              <span class="stage-badge stage-L1">{{ item.kind }}</span>
              <div class="search-item-text">
                <strong>{{ item.title }}</strong>
                <span>{{ item.subtitle }}</span>
              </div>
            </button>
          </li>
        </ul>
        <p v-else class="callout-note" style="margin: 0.75rem;">没有找到匹配的内容，试试「乐观锁」、「ref」、「TaskController」。</p>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.search-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(15, 22, 19, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 10vh;
}

.search-modal {
  width: min(44rem, 92vw);
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: var(--shadow);
  overflow: hidden;
}

.search-input-row {
  display: flex;
  gap: 0.5rem;
  padding: 0.85rem;
  border-bottom: 1px solid var(--line);
}

.search-input-row input {
  flex: 1;
}

.search-results {
  list-style: none;
  margin: 0;
  padding: 0.45rem;
  max-height: 55vh;
  overflow-y: auto;
  display: grid;
  gap: 0.25rem;
}

.search-item {
  width: 100%;
  border: 1px solid transparent;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  text-align: left;
  padding: 0.55rem 0.75rem;
}

.search-item.is-selected {
  background: var(--green-soft);
  border-color: var(--green-border);
}

.search-item-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.search-item-text strong {
  font-size: 0.92rem;
}

.search-item-text span {
  font-size: 0.8rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
