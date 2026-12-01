<script setup lang="ts">
import { computed, useId } from 'vue'
import { C, fnPath, linear, range, useStage } from '../utils/chart'

// dolma-v1_7-150m-30b: power law through step-700 (2.94B tokens → 1.2418)
// and the end of the run (30B → 1.04).
const curve = (t: number) => 0.9 + 0.517 * t ** -0.384
const cross = (0.35 / 0.517) ** (-1 / 0.384) // where curve = 1.25

const W = 860
const H = 360
const m = { l: 70, r: 40, t: 30, b: 46 }
const sx = linear(0, 30, m.l, W - m.r)
const sy = linear(1.0, 1.6, H - m.b, m.t)
const path = fnPath(curve, 0.25, 30, sx, sy, 200)

const { entered, at } = useStage()
const uid = useId()
const clipW = computed(() => (at(1) ? W : at(0) ? sx(cross) + 2 : m.l))
</script>

<template>
  <div class="ch" :class="{ 'ch-reset': !entered }" style="view-transition-name: curve-panel">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <defs>
        <clipPath :id="`${uid}-plot`"><rect :x="m.l" :y="m.t" :width="W - m.l - m.r" :height="H - m.t - m.b" /></clipPath>
        <clipPath :id="`${uid}-reveal`">
          <rect
            x="0" y="0" :width="clipW" :height="H"
            :style="{ transition: at(1) ? 'width 1.8s ease-in-out' : 'width 1.3s ease-out' }"
          />
        </clipPath>
      </defs>
      <g class="ax">
        <line :x1="m.l" :x2="m.l" :y1="m.t" :y2="H - m.b" />
        <line :x1="m.l" :x2="W - m.r" :y1="H - m.b" :y2="H - m.b" />
        <g v-for="v in range(1.0, 1.6, 0.1)" :key="v">
          <text :x="m.l - 10" :y="sy(v) + 4" text-anchor="end">{{ v.toFixed(1) }}</text>
        </g>
        <g v-for="v in range(0, 30, 5)" :key="v">
          <text :x="sx(v)" :y="H - m.b + 20" text-anchor="middle">{{ v }}</text>
        </g>
        <text :x="W - m.r" :y="H - 4" text-anchor="end">tokens (B)</text>
        <text :x="m.l - 40" :y="m.t - 16">BPB ↓</text>
      </g>

      <line :x1="m.l" :x2="W - m.r" :y1="sy(1.25)" :y2="sy(1.25)" :stroke="C.red" stroke-width="1.5" stroke-dasharray="6 4" />
      <text :x="W - m.r" :y="sy(1.25) - 8" text-anchor="end" :fill="C.red" style="font-weight: 600">1.25 門檻</text>

      <g :clip-path="`url(#${uid}-plot)`">
        <path :d="path" :clip-path="`url(#${uid}-reveal)`" fill="none" :stroke="C.blue" stroke-width="3.5" stroke-linecap="round" />
      </g>

      <g class="pop" :style="{ opacity: at(0) ? 1 : 0, transform: `scale(${at(0) ? 1 : 0})`, '--delay': at(1) ? '0s' : '1.2s' }">
        <circle :cx="sx(cross)" :cy="sy(1.25)" r="7" fill="white" :stroke="C.red" stroke-width="3" />
      </g>
      <text
        :x="sx(cross) + 14" :y="sy(1.25) - 14" class="fade" style="font-size: 15px; font-weight: 600"
        :style="{ opacity: at(0) ? 1 : 0, '--delay': at(1) ? '0s' : '1.3s' }"
      >≤ 2.94B tokens · 還沒 LR decay</text>

      <g class="fade" :style="{ opacity: at(1) ? 1 : 0, '--delay': '1.7s' }">
        <line :x1="m.l" :x2="W - m.r" :y1="sy(1.04)" :y2="sy(1.04)" class="baseline" />
        <circle :cx="sx(30)" :cy="sy(1.04)" r="6" :fill="C.blue" />
        <text :x="sx(30) - 10" :y="sy(1.04) - 12" text-anchor="end" style="font-size: 18px; font-weight: 700">1.04</text>
      </g>
    </svg>
  </div>
</template>
