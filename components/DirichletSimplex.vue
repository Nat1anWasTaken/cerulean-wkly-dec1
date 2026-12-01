<script setup lang="ts">
import { C, gamma, mulberry32, useStage } from '../utils/chart'

// Illustration only: Dirichlet(α · p) samples on a 3-source simplex.
const prior = [0.55, 0.25, 0.2]
const labels = ['web', 'code', '學術']
const panels = [
  { alpha: 5, title: 'α 大：聚在 prior 附近' },
  { alpha: 0.25, title: 'α 小：推到邊角' },
]

const S = 230
const A: [number, number] = [S / 2, 14]
const B: [number, number] = [10, S - 20]
const Cc: [number, number] = [S - 10, S - 20]

function samples(alpha: number, seed: number) {
  const rand = mulberry32(seed)
  return Array.from({ length: 90 }, () => {
    const g = prior.map(p => gamma(rand, alpha * p * 3))
    const sum = g.reduce((a, b) => a + b, 0)
    const w = g.map(v => v / sum)
    return [w[0] * A[0] + w[1] * B[0] + w[2] * Cc[0], w[0] * A[1] + w[1] * B[1] + w[2] * Cc[1]]
  })
}
const data = panels.map((p, i) => samples(p.alpha, 7 + i))
const priorXY = [prior[0] * A[0] + prior[1] * B[0] + prior[2] * Cc[0], prior[0] * A[1] + prior[1] * B[1] + prior[2] * Cc[1]]

const { entered, at } = useStage()
</script>

<template>
  <div class="ch simplex" :class="{ 'ch-reset': !entered }">
    <div v-for="(p, k) in panels" :key="p.alpha" class="simplex-panel">
      <svg :viewBox="`0 0 ${S} ${S}`">
        <polygon :points="[A, B, Cc].map(v => v.join(',')).join(' ')" fill="#f8f9fa" stroke="#dadce0" stroke-width="1.5" />
        <text :x="A[0]" :y="A[1] - 2" text-anchor="middle" class="mut" style="font-size: 12px">{{ labels[0] }}</text>
        <text :x="B[0]" :y="B[1] + 16" class="mut" style="font-size: 12px">{{ labels[1] }}</text>
        <text :x="Cc[0]" :y="Cc[1] + 16" text-anchor="end" class="mut" style="font-size: 12px">{{ labels[2] }}</text>
        <circle
          v-for="(pt, i) in data[k]" :key="i" :cx="pt[0]" :cy="pt[1]" r="3" :fill="C.blue"
          class="pop" :style="{ opacity: at(0) ? 0.7 : 0, transform: `scale(${at(0) ? 1 : 0})`, '--delay': `${0.3 + i * 0.012 + k * 0.4}s` }"
        />
        <text :x="priorXY[0]" :y="priorXY[1] + 5" text-anchor="middle" :fill="C.yellow" style="font-size: 16px">★</text>
      </svg>
      <div class="simplex-cap">{{ p.title }}</div>
    </div>
  </div>
</template>

<style scoped>
.simplex {
  display: flex;
  gap: 1.5rem;
}

.simplex-panel {
  width: 13rem;
}

.simplex-cap {
  color: var(--google-muted);
  font-size: 14px;
  text-align: center;
}
</style>
