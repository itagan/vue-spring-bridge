<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { cheatCategories, cheatRows } from '@/data/cheatsheetData'
import { syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import type { CheatRow } from '@/types/learning'

const route = useRoute()
const router = useRouter()
const learning = useLearningStore()

const initialCat =
  typeof route.query.cat === 'string' && (cheatCategories as readonly string[]).includes(route.query.cat)
    ? route.query.cat
    : '全部'
const activeCat = ref<string>(initialCat)
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const highlightRowId = computed(() => (typeof route.query.row === 'string' ? route.query.row : ''))
const copiedKey = ref('')

watch(
  () => [route.query.q, route.query.cat] as const,
  ([qVal, catVal]) => {
    const nextQ = typeof qVal === 'string' ? qVal : ''
    if (nextQ !== query.value) query.value = nextQ
    const nextCat =
      typeof catVal === 'string' && (cheatCategories as readonly string[]).includes(catVal)
        ? catVal
        : '全部'
    if (nextCat !== activeCat.value) activeCat.value = nextCat
  },
)

watch([query, activeCat], ([qVal, catVal]) => {
  const nextQuery: Record<string, string> = {}
  if (catVal && catVal !== '全部') nextQuery.cat = catVal
  if (qVal.trim()) nextQuery.q = qVal.trim()
  if (highlightRowId.value) nextQuery.row = highlightRowId.value
  router.replace({ query: nextQuery })
})

const topicIdByTitle = computed(() => {
  const map = new Map<string, string>()
  for (const t of syntaxTopics) {
    map.set(t.title, t.id)
  }
  return map
})

function resolveCheatTopicId(row: CheatRow): string | undefined {
  if (row.topicId) return row.topicId
  return row.topic ? topicIdByTitle.value.get(row.topic) : undefined
}

const onlyStarred = ref(false)
const starredCheatCount = computed(
  () => cheatRows.filter(r => learning.isBookmarked(r.id)).length,
)

const filteredRows = computed(() => {
  const term = query.value.trim().toLowerCase()
  return cheatRows.filter(row => {
    const matchStar = !onlyStarred.value || learning.isBookmarked(row.id)
    const matchCat = activeCat.value === '全部' || row.category === activeCat.value
    const matchTerm =
      !term ||
      `${row.category} ${row.concept} ${row.ts} ${row.java} ${row.note ?? ''}`
        .toLowerCase()
        .includes(term)
    return matchStar && matchCat && matchTerm
  })
})

async function copySnippet(key: string, text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 1400)
  } catch {
    copiedKey.value = ''
  }
}

function formatDualPair(row: CheatRow): string {
  const first = learning.isVueFirst
    ? `// [Vue / TS] ${row.concept}\n${row.ts}`
    : `// [Java / Spring] ${row.concept}\n${row.java}`
  const second = learning.isVueFirst
    ? `// [Java / Spring 等价]\n${row.java}`
    : `// [Vue / TS 等价]\n${row.ts}`
  return `${first}\n${second}`
}
</script>

