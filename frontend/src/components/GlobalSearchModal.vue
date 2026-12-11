<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { cheatRows } from '@/data/cheatsheetData'
import { flattenLessons } from '@/data/curriculum'
import { engineeringTopics } from '@/data/engineeringTopics'
import { externalResources } from '@/data/externalResources'
import { glossaryItems } from '@/data/glossary'
import { playgroundExperiments } from '@/data/playgroundPresets'
import { projectFiles } from '@/data/projectFiles'
import { stackComparisons } from '@/data/stackComparisons'
import { syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: [pendingNavigation?: Promise<unknown>]
}>()

interface SearchResult {
  id: string
  kind: '课程' | '速查' | '工具' | '沙盒' | '工程' | '专题' | '语法' | '术语' | '源码' | '名站'
  badgeClass: 'stage-L1' | 'stage-L2' | 'stage-L3'
  title: string
  subtitle: string
  to: { path?: string; name?: string; params?: Record<string, string>; query?: Record<string, string> }
}

const router = useRouter()
const learning = useLearningStore()
const query = ref('')
const activeIdx = ref(0)
const modalRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const resultsRef = ref<HTMLUListElement | null>(null)

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

const allItems = computed<SearchResult[]>(() => [
  {
    id: 'tool-contract-gen',
    kind: '工具',
    badgeClass: 'stage-L1',
    title: '🔄 JSON → TS Interface ↔ Java 17 Record / JPA Entity 推导器',
    subtitle: '粘贴接口 JSON 即时生成前后端类型契约、@Valid 校验注解与 BigDecimal/Instant 映射诊断',
    to: { path: '/contract' },
  },
  ...flattenLessons(learning.direction).map(({ lesson, moduleTitle }) => ({
    id: `les-${lesson.id}`,
    kind: '课程' as const,
    badgeClass: 'stage-L1' as const,
    title: `${lesson.stage} · ${lesson.title}`,
    subtitle: `${moduleTitle} · 类比：${lesson.bridge.known} ⇄ ${lesson.bridge.target}`,
    to: { name: 'learn', params: { lessonId: lesson.id } },
  })),
  ...cheatRows.map(c => ({
    id: `ch-${c.id}`,
    kind: '速查' as const,
    badgeClass: 'stage-L2' as const,
    title: `${c.concept}`,
    subtitle: `${c.ts}  ⇄  ${c.java}`,
    to: { path: '/cheatsheet', query: { q: c.concept, row: c.id } },
  })),
  ...playgroundExperiments.map(exp => ({
    id: `exp-${exp.id}`,
    kind: '沙盒' as const,
    badgeClass: 'stage-L2' as const,
    title: `▶ ${exp.title}`,
    subtitle: exp.question,
    to: { path: '/playground' },
  })),
  ...engineeringTopics.map(e => ({
    id: `eng-${e.id}`,
    kind: '工程' as const,
    badgeClass: 'stage-L2' as const,
    title: `${e.icon} ${e.title}`,
    subtitle: e.subtitle,
    to: { path: '/engineering', query: { topic: e.id } },
  })),
  ...stackComparisons.map(p => ({
    id: `p-${p.id}`,
    kind: '专题' as const,
    badgeClass: 'stage-L3' as const,
    title: `${p.stage} · ${p.title}`,
    subtitle: p.subtitle,
    to: { path: '/compare', query: { pillar: p.id } },
  })),
  ...syntaxTopics.map(t => ({
    id: `s-${t.id}`,
    kind: '语法' as const,
    badgeClass: 'stage-L1' as const,
    title: `${t.title}（${t.group}）`,
    subtitle: `${t.scenario} · ${t.note}`,
    to: { path: '/syntax', query: { topic: t.id } },
  })),
  ...glossaryItems.map(g => ({
    id: `g-${g.id}`,
    kind: '术语' as const,
    badgeClass: 'stage-L2' as const,
    title: `${g.frontendTerm} ↔ ${g.backendTerm}`,
    subtitle: g.explanation,
    to: { path: '/guide', query: { tab: 'glossary' } },
  })),
  ...projectFiles.map(f => ({
    id: `f-${f.id}`,
    kind: '源码' as const,
    badgeClass: 'stage-L3' as const,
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
  ...externalResources.map(r => ({
    id: `ext-${r.id}`,
    kind: '名站' as const,
    badgeClass: 'stage-L1' as const,
    title: `🌐 ${r.title}`,
    subtitle: `${r.badge} · ${r.description}`,
    to: { path: '/guide', query: { tab: 'resources' } },
  })),
])

const results = computed(() => {
  const term = query.value.trim().toLowerCase()
  const list = term
    ? allItems.value.filter(item =>
        `${item.kind} ${item.title} ${item.subtitle}`.toLowerCase().includes(term),
      )
    : allItems.value.slice(0, 12)
  return list.slice(0, 18)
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
  { immediate: true },
)

watch(results, () => {
  activeIdx.value = 0
})

function selectItem(item: SearchResult) {
  const pendingNavigation = Promise.resolve(router.push(item.to)).catch(() => undefined)
  emit('close', pendingNavigation)
}

function getFocusableElements(): HTMLElement[] {
  if (!modalRef.value) return []
  return Array.from(modalRef.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.getAttribute('aria-hidden') === 'true' || el.closest('[aria-hidden="true"]')) return false
    if (el.hasAttribute('inert') || el.closest('[inert]')) return false
    const style = window.getComputedStyle(el)
    return style.display !== 'none' && style.visibility !== 'hidden'
  })
}

function syncActiveResult(moveFocus: boolean) {
  const items = resultsRef.value?.querySelectorAll<HTMLButtonElement>('button.search-item')
  const activeEl = items?.[activeIdx.value]
  if (!activeEl) return
  if (moveFocus) {
    activeEl.focus()
  }
  if (typeof activeEl.scrollIntoView === 'function') {
    activeEl.scrollIntoView({ block: 'nearest' })
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (!props.open) return

  if (e.key === 'Escape') {
    e.preventDefault()
    emit('close')
    return
  }

  if (e.key === 'Tab') {
    const focusables = getFocusableElements()
    if (!focusables.length) {
      e.preventDefault()
      return
    }
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null

    if (!active || !modalRef.value?.contains(active)) {
      e.preventDefault()
      ;(e.shiftKey ? last : first).focus()
      return
    }
    if (e.shiftKey && active === first) {
      e.preventDefault()
      last.focus()
      return
    }
    if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
      return
    }
    return
  }

  const target = (e.target instanceof HTMLElement ? e.target : document.activeElement) as HTMLElement | null
  const inInput = target === inputRef.value
  const focusedResultBtn = target?.closest<HTMLButtonElement>('button.search-item') ?? null
  const inResults = Boolean(focusedResultBtn && resultsRef.value?.contains(focusedResultBtn))
  if (!inInput && !inResults) return

  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    if (!results.value.length) return
    e.preventDefault()
    const delta = e.key === 'ArrowDown' ? 1 : -1
    let baseIdx = activeIdx.value
    if (inResults && focusedResultBtn && resultsRef.value) {
      const items = Array.from(resultsRef.value.querySelectorAll<HTMLButtonElement>('button.search-item'))
      const domIdx = items.indexOf(focusedResultBtn)
      if (domIdx >= 0) baseIdx = domIdx
    }
    activeIdx.value = (baseIdx + delta + results.value.length) % results.value.length
    syncActiveResult(inResults)
  } else if (inInput && e.key === 'Enter' && !e.isComposing && results.value[activeIdx.value]) {
    e.preventDefault()
    selectItem(results.value[activeIdx.value])
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="search-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="全站快速检索"
      @click.self="emit('close')"
    >
      <div ref="modalRef" class="search-modal">
        <div class="search-input-row">
          <input
            ref="inputRef"
            v-model="query"
            type="search"
            :placeholder="`搜课程、一行速查、工程化、${syntaxTopics.length}张语法卡或真实源码（如 pom.xml / Stream / ref / 乐观锁）`"
          >
          <button type="button" class="btn-ghost" @click="emit('close')">Esc</button>
        </div>

        <ul v-if="results.length" ref="resultsRef" class="search-results">
          <li v-for="(item, idx) in results" :key="item.id">
            <button
              type="button"
              class="search-item"
              :class="{ 'is-selected': idx === activeIdx }"
              @mouseenter="activeIdx = idx"
              @focus="activeIdx = idx"
              @click="selectItem(item)"
            >
              <span class="stage-badge" :class="item.badgeClass">{{ item.kind }}</span>
              <div class="search-item-text">
                <strong>{{ item.title }}</strong>
                <span>{{ item.subtitle }}</span>
              </div>
            </button>
          </li>
        </ul>
        <p v-else class="callout-note" style="margin: 0.75rem;">
          没有找到匹配内容，试试搜索「equals」、「pom.xml」、「ref」、「乐观锁」或「TaskController」。
        </p>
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
  padding-top: 9vh;
}

.search-modal {
  width: min(46rem, 94vw);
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
  max-height: 58vh;
  overflow-y: auto;
  overflow-x: hidden;
  display: grid;
  gap: 0.2rem;
}

.search-results li {
  min-width: 0;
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
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.search-item-text strong {
  font-size: 0.91rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.search-item-text span {
  font-size: 0.8rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
