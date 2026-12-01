<script setup lang="ts">
import { C, RECIPES, linear, pointsPath, range, useStage } from '../utils/chart'

// Paloma BPB of the DataDecide checkpoints at 150M / 530M / 1B (13 recipes).
const scales = ['150M', '530M', '1B']

const coloured: { id: string, v: [number, number, number] }[] = [
  { id: 'dolma', v: [0.9983, 0.8748, 0.8175] },
  { id: 'dclm25', v: [1.0017, 0.8785, 0.8191] },
  { id: 'dclm', v: [1.0618, 0.9329, 0.8774] },
  { id: 'c4', v: [1.2493, 1.1221, 1.0385] },
  { id: 'fwe', v: [1.1970, 1.0536, 0.9878] },
]
// dolma1_7-no-flan, dolma1_6plus, dclm50, dclm75, dolma1_7-no-code,
// dclm-qc-20p, dclm-qc-10p, dclm-qc-fw-3p
const grey: [number, number, number][] = [
  [0.9981, 0.8766, 0.8187],
  [0.9985, 0.8756, 0.8193],
  [1.0070, 0.8835, 0.8261],
  [1.0246, 0.8972, 0.8381],
  [1.0263, 0.8984, 0.8387],
  [1.0739, 0.9523, 0.8983],
  [1.0864, 0.9684, 0.9187],
  [1.1541, 1.0569, 1.0361],
]

const W = 860
const H = 380
const m = { l: 90, r: 260, t: 24, b: 34 }
const sx = (i: number) => linear(0, 2, m.l, W - m.r)(i)
const sy = linear(0.78, 1.28, H - m.b, m.t)
const path = (v: number[]) => pointsPath(v.map((y, i) => [sx(i), sy(y)]))

// Chips at the right end of each coloured line, nudged apart so they never overlap.
const chipGap = 30
const chips: { id: string, y: number }[] = []
for (const c of [...coloured].sort((a, b) => a.v[2] - b.v[2])) {
  const prev = chips.at(-1)
  chips.push({ id: c.id, y: prev ? Math.min(sy(c.v[2]), prev.y - chipGap) : sy(c.v[2]) })
}

const { entered, at } = useStage()
</script>

<template>
  <div class="ch slope" :class="{ 'ch-reset': !entered }">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <g class="ax">
        <g v-for="(s, i) in scales" :key="s">
          <line :x1="sx(i)" :x2="sx(i)" :y1="m.t" :y2="H - m.b" />
          <text :x="sx(i)" :y="H - 10" text-anchor="middle" style="font-size: 15px; font-weight: 600" fill="#202124">{{ s }}</text>
        </g>
        <text v-for="v in range(0.8, 1.2, 0.1)" :key="v" :x="m.l - 12" :y="sy(v) + 4" text-anchor="end">{{ v.toFixed(1) }}</text>
        <text :x="m.l - 70" :y="m.t + 4">BPB ↓</text>
      </g>
      <path
        v-for="(v, i) in grey" :key="`g${i}`" :d="path(v)" fill="none" :stroke="C.light" stroke-width="2"
        pathLength="1" class="draw" :class="{ on: at(0) }" :style="{ '--dur': '1s', '--delay': `${i * 0.04}s` }"
      />
      <g v-for="(c, i) in coloured" :key="c.id">
        <path
          :d="path(c.v)" fill="none" pathLength="1" class="draw recolor" :class="{ on: at(0) }"
          :stroke="at(1) ? RECIPES[c.id].color : C.light" :stroke-width="at(1) ? 3 : 2"
          :style="{ '--dur': '1s', '--delay': `${(i + 8) * 0.04}s` }"
        />
        <circle
          v-for="(y, j) in c.v" :key="j" :cx="sx(j)" :cy="sy(y)" r="4" :fill="RECIPES[c.id].color"
          class="fade" :style="{ opacity: at(1) ? 1 : 0 }"
        />
      </g>
    </svg>
    <div
      v-for="c in chips" :key="c.id" class="slope-chip fade" :style="{
        top: `${(c.y / H) * 100}%`,
        left: `${((sx(2) + 14) / W) * 100}%`,
        opacity: at(1) ? 1 : 0,
      }"
    >
      <RecipeChip :id="c.id" :vt="c.id !== 'c4'" />
    </div>
    <div class="ch-corner slope-corner">ρ = 0.937<small>13 個 recipe · 150M → 1B 排名</small></div>
  </div>
</template>

<style scoped>
.slope-corner {
  top: 0.6rem;
  bottom: auto;
}

.slope-chip {
  position: absolute;
  transform: translateY(-50%);
  transition: opacity 0.5s ease 0.2s;
}
</style>