<template>
  <section class="card" aria-label="一行式跨端语法与工程速查表">
    <div class="section-header">
      <div>
        <h2>一行式语法与写法速查表（{{ filteredRows.length }} / {{ cheatRows.length }} 条）</h2>
        <p>
          不想翻长篇教程？直接搜你熟悉的写法（如 <code>filter</code>、<code>===</code>、<code>Optional</code>、<code>JWT</code>），URL 自动同步过滤词方便分享。
        </p>
      </div>
      <div class="subview-switch" role="navigation" aria-label="语法查阅模式切换">
        <RouterLink to="/cheatsheet" class="subview-pill is-active">⚡ 一行速查</RouterLink>
        <RouterLink to="/syntax" class="subview-pill">🗂 {{ syntaxTopics.length }} 张语法卡</RouterLink>
        <RouterLink to="/contract" class="subview-pill">🔄 JSON 契约推导</RouterLink>
      </div>
    </div>

    <div class="cheat-toolbar">
      <div class="cheat-search-row">
        <input
          v-model="query"
          type="search"
          class="cheat-search"
          placeholder="输入关键词即时过滤：如 map / record / 判空 / BigDecimal / ref / JWT..."
          aria-label="过滤速查表"
        >
        <button
          v-if="query || activeCat !== '全部'"
          type="button"
          class="btn-ghost"
          @click="query = ''; activeCat = '全部'"
        >
          清空过滤
        </button>
      </div>
      <div class="pill-group" role="tablist" aria-label="速查分类筛选">
        <button
          v-for="cat in cheatCategories"
          :key="cat"
          type="button"
          class="cat-chip"
          :aria-pressed="activeCat === cat && !onlyStarred"
          @click="activeCat = cat; onlyStarred = false"
        >
          {{ cat }}
        </button>
        <button
          type="button"
          class="cat-chip"
          :aria-pressed="onlyStarred"
          @click="onlyStarred = !onlyStarred"
        >
          ★ 收藏 ({{ starredCheatCount }})
        </button>
      </div>
    </div>

    <div v-if="filteredRows.length" class="table-scroll">
      <table class="compare-table cheat-table">
        <thead>
          <tr>
            <th class="col-w-concept">场景 / 概念</th>
            <th class="col-w-code">{{ learning.isVueFirst ? 'TypeScript / Vue（已知）' : 'Java 17 / Spring（已知）' }}</th>
            <th class="col-w-code">{{ learning.isVueFirst ? 'Java 17 / Spring（等价）' : 'TypeScript / Vue（等价）' }}</th>
            <th class="col-w-note">差异与防坑提示</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in filteredRows"
            :id="row.id"
            :key="row.id"
            :class="{ 'is-highlighted-row': highlightRowId === row.id }"
          >
            <td class="cheat-concept-col">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="cat-mini-tag">{{ row.category }}</span>
                <button
                  type="button"
                  class="star-icon-btn"
                  :aria-pressed="learning.isBookmarked(row.id)"
                  :title="learning.isBookmarked(row.id) ? '取消收藏' : '加入收藏'"
                  @click="learning.toggleBookmark(row.id)"
                >
                  {{ learning.isBookmarked(row.id) ? '★' : '☆' }}
                </button>
              </div>
              <strong>{{ row.concept }}</strong>
              <button
                type="button"
                class="dual-copy-link"
                title="同时复制两侧对照代码，方便粘贴到笔记"
                @click="copySnippet(row.id + '-dual', formatDualPair(row))"
              >
                {{ copiedKey === row.id + '-dual' ? '✓ 已复制双侧' : '⇄ 复制双侧对照' }}
              </button>
            </td>

            <td class="cheat-code-col">
              <div class="inline-code-cell">
                <code>{{ learning.isVueFirst ? row.ts : row.java }}</code>
                <button
                  type="button"
                  class="mini-copy-btn"
                  title="复制代码"
                  @click="copySnippet(row.id + '-left', learning.isVueFirst ? row.ts : row.java)"
                >
                  {{ copiedKey === row.id + '-left' ? '✓' : '复制' }}
                </button>
              </div>
            </td>

            <td class="cheat-code-col target-code-col">
              <div class="inline-code-cell">
                <code>{{ learning.isVueFirst ? row.java : row.ts }}</code>
                <button
                  type="button"
                  class="mini-copy-btn"
                  title="复制代码"
                  @click="copySnippet(row.id + '-right', learning.isVueFirst ? row.java : row.ts)"
                >
                  {{ copiedKey === row.id + '-right' ? '✓' : '复制' }}
                </button>
              </div>
            </td>

            <td class="cheat-note-col">
              <span>{{ row.note }}</span>
              <RouterLink
                v-if="resolveCheatTopicId(row)"
                class="detail-jump"
                :to="{ path: '/syntax', query: { topic: resolveCheatTopicId(row) } }"
              >
                详解 →
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-else class="callout-note" role="status">
      没有匹配的速查条目，试试清空分类或搜索「Stream」、「equals」、「record」。
    </p>
  </section>
</template>

<style scoped>
.cheat-toolbar {
  display: grid;
  gap: 0.7rem;
  margin-bottom: 1rem;
}

.cheat-search-row {
  display: flex;
  gap: 0.5rem;
}

.cheat-search {
  flex: 1;
  padding: 0.6rem 0.85rem;
  font-size: 0.94rem;
}

.cat-chip {
  padding: 0.34rem 0.72rem;
  font-size: 0.83rem;
  border-radius: 999px;
}

.cheat-table {
  table-layout: fixed;
  min-width: 54rem;
}

.col-w-concept {
  width: 17%;
}

.col-w-code {
  width: 30%;
}

.col-w-note {
  width: 23%;
}

.cheat-table td {
  vertical-align: middle;
}

.is-highlighted-row {
  background: color-mix(in srgb, var(--green-soft) 55%, transparent);
}

.cheat-concept-col strong {
  display: block;
  font-size: 0.88rem;
}

.cat-mini-tag {
  display: inline-block;
  font-size: 0.7rem;
  color: var(--muted);
}

.dual-copy-link {
  margin-top: 0.28rem;
  padding: 0.14rem 0.45rem;
  font-size: 0.72rem;
  border-radius: 5px;
  color: var(--muted);
}

.star-icon-btn {
  border: none;
  padding: 0.05rem 0.3rem;
  font-size: 0.9rem;
  color: var(--muted);
}

.star-icon-btn[aria-pressed="true"] {
  background: transparent;
  color: var(--green);
}

.target-code-col {
  background: color-mix(in srgb, var(--green-soft) 24%, transparent);
}

.inline-code-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  padding: 0.38rem 0.52rem;
  border-radius: 7px;
  background: var(--code-bg);
  color: var(--code-ink);
  border: 1px solid var(--code-border);
  min-width: 0;
}

.inline-code-cell code {
  font-size: 0.8rem;
  line-height: 1.45;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  min-width: 0;
}

.mini-copy-btn {
  padding: 0.14rem 0.42rem;
  font-size: 0.72rem;
  border-color: #364940;
  color: #cfe3d8;
  flex-shrink: 0;
}

.cheat-note-col {
  font-size: 0.84rem;
  color: var(--muted);
}

.detail-jump {
  display: inline-block;
  margin-left: 0.35rem;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}
</style>
