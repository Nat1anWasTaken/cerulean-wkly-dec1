<script setup lang="ts">
import { C, fnPath, linear, range, useStage } from '../utils/chart'

// Left: schematic WSD trunk with decay branches vs. same-horizon runs from scratch.
// Right: the 1B leaderboard run, ending at 2.83B → 0.9907.

const W = 860
const H = 340
const m = { t: 30, b: 46 }

// Left schematic
const L = { x0: 30, x1: 390 }
const lx = linear(0, 5, L.x0, L.x1)
const ly = linear(0, 1, H - m.b, m.t)
const trunk = (t: number) => 0.25 + 0.65 * Math.exp(-t / 1.4)
const branch = (t0: number) => (t: number) => trunk(t) - 0.16 * Math.max(0, (t - t0) / 0.9) ** 1.3
const branches = [
  { t0: 2.0, end: 2.9, label: 'Δ 0.00005' },
  { t0: 3.5, end: 4.4, label: 'Δ 0.0010' },
]

// Right: 1B run
const R = { x0: 500, x1: W - 20 }
const rx = linear(0, 3, R.x0 + 30, R.x1)
const ry = linear(0.95, 1.35, H - m.b, m.t)
const run = (t: number) => 0.82 + 0.25 * t ** -0.35
const cross = (0.18 / 0.25) ** (-1 / 0.35)

const { entered, at } = useStage()
</script>

<template>
  <div class="ch wsd" :class="{ 'ch-reset': !entered }" style="view-transition-name: sweep-panel">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <!-- WSD -->
      <text :x="L.x0" y="16" style="font-size: 15px; font-weight: 700">WSD 分支 ≈ 從頭訓練</text>
      <g class="ax">
        <line :x1="L.x0" :x2="L.x1" :y1="H - m.b" :y2="H - m.b" />
        <text v-for="v in [2, 3.5]" :key="v" :x="lx(v)" :y="H - m.b + 18" text-anchor="middle">{{ v }}B</text>
        <text :x="L.x1" :y="H - m.b + 36" text-anchor="end">tokens</text>
      </g>
      <path :d="fnPath(trunk, 0.05, 4.9, lx, ly)" fill="none" :stroke="C.gray" stroke-width="3" />
      <text :x="lx(4.9)" :y="ly(trunk(4.9)) - 10" text-anchor="end" class="mut">stable trunk</text>
      <g v-for="(b, i) in branches" :key="b.t0">
        <path
          :d="fnPath(branch(b.t0), b.t0, b.end, lx, ly, 40)" fill="none" :stroke="C.blue" stroke-width="3"
          pathLength="1" class="draw" :class="{ on: at(0) }" :style="{ '--dur': '0.8s', '--delay': `${0.3 + i * 0.5}s` }"
        />
        <path
          :d="fnPath(t => branch(b.t0)(t) + 0.004, b.t0 - 0.02, b.end, lx, ly, 40)" fill="none" :stroke="C.ink" stroke-width="1.5" stroke-dasharray="5 4"
          class="fade" :style="{ opacity: at(0) ? 0.7 : 0, '--delay': `${1.4 + i * 0.3}s` }"
        />
        <text
          :x="lx(b.end) + 6" :y="ly(branch(b.t0)(b.end)) + 4" style="font-size: 13px; font-weight: 700" :fill="C.blueDark"
          class="fade" :style="{ opacity: at(0) ? 1 : 0, '--delay': `${1.6 + i * 0.3}s` }"
        >{{ b.label }}</text>
      </g>
      <g class="fade" :style="{ opacity: at(0) ? 1 : 0, '--delay': '1.8s' }">
        <line :x1="L.x0" :x2="L.x0 + 22" y1="38" y2="38" :stroke="C.blue" stroke-width="3" />
        <text :x="L.x0 + 28" y="42" class="mut">decay 分支</text>
        <line :x1="L.x0 + 110" :x2="L.x0 + 132" y1="38" y2="38" :stroke="C.ink" stroke-dasharray="5 4" />
        <text :x="L.x0 + 138" y="42" class="mut">同 horizon 從頭訓練</text>
      </g>

      <!-- 1B leaderboard -->
      <g class="fade" :style="{ opacity: at(1) ? 1 : 0 }">
        <text :x="R.x0" y="16" style="font-size: 15px; font-weight: 700">1B leaderboard</text>
        <g class="ax">
          <line :x1="rx(0)" :x2="rx(0)" :y1="m.t" :y2="H - m.b" />
          <line :x1="rx(0)" :x2="rx(3)" :y1="H - m.b" :y2="H - m.b" />
          <text v-for="v in range(1.0, 1.3, 0.1)" :key="v" :x="rx(0) - 8" :y="ry(v) + 4" text-anchor="end">{{ v.toFixed(1) }}</text>
          <text v-for="v in [0, 1, 2, 3]" :key="v" :x="rx(v)" :y="H - m.b + 18" text-anchor="middle">{{ v }}B</text>
        </g>
        <line :x1="rx(0)" :x2="rx(3)" :y1="ry(1.0)" :y2="ry(1.0)" :stroke="C.red" stroke-width="1.5" stroke-dasharray="6 4" />
        <text :x="rx(0.1)" :y="ry(1.0) - 8" :fill="C.red" style="font-weight: 600">1.00 門檻</text>
        <path
          :d="fnPath(run, 0.35, 2.83, rx, ry)" fill="none" :stroke="C.blue" stroke-width="3"
          pathLength="1" class="draw" :class="{ on: at(1) }" :style="{ '--dur': '1.6s' }"
        />
        <circle :cx="rx(2.83)" :cy="ry(0.9907)" r="6" :fill="C.blue" class="fade" :style="{ opacity: at(1) ? 1 : 0, '--delay': '1.6s' }" />
        <text :x="rx(2.83) - 8" :y="ry(0.9907) + 24" text-anchor="end" style="font-size: 15px; font-weight: 700" class="fade" :style="{ opacity: at(1) ? 1 : 0, '--delay': '1.6s' }">2.83B → 0.9907</text>
        <circle :cx="rx(cross)" :cy="ry(1.0)" r="5" fill="white" :stroke="C.red" stroke-width="2.5" class="fade" :style="{ opacity: at(1) ? 1 : 0, '--delay': '1.4s' }" />
      </g>
    </svg>
  </div>
</template>
