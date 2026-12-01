<script setup lang="ts">
import { useStage } from '../utils/chart'

// Faint, falling BPB-style curve behind the cover title.
const { entered } = useStage()
const d = 'M 300 70 C 420 250, 520 330, 660 372 S 880 418, 1010 424'
</script>

<template>
  <div class="ch cover-curve" :class="{ 'ch-reset': !entered }" aria-hidden="true">
    <svg viewBox="0 0 980 551" preserveAspectRatio="none">
      <path
        :d="d" pathLength="1" class="draw" :class="{ on: entered }" style="--dur: 2.6s"
        fill="none" stroke="#4285f4" stroke-width="3" stroke-linecap="round" stroke-opacity="0.2"
      />
      <line x1="300" x2="1000" y1="300" y2="300" stroke="#ea4335" stroke-width="1.5" stroke-dasharray="5 5" class="fade" :style="{ opacity: entered ? 0.18 : 0, '--delay': '1s' }" />
    </svg>
  </div>
</template>

<style scoped>
.cover-curve {
  position: absolute;
  z-index: -1;
  inset: 0;
}

.cover-curve svg {
  width: 100%;
  height: 100%;
}
</style>
