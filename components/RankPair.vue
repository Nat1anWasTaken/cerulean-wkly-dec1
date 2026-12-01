<script setup lang="ts">
import { RECIPES, useStage } from '../utils/chart'

// Our 150M / 30B re-runs vs the DataDecide 1B checkpoints (Paloma macro BPB).
const ours = [
  { id: 'dclm25', v: 1.0470 },
  { id: 'dolma', v: 1.0483 },
  { id: 'dclm', v: 1.1022 },
  { id: 'fwe', v: 1.2480 },
]
const theirs = [
  { id: 'dolma', v: 0.8175 },
  { id: 'dclm25', v: 0.8191 },
  { id: 'dclm', v: 0.8774 },
  { id: 'fwe', v: 0.9878 },
]

const W = 860
const H = 330
const rowY = (i: number) => 72 + i * 66
const xL = 380
const xR = 560
const rightRank = (id: string) => theirs.findIndex(t => t.id === id)

const { entered, at } = useStage()
</script>

<template>
  <div class="ch rank" :class="{ 'ch-reset': !entered }">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <text :x="xL - 10" y="22" text-anchor="end" style="font-size: 16px; font-weight: 600">我們的 150M · 30B</text>
      <text :x="xR + 10" y="22" style="font-size: 16px; font-weight: 600">DataDecide 1B</text>
      <g v-for="(r, i) in ours" :key="r.id">
        <text x="40" :y="rowY(i) + 5" class="mut" style="font-size: 14px">{{ i + 1 }}</text>
        <text :x="xL - 12" :y="rowY(i) + 5" text-anchor="end" style="font-size: 15px; font-variant-numeric: tabular-nums">{{ r.v.toFixed(4) }}</text>
        <path
          :d="`M${xL},${rowY(i)} C${xL + 90},${rowY(i)} ${xR - 90},${rowY(rightRank(r.id))} ${xR},${rowY(rightRank(r.id))}`"
          fill="none" :stroke="RECIPES[r.id].color" :stroke-width="i < 2 ? 3.5 : 2.5" stroke-linecap="round"
          pathLength="1" class="draw" :class="{ on: at(0) }" :style="{ '--dur': '0.9s', '--delay': `${0.35 + i * 0.12}s` }"
        />
      </g>
      <g v-for="(r, i) in theirs" :key="`t-${r.id}`" class="fade" :style="{ opacity: at(0) ? 1 : 0, '--delay': '1s' }">
        <text :x="xR + 12" :y="rowY(i) + 5" style="font-size: 15px; font-variant-numeric: tabular-nums">{{ r.v.toFixed(4) }}</text>
        <text :x="xR + 82" :y="rowY(i) + 5" :fill="RECIPES[r.id].color" style="font-size: 14px; font-weight: 600">{{ RECIPES[r.id].label }}</text>
      </g>
    </svg>
    <div
      v-for="(r, i) in ours" :key="r.id" class="rank-chip"
      :style="{ top: `${(rowY(i) / H) * 100}%`, right: `${((W - (xL - 88)) / W) * 100}%` }"
    >
      <RecipeChip :id="r.id" />
    </div>
    <div class="ch-corner">ρ = 0.8<small>6 組兩兩比較，對 5 組</small></div>
  </div>
</template>

<style scoped>
.rank-chip {
  position: absolute;
  transform: translateY(-50%);
}
</style>
