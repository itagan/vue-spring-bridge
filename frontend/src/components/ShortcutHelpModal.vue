<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const modalRef = ref<HTMLElement | null>(null)
const closeBtnRef = ref<HTMLButtonElement | null>(null)

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

const shortcuts = [
  { keys: '⌘K / Ctrl+K', desc: '唤出全站即时搜索（课程、速查、工程、语法卡、源码）' },
  { keys: '? (Shift + /)', desc: '打开或关闭本键盘快捷键面板' },
  { keys: '← / →', desc: '在「渐进课程」播放器中快速切换上一课 / 下一课' },
  { keys: '⌘Enter / Ctrl+Enter', desc: '在「在线代码沙盒」编辑器中立即运行 JS/TS 代码' },
  { keys: '↑ / ↓ / Enter', desc: '在搜索弹窗中上下选择结果并回车跳转' },
  { keys: 'Esc', desc: '关闭当前打开的搜索或快捷键弹窗' },
]

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      await nextTick()
      closeBtnRef.value?.focus()
    }
  },
  { immediate: true },
)

function getFocusableElements(): HTMLElement[] {
  if (!modalRef.value) return []
  return Array.from(modalRef.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.getAttribute('aria-hidden') === 'true' || el.closest('[aria-hidden="true"]')) return false
    if (el.hasAttribute('inert') || el.closest('[inert]')) return false
    const style = window.getComputedStyle(el)
    return style.display !== 'none' && style.visibility !== 'hidden'
  })
}

function onKey(e: KeyboardEvent) {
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
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="shortcut-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="键盘快捷键速查"
      @click.self="emit('close')"
    >
      <div ref="modalRef" class="shortcut-modal">
        <div class="shortcut-header">
          <strong>⌨️ 全站效率快捷键</strong>
          <button ref="closeBtnRef" type="button" class="btn-ghost" @click="emit('close')">Esc 关闭</button>
        </div>

        <ul class="shortcut-list">
          <li v-for="item in shortcuts" :key="item.keys" class="shortcut-row">
            <kbd class="kbd-badge">{{ item.keys }}</kbd>
            <span>{{ item.desc }}</span>
          </li>
        </ul>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.shortcut-backdrop {
  position: fixed;
  inset: 0;
  z-index: 92;
  background: rgba(15, 22, 19, 0.55);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 1rem;
}

.shortcut-modal {
  width: min(34rem, 94vw);
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: var(--shadow);
  padding: 1.1rem 1.25rem;
}

.shortcut-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.shortcut-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}

.shortcut-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.85rem;
  padding: 0.45rem 0.6rem;
  border-radius: 8px;
  background: var(--surface);
  font-size: 0.87rem;
}
</style>
