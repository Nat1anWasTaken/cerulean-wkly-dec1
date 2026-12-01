<script setup lang="ts">
import { computed } from 'vue'
import { C, linear, pointsPath, range, signed, useStage } from '../utils/chart'
import { FRAC_PRESETS } from '../utils/presets'

// Paloma macro vs. kept fraction. Shared by the PreSelect / DCLM slides; the
// chart keeps one view-transition-name so it stays in place between them.
interface Pt { x: number, y: number, sd?: number, label?: string }
interface Series {
  key: string
  label: string
  color: string
  pts: Pt[]
  /** 'draw' animates in from the right on slide entry; 'static' is already there. */
  enter?: 'draw' | 'static'
  faded?: boolean
  labelAt?: 'left' | 'right'
}

const raw = defineProps<{ preset: keyof typeof FRAC_PRESETS }>()
const cfg = computed(() => ({
  yDigits: 3,
  yLabel: 'Paloma macro BPB',
  delta: false,
  xTicks: [0.1, 0.3, 0.5, 0.7, 1.0],
  ...FRAC_PRESETS[raw.preset],
}) as {
  series: Series[]
  y: [number, number]
  yStep: number
  yDigits: number
  yLabel: string
  delta: boolean
  baseline?: { y: number, label: string }
  xTicks: number[]
})

const W = 860
const H = 370
const m = { l: 76, r: 130, t: 30, b: 46 }
const sx = linear(0, 1.0, m.l, W - m.r)
const sy = computed(() => linear(cfg.value.y[0], cfg.value.y[1], H - m.b, m.t))

// Draw from the unfiltered end (x = 1.0) toward heavy filtering.
const ordered = (s: Series) => [...s.pts].sort((a, b) => b.x - a.x)
const path = (s: Series) => pointsPath(ordered(s).map(p => [sx(p.x), sy.value(p.y)]))
const fmt = (v: number) => (cfg.value.delta ? signed(v, 3) : v.toFixed(4))

const { entered, at } = useStage()
const drawn = (s: Series) => s.enter === 'static' || at(0)
const colorOf = (s: Series) => (s.faded ? C.light : s.color)
</script>

<template>
  <div class="ch" :class="{ 'ch-reset': !entered }" style="view-transition-name: preselect-chart">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <g class="ax">
        <line :x1="m.l" :x2="m.l" :y1="m.t" :y2="H - m.b" />
        <line :x1="m.l" :x2="W - m.r" :y1="H - m.b" :y2="H - m.b" />
        <text v-for="v in range(cfg.y[0], cfg.y[1], cfg.yStep)" :key="v" :x="m.l - 10" :y="sy(v) + 4" text-anchor="end">
          {{ cfg.delta ? signed(v, cfg.yDigits) : v.toFixed(cfg.yDigits) }}
        </text>
        <text v-for="v in cfg.xTicks" :key="v" :x="sx(v)" :y="H - m.b + 20" text-anchor="middle">{{ v.toFixed(1) }}</text>
        <text :x="W - m.r" :y="H - 4" text-anchor="end">保留比例</text>
        <text :x="m.l - 66" :y="m.t - 18">{{ cfg.yLabel }} ↓</text>
      </g>

      <g v-if="cfg.baseline">
        <line :x1="m.l" :x2="W - m.r + 10" :y1="sy(cfg.baseline.y)" :y2="sy(cfg.baseline.y)" class="baseline" />
        <text :x="W - m.r + 14" :y="sy(cfg.baseline.y) + 20" class="mut">{{ cfg.baseline.label }}</text>
      </g>

      <g v-for="s in cfg.series" :key="s.key" class="recolor" :style="{ opacity: s.faded ? 0.9 : 1 }">
        <path
          :d="path(s)" fill="none" :stroke="colorOf(s)" :stroke-width="s.faded ? 2 : 3" stroke-linejoin="round"
          pathLength="1" class="draw" :class="{ on: drawn(s) }"
          :style="{ '--dur': s.enter === 'static' ? '0s' : '1.4s' }"
        />
        <g
          v-for="(p, i) in ordered(s)" :key="p.x" class="pop"
          :style="{ opacity: drawn(s) ? 1 : 0, transform: `scale(${drawn(s) ? 1 : 0.2})`, '--delay': s.enter === 'static' ? '0s' : `${0.15 + i * 0.35}s` }"
        >
          <line
            v-if="p.sd" :x1="sx(p.x)" :x2="sx(p.x)" :y1="sy(p.y - p.sd)" :y2="sy(p.y + p.sd)"
            :stroke="colorOf(s)" stroke-width="2"
          />
          <line v-if="p.sd" :x1="sx(p.x) - 6" :x2="sx(p.x) + 6" :y1="sy(p.y - p.sd)" :y2="sy(p.y - p.sd)" :stroke="colorOf(s)" stroke-width="2" />
          <line v-if="p.sd" :x1="sx(p.x) - 6" :x2="sx(p.x) + 6" :y1="sy(p.y + p.sd)" :y2="sy(p.y + p.sd)" :stroke="colorOf(s)" stroke-width="2" />
          <circle :cx="sx(p.x)" :cy="sy(p.y)" r="6" :fill="colorOf(s)" stroke="white" stroke-width="2" />
          <text
            v-if="!s.faded && p.y !== 0 && !(p.x === 1 && !cfg.delta)" :x="sx(p.x) + (s.labelAt === 'left' ? -12 : 12)" :y="sy(p.y) + (s.labelAt === 'left' ? 18 : -10)"
            :text-anchor="s.labelAt === 'left' ? 'end' : 'start'" :fill="s.color"
            style="font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums"
          >{{ p.label ?? fmt(p.y) }}</text>
        </g>
        <g
          class="pop" :style="{ opacity: drawn(s) ? 1 : 0, '--delay': s.enter === 'static' ? '0s' : '1.2s' }"
          :transform="`translate(${sx(0.6)} ${m.t + 12 + cfg.series.indexOf(s) * 24})`"
        >
          <line x1="0" x2="22" y1="-4" y2="-4" :stroke="colorOf(s)" stroke-width="3" />
          <text x="30" y="0" :fill="s.faded ? '#9aa0a6' : s.color" style="font-size: 14px; font-weight: 700">{{ s.label }}</text>
        </g>
      </g>
    </svg>
    <slot />
  </div>
</template>
