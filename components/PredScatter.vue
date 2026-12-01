<script setup lang="ts">
import { C, linear, range, useStage } from '../utils/chart'
import oof from '../utils/regmix-oof.json'

// Out-of-fold LightGBM prediction vs. true Paloma macro for the 513 proxies
// (5-fold CV, ρ = 0.971).
const pts = (oof as [number, number][]).map(([t, p]) => ({ t, p }))

const W = 860
const H = 360
const m = { l: 56, t: 14, b: 40 }
const main = { x0: m.l, x1: 370 }
const sx = linear(1.18, 1.53, main.x0, main.x1)
const sy = linear(1.18, 1.53, H - m.b, m.t)

const zoomDom = { x: [1.189, 1.203], y: [1.183, 1.246] }
const zone = { x0: 470, x1: W - 20 }
const zx = linear(zoomDom.x[0], zoomDom.x[1], zone.x0, zone.x1)
const zy = linear(zoomDom.y[0], zoomDom.y[1], H - m.b, m.t)
const inZoom = pts.filter(p => p.t <= zoomDom.x[1] && p.p >= zoomDom.y[0] && p.p <= zoomDom.y[1])
const band = 0.0025

const { entered, at } = useStage()
</script>

<template>
  <div class="ch" :class="{ 'ch-reset': !entered }">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <!-- Main scatter -->
      <g class="ax">
        <line :x1="main.x0" :x2="main.x0" :y1="m.t" :y2="H - m.b" />
        <line :x1="main.x0" :x2="main.x1" :y1="H - m.b" :y2="H - m.b" />
        <text v-for="v in range(1.2, 1.5, 0.1)" :key="`x${v}`" :x="sx(v)" :y="H - m.b + 18" text-anchor="middle">{{ v.toFixed(1) }}</text>
        <text v-for="v in range(1.2, 1.5, 0.1)" :key="`y${v}`" :x="main.x0 - 8" :y="sy(v) + 4" text-anchor="end">{{ v.toFixed(1) }}</text>
        <text :x="main.x1" :y="H - 6" text-anchor="end">真實 macro</text>
        <text :x="main.x0 - 48" :y="m.t - 2">預測</text>
      </g>
      <line :x1="sx(1.18)" :y1="sy(1.18)" :x2="sx(1.53)" :y2="sy(1.53)" stroke="#9aa0a6" stroke-dasharray="4 4" />
      <circle
        v-for="(p, i) in pts" :key="i" :cx="sx(p.t)" :cy="sy(Math.max(p.p, 1.18))" r="2.4" :fill="C.blue"
        class="fade" :style="{ opacity: at(0) ? 0.5 : 0, '--delay': `${(i % 40) * 0.015}s` }"
      />
      <rect
        :x="sx(zoomDom.x[0])" :y="sy(zoomDom.y[1])" :width="sx(zoomDom.x[1]) - sx(zoomDom.x[0])" :height="sy(zoomDom.y[0] < 1.18 ? 1.18 : zoomDom.y[0]) - sy(zoomDom.y[1])"
        fill="none" :stroke="C.red" stroke-width="2" rx="3" class="fade" :style="{ opacity: at(1) ? 1 : 0 }"
      />

      <!-- Zoom -->
      <g class="fade" :style="{ opacity: at(1) ? 1 : 0, '--delay': '0.2s' }">
        <path
          :d="`M${sx(zoomDom.x[1])},${sy(zoomDom.y[1])} L${zone.x0},${m.t} M${sx(zoomDom.x[1])},${sy(1.18)} L${zone.x0},${H - m.b}`"
          stroke="#f28b82" stroke-dasharray="3 3"
        />
        <rect :x="zone.x0" :y="m.t" :width="zone.x1 - zone.x0" :height="H - m.b - m.t" rx="10" fill="#f8f9fa" stroke="#f28b82" />
        <polygon
          :points="`${zx(zoomDom.x[0])},${zy(zoomDom.x[0] - band)} ${zx(zoomDom.x[1])},${zy(zoomDom.x[1] - band)} ${zx(zoomDom.x[1])},${zy(zoomDom.x[1] + band)} ${zx(zoomDom.x[0])},${zy(zoomDom.x[0] + band)}`"
          class="band fade" :style="{ opacity: at(1) ? undefined : 0, '--delay': '0.6s' }"
        />
        <line :x1="zx(zoomDom.x[0])" :y1="zy(zoomDom.x[0])" :x2="zx(zoomDom.x[1])" :y2="zy(zoomDom.x[1])" stroke="#9aa0a6" stroke-dasharray="4 4" />
        <circle v-for="(p, i) in inZoom" :key="`z${i}`" :cx="zx(p.t)" :cy="zy(p.p)" r="5" :fill="C.blue" opacity="0.75" />
        <g class="ax">
          <text v-for="v in [1.19, 1.195, 1.2]" :key="v" :x="zx(v)" :y="H - m.b + 18" text-anchor="middle">{{ v.toFixed(3) }}</text>
        </g>
        <text :x="zone.x0 + 14" :y="m.t + 24" style="font-size: 15px; font-weight: 600">頂端 ρ 只有 0.35–0.64</text>
        <text :x="zone.x0 + 14" :y="m.t + 44" class="mut">前 25 名真實值 1.191–1.201，跟 seed 雜訊一樣寬</text>
      </g>
    </svg>
  </div>
</template>
