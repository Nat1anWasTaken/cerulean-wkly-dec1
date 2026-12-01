<script setup lang="ts">
import { ref } from 'vue'
import { resolveAssetUrl } from '../theme/layoutHelper'

// An image that shows a dashed "drop the file here" box until the file exists.
const props = withDefaults(defineProps<{
  src: string
  hint?: string
  height?: string
}>(), { height: '20rem' })

const missing = ref(false)
</script>

<template>
  <div class="image-slot" :style="{ height: props.height }">
    <img v-if="!missing" :src="resolveAssetUrl(props.src)" alt="" @error="missing = true">
    <div v-else class="image-slot-empty">
      <b>{{ props.hint || '待補圖片' }}</b>
      <code>public{{ props.src }}</code>
    </div>
  </div>
</template>

<style scoped>
.image-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.image-slot img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 0.6rem;
  object-fit: contain;
}

.image-slot-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  width: 100%;
  height: 100%;
  border: 2px dashed var(--google-border);
  border-radius: 1rem;
  background: var(--google-surface);
  color: var(--google-muted);
  font-size: 18px;
}

.image-slot-empty code {
  font-size: 13px;
}
</style>
