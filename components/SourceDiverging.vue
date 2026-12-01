<script setup lang="ts">
import { C, linear, signed, useStage } from '../utils/chart'

// fit-code5 − olmo per Paloma source at 30B tokens (single seed each).
const rows = [
  { name: 'subreddits', v: -0.0247 },
  { name: 'ptb', v: -0.0119 },
  { name: 'wikitext_103', v: -0.0109 },
  { name: 'falcon-refinedweb', v: -0.0051 },
  { name: 'c4_100_domains', v: -0.0034 },
  { name: 'mc4', v: -0.0026 },
  { name: 'c4_en', v: -0.0023 },
  { name: 'dolma-v1_5', v: 0.0061 },
  { name: 'programming languages', v: 0.0297 },
]
const macro = -0.0028

const W = 860
const rowH = 31
const top = 30
const H = top + (rows.length + 1) * rowH + 40
const sx = linear(-0.03, 0.035, 230, W - 70)

const { entered, at } = useStage()
const show = (v: number) => (v < 0 ? at(0) : at(1))
const bar = (v: number) => ({ x: Math.min(sx(0), sx(v)), w: Math.abs(sx(v) - sx(0)) })
</script>

<template>
  <div class="ch" :class="{ 'ch-reset': !entered }">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <g class="ax">
        <text :x="sx(-0.03)" y="14" :fill="C.green" style="font-weight: 600">← 變好</text>
        <text :x="sx(0.035)" y="14" text-anchor="end" :fill="C.red" style="font-weight: 600">變差 →</text>
      </g>
      <g v-for="(r, i) in rows" :key="i" :transform="`translate(0 ${top + i * rowH})`">
        <text x="216" :y="rowH / 2 + 5" text-anchor="end" style="font-size: 14px">{{ r.name }}</text>
        <rect
          :x="bar(r.v).x" y="5" :width="bar(r.v).w" :height="rowH - 10" rx="3"
          :fill="r.v < 0 ? C.green : C.red" opacity="0.9"
          class="grow" :style="{ transformOrigin: r.v < 0 ? 'right' : 'left', transform: `scaleX(${show(r.v) ? 1 : 0})`, '--delay': `${i * 0.05}s` }"
        />
        <text
          :x="sx(r.v) + (r.v < 0 ? -8 : 8)" :y="rowH / 2 + 5" :text-anchor="r.v < 0 ? 'end' : 'start'"
          class="fade" :style="{ opacity: show(r.v) ? 1 : 0, '--delay': '0.5s', fontSize: '13px', fontWeight: 600 }"
        >{{ signed(r.v, 3) }}</text>
      </g>
      <line :x1="sx(0)" :x2="sx(0)" :y1="top - 4" :y2="top + rows.length * rowH + 4" stroke="#9aa0a6" />
      <g :transform="`translate(0 ${top + rows.length * rowH + 14})`" class="fade" :style="{ opacity: at(2) ? 1 : 0 }">
        <line x1="40" :x2="W - 40" y1="0" y2="0" stroke="#dadce0" />
        <text x="216" :y="rowH / 2 + 10" text-anchor="end" style="font-size: 16px; font-weight: 700">macro</text>
        <rect :x="bar(macro).x" y="10" :width="bar(macro).w" :height="rowH - 8" rx="3" :fill="C.purple" />
        <text :x="sx(macro) - 8" :y="rowH / 2 + 11" text-anchor="end" :fill="C.purple" style="font-size: 16px; font-weight: 700">{{ signed(macro, 4) }}</text>
        <text :x="sx(0) + 12" :y="rowH / 2 + 11" class="mut">單一 seed · 約 2 sd</text>
      </g>
    </svg>
  </div>
</template>
