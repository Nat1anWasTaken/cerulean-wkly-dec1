<script setup lang="ts">
import { C, linear, signed, useStage } from '../utils/chart'

// PreSelect frac0.5 vs. unfiltered, 4 seeds each: diff / sd.
// Every row is oriented so that left = better (accuracy rows are sign-flipped).
const rows = [
  { name: 'Paloma macro', v: 12.8, key: true },
  { name: 'math bpb', v: -6.8 },
  { name: 'qa bpb', v: -3.4 },
  { name: 'code bpb', v: -3.3 },
  { name: 'basic_skills bpb', v: -2.9 },
  { name: 'mmlu bpb', v: -2.7 },
  { name: 'qa_rc acc', v: -1.5, flipped: true },
  { name: 'mmlu acc', v: -0.9, flipped: true },
]

const W = 860
const rowH = 38
const top = 34
const H = top + rows.length * rowH + 36
const sx = linear(-8, 14, 200, W - 40)
const ticks = [-8, -6, -4, -2, 0, 2, 4, 6, 8, 10, 12, 14]

const { entered, at } = useStage()
const show = (i: number) => (i === 0 ? at(0) : at(1))
</script>

<template>
  <div class="ch" :class="{ 'ch-reset': !entered }">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <rect :x="sx(-2)" :y="top - 8" :width="sx(2) - sx(-2)" :height="rows.length * rowH + 8" class="band" />
      <g class="ax">
        <line :x1="sx(0)" :x2="sx(0)" :y1="top - 8" :y2="H - 30" style="stroke: #9aa0a6" />
        <line v-for="v in [-2, 2]" :key="v" :x1="sx(v)" :x2="sx(v)" :y1="top - 8" :y2="H - 30" style="stroke-dasharray: 4 4" />
        <text v-for="v in ticks" :key="v" :x="sx(v)" :y="H - 12" text-anchor="middle">{{ v }}</text>
        <text :x="sx(-8)" :y="16" :fill="C.green" style="font-weight: 600">← 變好</text>
        <text :x="sx(14)" :y="16" text-anchor="end" :fill="C.red" style="font-weight: 600">變差 →</text>
        <text :x="sx(0)" :y="16" text-anchor="middle">diff / sd</text>
      </g>
      <g
        v-for="(r, i) in rows" :key="r.name" :transform="`translate(0 ${top + i * rowH + rowH / 2})`"
        class="fade" :style="{ opacity: show(i) ? 1 : 0, '--delay': i === 0 ? '0.2s' : `${(i - 1) * 0.06}s` }"
      >
        <text x="186" y="5" text-anchor="end" :style="{ fontSize: r.key ? '16px' : '14px', fontWeight: r.key ? 700 : 500 }">
          {{ r.name }}<tspan v-if="r.flipped" class="mut" style="font-size: 11px"> (翻號)</tspan>
        </text>
        <line :x1="sx(0)" :x2="sx(r.v)" y1="0" y2="0" :stroke="r.key ? C.red : C.green" stroke-width="2" opacity="0.35" />
        <circle :cx="sx(r.v)" cy="0" :r="r.key ? 8 : 6" :fill="r.key ? C.red : Math.abs(r.v) >= 2 ? C.green : 'white'" :stroke="r.key ? C.red : C.green" stroke-width="2" />
        <text :x="r.key ? sx(r.v) + 14 : sx(r.v)" :y="r.key ? 5 : -10" :text-anchor="r.key ? 'start' : 'middle'" style="font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums">
          {{ signed(r.v, 1) }}
        </text>
      </g>
    </svg>
  </div>
</template>
