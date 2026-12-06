<script setup lang="ts">
import { computed, ref } from 'vue'
import { cheatCategories, cheatRows } from '@/data/cheatsheetData'
import { syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'

const learning = useLearningStore()
const activeCat = ref<string>('全部')
const query = ref('')
const copiedKey = ref('')

const topicIdByTitle = computed(() => {
  const map = new Map<string, string>()
  for (const t of syntaxTopics) {
    map.set(t.title, t.id)
  }
  return map
})

const filteredRows = computed(() => {
  const term = query.value.trim().toLowerCase()
  return cheatRows.filter(row => {
    const matchCat = activeCat.value === '全部' || row.category === activeCat.value
    const matchTerm =
      !term ||
      `${row.category} ${row.concept} ${row.ts} ${row.java} ${row.note ?? ''}`
        .toLowerCase()
        .includes(term)
    return matchCat && matchTerm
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
</script>

<template>
  <section class="card" aria-label="一行式跨端语法与工程速查表">
    <div class="section-header">
      <div>
        <h2>一行式语法与写法速查表（{{ filteredRows.length }} / {{ cheatRows.length }} 条）</h2>
        <p>
          不想翻长篇教程？直接搜你熟悉的写法（如 <code>filter</code>、<code>===</code>、<code>Optional</code>、<code>@Valid</code>），一秒定位对岸等价代码。
        </p>
      </div>
      <div class="subview-switch" role="navigation" aria-label="语法查阅模式切换">
        <RouterLink to="/cheatsheet" class="subview-pill is-active">⚡ 一行速查表</RouterLink>
        <RouterLink to="/syntax" class="subview-pill">🗂 58 张详解语法卡</RouterLink>
      </div>
    </div>

    <div class="cheat-toolbar">
      <input
        v-model="query"
        type="search"
        class="cheat-search"
        placeholder="输入关键词即时过滤：如 map / record / 判空 / BigDecimal / ref / @Transactional..."
        aria-label="过滤速查表"
      >
      <div class="pill-group" role="tablist" aria-label="速查分类筛选">
        <button
          v-for="cat in cheatCategories"
          :key="cat"
          type="button"
          class="cat-chip"
          :aria-pressed="activeCat === cat"
          @click="activeCat = cat"
        >
          {{ cat }}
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
          <tr v-for="row in filteredRows" :key="row.id">
            <td class="cheat-concept-col">
              <span class="cat-mini-tag">{{ row.category }}</span>
              <strong>{{ row.concept }}</strong>
            </td>

            <td class="cheat-code-col">
              <div class="inline-code-cell">
                <code>{{ learning.isVueFirst ? row.ts : row.java }}</code>
                <button
                  type="button"
                  class="mini-copy-btn"
                  :title="'复制代码'"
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
                  :title="'复制代码'"
                  @click="copySnippet(row.id + '-right', learning.isVueFirst ? row.java : row.ts)"
                >
                  {{ copiedKey === row.id + '-right' ? '✓' : '复制' }}
                </button>
              </div>
            </td>

            <td class="cheat-note-col">
              <span>{{ row.note }}</span>
              <RouterLink
                v-if="row.topic && topicIdByTitle.get(row.topic)"
                class="detail-jump"
                :to="{ path: '/syntax', query: { topic: topicIdByTitle.get(row.topic) } }"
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

.cheat-search {
  width: 100%;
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

.cheat-concept-col strong {
  display: block;
  font-size: 0.88rem;
}

.cat-mini-tag {
  display: inline-block;
  font-size: 0.7rem;
  color: var(--muted);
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
