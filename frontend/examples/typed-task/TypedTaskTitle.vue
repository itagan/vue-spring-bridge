<script setup lang="ts">
import { computed, ref } from 'vue'
import { cleanTitle } from './titles'

const props = defineProps<{ initialTitle: string }>()
const emit = defineEmits<{ save: [title: string] }>()
const draft = ref(props.initialTitle)
const normalized = computed(() => cleanTitle(draft.value))
</script>

<template>
  <form @submit.prevent="normalized && emit('save', normalized)">
    <label>任务标题 <input v-model="draft"></label>
    <button :disabled="!normalized">保存</button>
  </form>
</template>
