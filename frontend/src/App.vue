<script setup lang="ts">
import { defineAsyncComponent, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useLearningStore } from '@/stores/useLearningStore'

const GlobalSearchModal = defineAsyncComponent(() => import('@/components/GlobalSearchModal.vue'))
const ShortcutHelpModal = defineAsyncComponent(() => import('@/components/ShortcutHelpModal.vue'))

const route = useRoute()
const learning = useLearningStore()
const searchOpen = ref(false)
const shortcutOpen = ref(false)
const searchTriggerRef = ref<HTMLButtonElement | null>(null)
let lastFocusedBeforeModal: HTMLElement | null = null

interface NavEntry {
  to: string
  label: string
  tag: string
  matches: string[]
}

const navItems: NavEntry[] = [
  { to: '/start', label: '首页', tag: '始', matches: ['/start'] },
  { to: '/learn', label: '课程', tag: '学', matches: ['/learn'] },
  { to: '/cheatsheet', label: '速查', tag: '查', matches: ['/cheatsheet', '/syntax', '/contract'] },
  { to: '/engineering', label: '工程', tag: '看', matches: ['/engineering', '/compare'] },
  { to: '/guide', label: '源码', tag: '看', matches: ['/guide'] },
  { to: '/lab', label: '实验', tag: '练', matches: ['/lab', '/playground', '/quiz'] },
]

function isNavActive(item: NavEntry): boolean {
  return item.matches.some(prefix => route.path === prefix || route.path.startsWith(`${prefix}/`))
}

function isUsableFocusTarget(el: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected) return false
  if (el === document.body || el === document.documentElement) return false
  if ('disabled' in el && Boolean((el as HTMLButtonElement).disabled)) return false
  if (el.getAttribute('aria-hidden') === 'true' || el.closest('[aria-hidden="true"]')) return false
  if (el.hasAttribute('inert') || el.closest('[inert]')) return false
  let cur: HTMLElement | null = el
  while (cur && cur !== document.body) {
    const style = window.getComputedStyle(cur)
    if (style.display === 'none' || style.visibility === 'hidden') return false
    cur = cur.parentElement
  }
  return true
}

function captureFocusBeforeModal() {
  if (searchOpen.value || shortcutOpen.value) return
  lastFocusedBeforeModal = document.activeElement instanceof HTMLElement ? document.activeElement : null
}

function restoreFocus(targetToRestore: HTMLElement | null) {
  if (searchOpen.value || shortcutOpen.value) return
  if (isUsableFocusTarget(targetToRestore)) {
    targetToRestore.focus()
    if (document.activeElement === targetToRestore) return
  }
  searchTriggerRef.value?.focus()
}

function openSearch() {
  if (searchOpen.value) return
  captureFocusBeforeModal()
  shortcutOpen.value = false
  searchOpen.value = true
}

async function closeSearch(pendingNavigation?: Promise<unknown>) {
  if (!searchOpen.value) return
  const targetToRestore = lastFocusedBeforeModal
  lastFocusedBeforeModal = null
  searchOpen.value = false
  if (pendingNavigation) {
    await pendingNavigation.catch(() => undefined)
  }
  await nextTick()
  restoreFocus(targetToRestore)
}

function openShortcutHelp() {
  if (shortcutOpen.value || searchOpen.value) return
  captureFocusBeforeModal()
  shortcutOpen.value = true
}

async function closeShortcutHelp() {
  if (!shortcutOpen.value) return
  const targetToRestore = lastFocusedBeforeModal
  lastFocusedBeforeModal = null
  shortcutOpen.value = false
  await nextTick()
  restoreFocus(targetToRestore)
}

function onGlobalShortcut(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (searchOpen.value) {
      void closeSearch()
    } else {
      openSearch()
    }
    return
  }
  const tag = (e.target as HTMLElement | null)?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) {
    return
  }
  if (e.key === '?') {
    if (searchOpen.value) return
    e.preventDefault()
    if (shortcutOpen.value) {
      void closeShortcutHelp()
    } else {
      openShortcutHelp()
    }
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
      <RouterLink to="/start" class="brand-group" aria-label="返回双向代码课首页">
        <div class="brand-mark" aria-hidden="true">⇄</div>
        <div>
          <span class="brand-title">双向代码课</span>
          <div class="brand-sub">Vue 3 × Spring Boot</div>
        </div>
      </RouterLink>

      <nav class="main-nav" aria-label="主工作区导航">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          :class="{ 'is-route-active': isNavActive(item) }"
        >
          <span class="nav-mode-dot" aria-hidden="true">{{ item.tag }}</span>
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="toolbar-controls">
        <div class="dir-segmented" role="group" aria-label="切换学习方向">
          <button
            type="button"
            class="dir-seg-btn"
            :aria-pressed="learning.direction === 'vue-to-java'"
            title="我熟悉前端 Vue/TS，正在学 Java/Spring 后端（熟悉语言在左）"
            @click="learning.setDirection('vue-to-java')"
          >
            前端 → 后端
          </button>
          <button
            type="button"
            class="dir-seg-btn"
            :aria-pressed="learning.direction === 'java-to-vue'"
            title="我熟悉后端 Java/Spring，正在学 Vue 3/TS 前端（熟悉语言在左）"
            @click="learning.setDirection('java-to-vue')"
          >
            后端 → 前端
          </button>
        </div>

        <button
          ref="searchTriggerRef"
          type="button"
          class="toolbar-btn search-trigger-btn"
          title="全站快速检索课程、速查、语法、工程与源码 (Ctrl/Cmd + K)"
          @click="openSearch"
        >
          <span>搜索</span>
          <kbd class="kbd-badge">⌘K</kbd>
        </button>

        <RouterLink
          to="/learn"
          class="progress-pill"
          :title="`当前方向课程完成 ${learning.trackProgress.done}/${learning.trackProgress.total}，累计掌握 ${learning.totalCompletedCount} 项`"
        >
          进度 <strong>{{ learning.trackProgress.done }}/{{ learning.trackProgress.total }}</strong>
        </RouterLink>

        <button
          type="button"
          class="toolbar-btn"
          :aria-pressed="learning.theme === 'dark'"
          :title="learning.theme === 'dark' ? '切换为暖白浅色主题' : '切换为护眼深色主题'"
          @click="learning.toggleTheme()"
        >
          {{ learning.theme === 'dark' ? '☀️' : '🌙' }}
        </button>
      </div>
    </div>
  </header>

  <main id="main-content" class="workbench-main" tabindex="-1">
    <RouterView />
  </main>

  <nav class="mobile-bottom-nav" aria-label="移动端快捷导航">
    <RouterLink
      v-for="item in navItems"
      :key="'mob-' + item.to"
      :to="item.to"
      class="mobile-tab-link"
      :class="{ 'is-route-active': isNavActive(item) }"
    >
      <span class="mobile-tab-tag" aria-hidden="true">{{ item.tag }}</span>
      <span class="mobile-tab-label">{{ item.label }}</span>
    </RouterLink>
  </nav>

  <GlobalSearchModal v-if="searchOpen" :open="searchOpen" @close="closeSearch" />
  <ShortcutHelpModal v-if="shortcutOpen" :open="shortcutOpen" @close="closeShortcutHelp" />
</template>
