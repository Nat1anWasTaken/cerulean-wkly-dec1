<script setup lang="ts">
import { C, RECIPES, linear, pointsPath, range, useStage } from '../utils/chart'

const pts = [
  { id: 'dclm25', v: 1.0470, below: true },
  { id: 'dolma', v: 1.0483 },
  { id: 'dclm', v: 1.1022 },
  { id: 'fwe', v: 1.2480 },
]
// ±2 sd band, sd ≈ 0.0013 (PreSelect frac1.0, 4 seeds at 30B)
const mid = (1.0470 + 1.0483) / 2
const band = 0.0026

// dolma − dclm25 at each of the 20 evals (10 lead changes).
const diffs = [0.004, 0.002, -0.0012, -0.0009, 0.0010, 0.0008, -0.0006, 0.0007, 0.0005, -0.0005,
  -0.0007, 0.0006, -0.0004, -0.0005, 0.0004, 0.0006, -0.0004, 0.0005, 0.0003, 0.0013]

const W = 860
const H = 380
const top = 86
const sx = linear(1.03, 1.26, 50, W - 40)

// Zoom panel
const z = { x0: 50, x1: 420, y: 300 }
const zx = linear(1.040, 1.056, z.x0, z.x1)

// Diff panel
const d = { x0: 500, x1: W - 30, y0: 190, y1: 340 }
const dx = linear(0, 19, d.x0, d.x1)
const dy = linear(-0.0045, 0.0045, d.y1, d.y0)
const diffPath = pointsPath(diffs.map((v, i) => [dx(i), dy(v)]))

const { entered, at } = useStage()
const pct = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` })
</script>

<template>
  <div class="ch res" :class="{ 'ch-reset': !entered }">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <!-- Number line -->
      <g class="ax">
        <line :x1="sx(1.03)" :x2="sx(1.26)" :y1="top" :y2="top" style="stroke: #9aa0a6; stroke-width: 1.5" />
        <g v-for="v in range(1.04, 1.26, 0.04)" :key="v">
          <line :x1="sx(v)" :x2="sx(v)" :y1="top - 4" :y2="top + 4" />
        </g>
        <text :x="sx(1.26)" :y="top + 56" text-anchor="end">Paloma macro BPB → 越右越差</text>
      </g>
      <rect
        :x="sx(mid - band)" :y="top - 22" :width="sx(mid + band) - sx(mid - band)" height="44" class="band fade"
        :style="{ opacity: at(1) ? undefined : 0 }"
      />
      <circle v-for="p in pts" :key="p.id" :cx="sx(p.v)" :cy="top" r="6" :fill="RECIPES[p.id].color" stroke="white" stroke-width="1.5" />

      <!-- Zoom: the two front-runners -->
      <g class="fade" :style="{ opacity: at(2) ? 1 : 0 }">
        <path :d="`M${sx(1.040)},${top + 24} L${z.x0},${z.y - 70} M${sx(1.056)},${top + 24} L${z.x1},${z.y - 70}`" stroke="#dadce0" stroke-dasharray="3 3" />
        <rect :x="z.x0" :y="z.y - 70" :width="z.x1 - z.x0" height="100" rx="10" fill="#f8f9fa" />
        <rect :x="zx(mid - band)" :y="z.y - 56" :width="zx(mid + band) - zx(mid - band)" height="72" class="band" />
        <line :x1="z.x0 + 10" :x2="z.x1 - 10" :y1="z.y - 20" :y2="z.y - 20" stroke="#9aa0a6" />
        <g v-for="p in pts.slice(0, 2)" :key="`z-${p.id}`">
          <circle :cx="zx(p.v)" :cy="z.y - 20" r="7" :fill="RECIPES[p.id].color" stroke="white" stroke-width="2" />
          <text :x="zx(p.v)" :y="p.below ? z.y + 8 : z.y - 34" text-anchor="middle" style="font-size: 13px; font-variant-numeric: tabular-nums">{{ p.v.toFixed(4) }}</text>
        </g>
        <text :x="(z.x0 + z.x1) / 2" :y="z.y + 52" text-anchor="middle" style="font-size: 15px; font-weight: 600">差 0.0013，落在雜訊帶內</text>
      </g>

      <!-- Who leads at each eval -->
      <g class="fade" :style="{ opacity: at(2) ? 1 : 0, '--delay': '0.25s' }">
        <line :x1="d.x0" :x2="d.x1" :y1="dy(0)" :y2="dy(0)" stroke="#9aa0a6" />
        <path :d="diffPath" fill="none" :stroke="C.blue" stroke-width="2.5" />
        <circle v-for="(v, i) in diffs" :key="i" :cx="dx(i)" :cy="dy(v)" r="3" :fill="v > 0 ? C.purple : C.blue" />
        <text :x="d.x0" :y="d.y0 - 12" style="font-size: 13px; font-weight: 600">dolma − dclm25，逐次 eval</text>
        <text :x="d.x1" :y="d.y1 + 34" text-anchor="end" style="font-size: 15px; font-weight: 600">20 次 eval，交換領先 10 次</text>
      </g>
    </svg>
    <div v-for="p in pts" :key="p.id" class="res-chip" :class="{ below: p.below }" :style="pct(sx(p.v), top)">
      <RecipeChip :id="p.id" />
    </div>
  </div>
</template>

<style scoped>
.res-chip {
  position: absolute;
  transform: translate(-50%, calc(-100% - 14px));
}

.res-chip.below {
  transform: translate(-50%, 14px);
}
</style>
