<script setup lang="ts">
import { C, MIXES, linear, range, signed, useStage } from '../utils/chart'

// 1B-token validation of the searched mixtures (150M, 32 GPU), Paloma macro.
const base = 1.1835
const rows = [
  { id: 'olmo', v: 1.1835 },
  { id: 'fit', v: 1.1777 },
  { id: 'fitc5', v: 1.1741, note: '2 seeds 同一邊' },
  { id: 'top20', v: 1.1819 },
]
const half = 0.002 // noise band ≈ 0.004 wide

const W = 860
const H = 300
const rowY = (i: number) => 62 + i * 54
const sx = linear(1.170, 1.188, 190, W - 30)

const { entered, at } = useStage()
const shown = (i: number) => i === 0 || at(i)
</script>

<template>
  <div class="ch" :class="{ 'ch-reset': !entered }">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <rect :x="sx(base - half)" y="30" :width="sx(base + half) - sx(base - half)" :height="H - 70" class="band" />
      <line :x1="sx(base)" :x2="sx(base)" y1="24" :y2="H - 40" class="baseline" />
      <text :x="sx(base)" y="16" text-anchor="middle" class="mut">olmo {{ base }}</text>
      <g class="ax">
        <line :x1="sx(1.170)" :x2="sx(1.188)" :y1="H - 40" :y2="H - 40" />
        <text v-for="v in range(1.170, 1.188, 0.006)" :key="v" :x="sx(v)" :y="H - 20" text-anchor="middle">{{ v.toFixed(3) }}</text>
        <text :x="sx(1.170)" :y="H - 2" :fill="C.green" style="font-weight: 600">← 越好</text>
      </g>
      <g v-for="(r, i) in rows" :key="r.id">
        <line :x1="sx(1.170)" :x2="sx(1.188)" :y1="rowY(i)" :y2="rowY(i)" stroke="#f1f3f4" />
        <g class="slide-in" :style="{ opacity: shown(i) ? 1 : 0, transform: `translateY(${shown(i) ? 0 : -26}px)`, '--delay': '0.1s' }">
          <circle :cx="sx(r.v)" :cy="rowY(i)" :r="r.id === 'fitc5' ? 10 : 7.5" :fill="MIXES[r.id].color" stroke="white" stroke-width="2" />
          <text
            v-if="r.id !== 'olmo'" :x="sx(r.v)" :y="rowY(i) - 16" text-anchor="middle"
            :style="{ fontSize: r.id === 'fitc5' ? '18px' : '14px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }"
            :fill="r.id === 'fitc5' ? MIXES.fitc5.color : undefined"
          >{{ signed(r.v - base, 4) }}</text>
          <text v-if="r.note" :x="sx(r.v) - 18" :y="rowY(i) + 5" text-anchor="end" class="mut">{{ r.note }}</text>
        </g>
      </g>
    </svg>
    <div v-for="(r, i) in rows" :key="r.id" class="dc-chip" :style="{ top: `${(rowY(i) / H) * 100}%`, right: `${((W - 170) / W) * 100}%` }">
      <RecipeChip :id="r.id" kind="mix" />
    </div>
  </div>
</template>

<style scoped>
.dc-chip {
  position: absolute;
  transform: translateY(-50%);
}
</style>
