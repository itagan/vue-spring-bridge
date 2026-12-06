<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useLearningStore } from '@/stores/useLearningStore'
import type { LearningDirection, LearningStageFilter } from '@/types/learning'
import GlobalSearchModal from '@/components/GlobalSearchModal.vue'

const learning = useLearningStore()
const searchOpen = ref(false)

const navItems = [
  { to: '/start', label: '起步工作台' },
  { to: '/compare', label: '技术栈对比' },
  { to: '/syntax', label: '语法速查' },
  { to: '/guide', label: '源码对照' },
  { to: '/lab', label: '链路实验室' },
]

function onGlobalShortcut(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchOpen.value = !searchOpen.value
  }
}

onMounted(() => window.addEventListener('keydown', onGlobalShortcut))
onUnmounted(() => window.removeEventListener('keydown', onGlobalShortcut))
</script>

<template>
  <a
    class="skip-link"
    href="#main-content"
    @click.prevent="($event.currentTarget as HTMLElement).ownerDocument.getElementById('main-content')?.focus()"
  >
    跳到正文
  </a>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand-group">
        <div class="brand-mark" aria-hidden="true">⇄</div>
        <div>
          <h1 class="brand-title">双向代码课</h1>
          <div class="brand-sub">Vue 3 + TS × Java 17 + Spring Boot</div>
        </div>
      </div>

      <nav class="main-nav" aria-label="主工作区">
        <RouterLink v-for="item in navItems" :key="item.to" :to="item.to" class="nav-link">
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="toolbar-controls">
        <button
          type="button"
          style="padding: 0.36rem 0.65rem; font-size: 0.84rem;"
          title="全站快速检索 (Ctrl/Cmd + K)"
          @click="searchOpen = true"
        >
          速查 ⌘K
        </button>
        <span class="progress-pill" title="已掌握专题或通过自测的数量">
          进度 <strong>{{ learning.totalCompletedCount }}</strong> 项
        </span>
        <select
          :value="learning.stageFilter"
          aria-label="学习阶段"
          style="padding: 0.36rem 0.55rem; font-size: 0.86rem;"
          @change="learning.setStageFilter(($event.target as HTMLSelectElement).value as LearningStageFilter)"
        >
          <option value="all">全部阶段 (L1-L3)</option>
          <option value="L1">L1 入门过渡</option>
          <option value="L2">L2 业务进阶</option>
          <option value="L3">L3 架构实战</option>
        </select>
        <select
          :value="learning.direction"
          aria-label="学习视角"
          style="padding: 0.36rem 0.55rem; font-size: 0.86rem;"
          @change="learning.setDirection(($event.target as HTMLSelectElement).value as LearningDirection)"
        >
          <option value="vue-to-java">Vue → Java</option>
          <option value="java-to-vue">Java → Vue</option>
        </select>
        <button
          type="button"
          style="padding: 0.36rem 0.65rem; font-size: 0.86rem;"
          :aria-pressed="learning.theme === 'dark'"
          @click="learning.toggleTheme()"
        >
          {{ learning.theme === 'dark' ? '浅色' : '深色' }}
        </button>
      </div>
    </div>
  </header>

  <main id="main-content" class="workbench-main" tabindex="-1">
    <RouterView />
  </main>

  <GlobalSearchModal :open="searchOpen" @close="searchOpen = false" />
</template>
