<script setup lang="ts">
import { computed } from 'vue'
import { MIXES, RECIPES } from '../utils/chart'

// Coloured label for a recipe or mixture. The same id carries the same
// view-transition-name on every slide, so the label moves between slides.
const props = withDefaults(defineProps<{ id: string, kind?: 'recipe' | 'mix', vt?: boolean }>(), { kind: 'recipe', vt: true })
const item = computed(() => (props.kind === 'mix' ? MIXES : RECIPES)[props.id])
</script>

<template>
  <span class="rchip" :style="{ '--c': item.color, viewTransitionName: props.vt ? `${props.kind}-${props.id}` : undefined }">
    <i />{{ item.label }}
  </span>
</template>

<style scoped>
.rchip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.12rem 0.6rem 0.12rem 0.45rem;
  border: 1.5px solid color-mix(in srgb, var(--c) 45%, white);
  border-radius: 99px;
  background: white;
  color: var(--google-ink);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
  white-space: nowrap;
}

.rchip i {
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 99px;
  background: var(--c);
}
</style>
