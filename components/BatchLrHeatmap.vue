<script setup lang="ts">
import { C, linear, useStage } from '../utils/chart'

// Stage 1 sweep: Paloma val BPB per (global batch, Muon lr), 150M · 5B tokens,
// seed 42. 0.0025 / 0.005 were added later to extend the grid edge; null = not run.
const batches = ['131k', '262k', '524k', '1M', '2M', '4M']
const lrs = ['0.0025', '0.005', '0.01', '0.02', '0.04']
const grid: (number | null)[][] = [
  [null, null, 1.10565, 1.11005, 1.11419],
  [null, 1.09439, 1.09014, 1.09199, 1.09392],
  [1.10366, 1.09185, 1.08357, 1.08396, 1.08239],
  [null, 1.0975, 1.08816, 1.08493, 1.0862],
  [null, null, 1.09888, 1.09358, 1.09493],
  [null, null, 1.11881, 1.11464, 1.11572],
]
const best = grid.map(r => Math.min(...r.filter((v): v is number => v !== null)))

const cw = 92
const ch = 46
const x0 = 80
const y0 = 46
const W = 860
const H = y0 + batches.length * ch + 30
const t = linear(1.082, 1.119, 0, 1)
const fill = (v: number) => {
  const k = Math.min(1, Math.max(0, t(v)))
  // dark blue = low BPB (better), pale = high BPB
  const a = [25, 103, 210]
  const b = [232, 240, 254]
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * k)).join(',')})`
}

// Right panel: best BPB per batch (the U)
const px0 = 600
const px1 = W - 20
const sy = (i: number) => y0 + i * ch + ch / 2
const ux = linear(1.080, 1.118, px0 + 20, px1)

const { entered, at } = useStage()
</script>

<template>
  <div class="ch" :class="{ 'ch-reset': !entered }" style="view-transition-name: sweep-panel">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <text :x="x0 + (lrs.length * cw) / 2" y="14" text-anchor="middle" class="mut">Muon lr</text>
      <text v-for="(l, j) in lrs" :key="l" :x="x0 + j * cw + cw / 2" :y="y0 - 6" text-anchor="middle" class="mut">{{ l }}</text>
      <g v-for="(b, i) in batches" :key="b">
        <text :x="x0 - 10" :y="sy(i) + 5" text-anchor="end" style="font-size: 14px; font-weight: 600">{{ b }}</text>
        <g v-for="(v, j) in grid[i]" :key="j">
          <rect :x="x0 + j * cw + 2" :y="y0 + i * ch + 2" :width="cw - 4" :height="ch - 4" rx="6" fill="#f8f9fa" />
          <rect
            v-if="v !== null" :x="x0 + j * cw + 2" :y="y0 + i * ch + 2" :width="cw - 4" :height="ch - 4" rx="6" :fill="fill(v)"
            class="fade" :style="{ opacity: at(1) || (i === 5 && j === 3) ? 1 : 0, '--delay': `${(i + j) * 0.04}s` }"
          />
          <text
            v-if="v !== null" :x="x0 + j * cw + cw / 2" :y="y0 + i * ch + ch / 2 + 5" text-anchor="middle"
            :fill="t(v) < 0.45 ? 'white' : '#202124'" class="fade"
            :style="{ opacity: at(1) || (i === 5 && j === 3) ? 1 : 0, '--delay': `${(i + j) * 0.04}s`, fontSize: '13px', fontVariantNumeric: 'tabular-nums' }"
          >{{ v.toFixed(4) }}</text>
        </g>
      </g>
      <rect :x="x0 + 3 * cw" :y="y0 + 5 * ch" :width="cw" :height="ch" rx="7" fill="none" :stroke="C.red" stroke-width="3" />
      <text :x="x0 + 4 * cw + 8" :y="y0 + 5 * ch + ch / 2 + 5" :fill="C.red" style="font-weight: 700" class="fade" :style="{ opacity: at(1) ? 0 : 1 }">← baseline</text>

      <!-- best per batch -->
      <g class="fade" :style="{ opacity: at(2) ? 1 : 0 }">
        <text :x="(px0 + px1) / 2" y="14" text-anchor="middle" class="mut">每個 batch 的最佳值</text>
        <line :x1="ux(best[2])" :x2="ux(best[2])" :y1="y0" :y2="H - 30" class="baseline" style="opacity: 0.25" />
        <path
          :d="best.map((v, i) => `${i ? 'L' : 'M'}${ux(v)},${sy(i)}`).join('')" fill="none" :stroke="C.blue" stroke-width="3"
          pathLength="1" class="draw" :class="{ on: at(2) }"
        />
        <circle v-for="(v, i) in best" :key="i" :cx="ux(v)" :cy="sy(i)" :r="i === 2 ? 7 : 5" :fill="i === 2 ? C.green : C.blue" />
        <text :x="ux(best[2]) + 12" :y="sy(2) + 5" :fill="C.green" style="font-weight: 700">524k</text>
        <text :x="px1" :y="H - 8" text-anchor="end" class="mut">BPB →</text>
      </g>
    </svg>
  </div>
</template>
