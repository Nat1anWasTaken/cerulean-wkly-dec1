<script setup lang="ts">
import { useStage } from '../utils/chart'

// The other team's batch size next to ours, drawn to scale (1 : 8).
const { entered, at } = useStage()
</script>

<template>
  <div class="ch bc" :class="{ 'ch-reset': !entered }">
    <div class="bc-row">
      <span class="bc-who">別組</span>
      <div class="bc-bar other" :style="{ transform: `scaleX(${at(0) ? 1 : 0})` }" />
      <b class="bc-num" :class="{ mark: at(1) }">0.5M</b>
    </div>
    <div class="bc-row">
      <span class="bc-who">我們</span>
      <div class="bc-bar ours" :style="{ transform: `scaleX(${at(0) ? 1 : 0})`, '--delay': '0.15s' }" />
      <b class="bc-num" :class="{ mark: at(1) }">4M</b>
    </div>
    <div class="bc-cap">global batch (tokens)</div>
  </div>
</template>

<style scoped>
.bc {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.bc-row {
  display: grid;
  grid-template-columns: 3rem 1fr 5rem;
  gap: 0.8rem;
  align-items: center;
}

.bc-who {
  color: var(--google-muted);
  font-size: 16px;
  font-weight: 600;
}

.bc-bar {
  height: 1.6rem;
  border-radius: 0.4rem;
  transform-origin: left;
  transition: transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) var(--delay, 0s);
}

.bc-bar.other {
  width: 12.5%;
  background: var(--google-green);
}

.bc-bar.ours {
  width: 100%;
  background: var(--google-blue);
}

.bc-num {
  font-size: 26px;
  font-weight: 700;
  transition: color 0.4s ease;
}

.bc-num.mark {
  color: var(--google-red);
}

.bc-cap {
  color: var(--google-muted);
  font-size: 13px;
  text-align: right;
}
</style>
