<script setup lang="ts">
import { C, linear, signed, useStage } from '../utils/chart'

// Every intervention of the week on one Paloma-macro scale. Token budgets
// differ, so this is about magnitude, not a precise comparison.
const rows = [
  { name: '超參數', scale: '150M · 5B', v: -0.043, hp: true },
  { name: 'RegMix fit-code5', scale: '150M · 1B', v: -0.0094 },
  { name: 'RegMix fit-code5', scale: '150M · 30B', v: -0.0028 },
  { name: 'DCLM web frac0.5', scale: '150M · 30B', v: 0.0049 },
  { name: 'PreSelect frac0.5', scale: '150M · 30B', v: 0.014 },
]
const band = 0.0026 // ±2 sd, sd ≈ 0.0013

const W = 860
const rowH = 50
const top = 34
const H = top + rows.length * rowH + 30
const sx = linear(-0.046, 0.018, 250, W - 60)

const { entered, at } = useStage()
const show = (r: typeof rows[number]) => (r.hp ? at(1) : at(0))
const bar = (v: number) => ({ x: Math.min(sx(0), sx(v)), w: Math.abs(sx(v) - sx(0)) })
</script>

<template>
  <div class="ch" :class="{ 'ch-reset': !entered }">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <rect :x="sx(-band)" :y="top - 8" :width="sx(band) - sx(-band)" :height="rows.length * rowH + 8" class="band" />
      <line :x1="sx(0)" :x2="sx(0)" :y1="top - 8" :y2="top + rows.length * rowH" stroke="#9aa0a6" />
      <g class="ax">
        <text :x="sx(-0.046)" y="14" :fill="C.green" style="font-weight: 600">← 變好</text>
        <text :x="sx(0.018)" y="14" text-anchor="end" :fill="C.red" style="font-weight: 600">變差 →</text>
        <text :x="sx(0)" y="14" text-anchor="middle">Δ Paloma macro</text>
      </g>
      <g v-for="(r, i) in rows" :key="i" :transform="`translate(0 ${top + i * rowH})`">
        <text x="236" :y="rowH / 2 - 1" text-anchor="end" :style="{ fontSize: '15px', fontWeight: r.hp ? 700 : 600 }">{{ r.name }}</text>
        <text x="236" :y="rowH / 2 + 15" text-anchor="end" class="mut">{{ r.scale }}</text>
        <rect
          :x="bar(r.v).x" y="9" :width="bar(r.v).w" :height="rowH - 18" rx="4"
          :fill="r.hp ? C.blue : r.v < 0 ? C.green : C.red"
          class="grow" :style="{ transformOrigin: r.v < 0 ? 'right' : 'left', transform: `scaleX(${show(r) ? 1 : 0})`, '--delay': r.hp ? '0s' : `${i * 0.12}s`, '--dur': r.hp ? '1.1s' : '0.7s' }"
        />
        <text
          :x="r.hp ? sx(r.v) + 12 : sx(r.v) + (r.v < 0 ? -10 : 10)" :y="rowH / 2 + 6" :text-anchor="r.hp || r.v > 0 ? 'start' : 'end'"
          class="fade" :style="{ opacity: show(r) ? 1 : 0, '--delay': r.hp ? '1s' : '0.6s', fontSize: r.hp ? '20px' : '15px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }"
          :fill="r.hp ? 'white' : undefined"
        >{{ signed(r.v, r.v > -0.01 && r.v < 0.01 ? 4 : 3) }}</text>
      </g>
    </svg>
  </div>
</template>
