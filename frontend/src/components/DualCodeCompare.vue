<script setup lang="ts">
import { computed } from 'vue'
import { useLearningStore } from '@/stores/useLearningStore'

const learning = useLearningStore()

const order = computed(() =>
  learning.isVueFirst ? (['vue', 'spring'] as const) : (['spring', 'vue'] as const),
)
</script>

<template>
  <div class="dual-grid">
    <div v-for="side in order" :key="side" class="dual-col">
      <slot :name="side" />
    </div>
  </div>
</template>
