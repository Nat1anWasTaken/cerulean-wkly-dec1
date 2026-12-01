<script setup lang="ts">
import { C, linear, range, signed, useStage } from '../utils/chart'

// Stage-by-stage gains of the sweep (150M · 5B tokens, Paloma val BPB).
const steps = [
  { label: 'baseline', sub: '4M · lr 0.02', from: 1.1146, to: 1.1146, total: true },
  { label: 'batch', sub: '524k', from: 1.1146, to: 1.0840 },
  { label: 'schedule', sub: 'power 1.25 · decay 0.4', from: 1.0840, to: 1.0781 },
  { label: 'optimizer', sub: '合併', from: 1.0781, to: 1.0715 },
  { label: 'tuned', sub: '', from: 1.0715, to: 1.0715, total: true, final: true },
]

const W = 860
const H = 360
const m = { l: 70, r: 20, t: 26, b: 58 }
const floor = 1.06
const sy = linear(floor, 1.12, H - m.b, m.t)
const colW = (W - m.l - m.r) / steps.length
const cx = (i: number) => m.l + colW * i + colW / 2
const bw = 84

const rect = (s: typeof steps[number]) => s.total
  ? { y: sy(s.to), h: sy(floor) - sy(s.to) }
  : { y: sy(s.from), h: sy(s.to) - sy(s.from) }
const color = (s: typeof steps[number]) => (s.final ? C.green : s.total ? C.gray : C.blue)

const { entered, at } = useStage()
</script>

<template>
  <div class="ch" :class="{ 'ch-reset': !entered }" style="view-transition-name: sweep-panel">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <g class="ax">
        <line :x1="m.l" :x2="W - m.r" :y1="sy(floor)" :y2="sy(floor)" />
        <text v-for="v in range(1.06, 1.12, 0.02)" :key="v" :x="m.l - 10" :y="sy(v) + 4" text-anchor="end">{{ v.toFixed(2) }}</text>
        <text :x="m.l - 62" :y="m.t - 8">BPB ↓</text>
      </g>
      <g v-for="(s, i) in steps" :key="s.label">
        <line
          v-if="i" :x1="cx(i - 1) + bw / 2" :x2="cx(i) - bw / 2" :y1="sy(s.from)" :y2="sy(s.from)" stroke="#9aa0a6" stroke-dasharray="3 3"
          class="fade" :style="{ opacity: at(0) ? 1 : 0, '--delay': `${i * 0.45}s` }"
        />
        <rect
          :x="cx(i) - bw / 2" :y="rect(s).y" :width="bw" :height="Math.max(rect(s).h, 2)" rx="4" :fill="color(s)"
          class="grow" :style="{ transformOrigin: 'top', transform: `scaleY(${at(0) ? 1 : 0})`, '--delay': `${i * 0.45}s`, '--dur': '0.5s' }"
        />
        <text
          :x="cx(i)" :y="s.total ? rect(s).y - 10 : sy(s.to) + 20" text-anchor="middle"
          class="fade" :style="{ opacity: at(0) ? 1 : 0, '--delay': `${i * 0.45 + 0.3}s`, fontSize: s.final ? '18px' : '15px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }"
          :fill="s.total ? undefined : C.blueDark"
        >{{ s.total ? s.to.toFixed(4) : signed(s.to - s.from, 3) }}</text>
        <text :x="cx(i)" :y="H - m.b + 22" text-anchor="middle" style="font-size: 15px; font-weight: 600">{{ s.label }}</text>
        <text :x="cx(i)" :y="H - m.b + 40" text-anchor="middle" class="mut">{{ s.sub }}</text>
      </g>
    </svg>
  </div>
</template>
