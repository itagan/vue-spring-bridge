<script setup>
import { computed, ref } from 'vue'
const props = defineProps({
  labels: { type: Array, required: true },
  groupLabel: { type: String, default: '代码栏' },
  initialSide: { type: Number, default: 0 },
})
const selected = ref(null)
const side = computed(() => selected.value === null
  ? props.initialSide
  : Math.max(0, props.labels.indexOf(selected.value)))
</script>

<template>
  <div class="code-switch choices" role="group" :aria-label="groupLabel">
    <button v-for="(label, index) in labels" :key="label" :aria-pressed="side === index" @click="selected = label">{{ label }}</button>
  </div>
  <div class="comparison switchable" :class="{ 'show-second': side === 1 }"><slot /></div>
</template>
