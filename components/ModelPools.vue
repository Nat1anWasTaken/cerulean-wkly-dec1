<script setup lang="ts">
import { C, useStage } from '../utils/chart'

// Left: the original PreSelect pool (6 Llama models that differ in size).
// Right: our pool (16 models of 1–2B that differ in training data).
const llama = [9, 12, 15, 19, 24, 30]
const dataColors = [C.blue, C.red, C.yellow, C.green, C.purple, C.teal, '#ff6d01', '#9aa0a6']
const ours = Array.from({ length: 16 }, (_, i) => ({ x: (i % 8) * 46, y: Math.floor(i / 8) * 46, c: dataColors[i % 8] }))

const { entered, at } = useStage()
</script>

<template>
  <div class="ch pools" :class="{ 'ch-reset': !entered }">
    <div class="pool fade" :style="{ opacity: at(1) ? 0.4 : 1 }">
      <svg viewBox="0 0 330 110">
        <g v-for="(r, i) in llama" :key="i">
          <circle
            :cx="20 + llama.slice(0, i).reduce((a, b) => a + 2 * b + 8, 0) + r" cy="55" :r="r" :fill="C.blueLight" :stroke="C.blueDark" stroke-width="1.5"
            class="pop" :style="{ opacity: at(0) ? 1 : 0, transform: `scale(${at(0) ? 1 : 0.3})`, '--delay': `${i * 0.07}s` }"
          />
        </g>
      </svg>
      <div class="pool-cap"><b>原版</b>6 個 Llama · 差在<u>大小</u></div>
    </div>
    <div class="pool-arrow fade" :style="{ opacity: at(1) ? 1 : 0 }">→</div>
    <div class="pool fade" :style="{ opacity: at(1) ? 1 : 0 }">
      <svg viewBox="0 0 360 110">
        <circle
          v-for="(p, i) in ours" :key="i" :cx="22 + p.x" :cy="32 + p.y" r="15" :fill="p.c"
          class="pop" :style="{ opacity: at(1) ? 0.9 : 0, transform: `scale(${at(1) ? 1 : 0.3})`, '--delay': `${i * 0.04}s` }"
        />
      </svg>
      <div class="pool-cap"><b>我們</b>16 個 1–2B 模型 · 差在<u>資料</u></div>
    </div>
  </div>
</template>

<style scoped>
.pools {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 1.5rem;
  align-items: center;
}

.pool-cap {
  margin-top: 0.4rem;
  color: var(--google-muted);
  font-size: 16px;
  text-align: center;
}

.pool-cap b {
  margin-right: 0.5rem;
  color: var(--google-ink);
}

.pool-cap u {
  color: var(--google-blue-dark);
  font-weight: 600;
  text-decoration: none;
}

.pool-arrow {
  color: var(--google-gray);
  font-size: 28px;
}
</style>
