<script setup lang="ts">
import { C, linear, useStage } from '../utils/chart'

// OLMo 1.7 sampling proportions (Dolma v1.7 token weights), largest first.
// The remaining 13 sources sum to 100 − 84.95 = 15.05%.
const rows = [
  { name: 'falcon', v: 26.62, c: C.blueDark },
  { name: 'starcoder', v: 15.39, c: C.red },
  { name: 'cc_en_middle', v: 12.95, c: C.blue },
  { name: 'cc_en_tail', v: 11.78, c: C.blueMid },
  { name: 'cc_en_head', v: 10.14, c: C.blueLight },
  { name: 'c4', v: 8.07, c: '#8ab4f8' },
  { name: '其餘 13 個', v: 15.05, c: C.light },
]

const W = 860
const rowH = 44
const H = rows.length * rowH + 10
const x = linear(0, 30, 150, 800)
const { entered } = useStage()
</script>

<template>
  <div class="ch" :class="{ 'ch-reset': !entered }">
    <svg :viewBox="`0 0 ${W} ${H}`">
      <g v-for="(r, i) in rows" :key="r.name" :transform="`translate(0 ${i * rowH + 6})`">
        <text x="138" y="22" text-anchor="end" :class="{ mut: i === rows.length - 1 }" style="font-size: 15px">{{ r.name }}</text>
        <rect
          :x="x(0)" y="4" :width="x(r.v) - x(0)" height="28" rx="5" :fill="r.c"
          class="grow" :style="{ transformOrigin: 'left', transform: `scaleX(${entered ? 1 : 0})`, '--delay': `${i * 0.08}s` }"
        />
        <text
          :x="x(r.v) + 8" y="23" class="fade" style="font-size: 14px; font-weight: 600"
          :style="{ opacity: entered ? 1 : 0, '--delay': `${0.5 + i * 0.08}s` }"
        >{{ r.v.toFixed(2) }}%</text>
      </g>
    </svg>
  </div>
</template>
