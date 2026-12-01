<script setup lang="ts">
import { computed, useId } from 'vue'
import { C, fnPath, linear, range, useStage } from '../utils/chart'

// Every curve uses the baseline's power-law shape, shifted so it ends at the
// run's final Paloma macro.

const families = [
  { key: 'base', label: 'Baseline', color: C.blue },
  { key: 'dd', label: 'DataDecide recipe', color: C.yellow },
  { key: 'ps', label: 'PreSelect', color: C.red },
  { key: 'dclm', label: 'DCLM classifier', color: C.green },
  { key: 'rm', label: 'RegMix', color: C.purple },
]

const runs = [
  { name: 'dolma-v1_7', fam: 'base', final: 1.0400 },
  { name: 'DD dolma1_7', fam: 'base', final: 1.0483 },
  { name: 'DD dclm25', fam: 'dd', final: 1.0470 },
  { name: 'DD dclm', fam: 'dd', final: 1.1022 },
  { name: 'DD fineweb-edu', fam: 'dd', final: 1.2480 },
  { name: 'PS 0.1', fam: 'ps', final: 1.0716 },
  { name: 'PS 0.3', fam: 'ps', final: 1.0635 },
  { name: 'PS 0.5', fam: 'ps', final: 1.0536 },
  { name: 'PS 1.0', fam: 'ps', final: 1.0406 },
  { name: 'PS-Paloma 0.3', fam: 'ps', final: 1.0649 },
  { name: 'PS-Paloma 0.5', fam: 'ps', final: 1.0529 },
  { name: 'PS-Paloma 0.7', fam: 'ps', final: 1.0460 },
  { name: 'DCLM all 0.1', fam: 'dclm', final: 1.0602 },
  { name: 'DCLM all 0.3', fam: 'dclm', final: 1.0512 },
  { name: 'DCLM web 0.1', fam: 'dclm', final: 1.0542 },
  { name: 'DCLM web 0.3', fam: 'dclm', final: 1.0442 },
  { name: 'DCLM web 0.5', fam: 'dclm', final: 1.0421 },
  { name: 'RegMix olmo', fam: 'rm', final: 1.0400, gpu32: true },
  { name: 'RegMix fit-code5', fam: 'rm', final: 1.0372, gpu32: true },
]

const k = 0.517
const b = 0.384
const tail = 30 ** -b
const famIndex = (f: string) => families.findIndex(x => x.key === f)
const color = (f: string) => families[famIndex(f)].color
const crossing = (final: number) => ((1.25 - final) / k + tail) ** (-1 / b)
const sorted = computed(() => runs.map(r => ({ ...r, cross: crossing(r.final) })).sort((a, z) => a.cross - z.cross))

// Left: curves
const W = 470
const H = 380
const m = { l: 46, r: 12, t: 26, b: 40 }
const sx = linear(0, 30, m.l, W - m.r)
const sy = linear(1.0, 1.6, H - m.b, m.t)
const pathOf = (final: number) => fnPath(t => final + k * (t ** -b - tail), 0.25, 30, sx, sy, 140)

// Right: dot plot of tokens at the crossing
const W2 = 390
const rowH = (H - 40) / runs.length
const dx = linear(0, 30, 110, W2 - 10)

const { entered, at } = useStage()
const uid = useId()
const shown = (fam: string) => at(famIndex(fam))
</script>

<template>
  <div class="ch tk" :class="{ 'ch-reset': !entered }">
    <div class="tk-left" style="view-transition-name: curve-panel">
      <svg :viewBox="`0 0 ${W} ${H}`">
        <defs>
          <clipPath :id="`${uid}-plot`"><rect :x="m.l" :y="m.t" :width="W - m.l - m.r" :height="H - m.t - m.b" /></clipPath>
        </defs>
        <g class="ax">
          <line :x1="m.l" :x2="m.l" :y1="m.t" :y2="H - m.b" />
          <line :x1="m.l" :x2="W - m.r" :y1="H - m.b" :y2="H - m.b" />
          <text v-for="v in range(1.0, 1.6, 0.1)" :key="v" :x="m.l - 8" :y="sy(v) + 4" text-anchor="end">{{ v.toFixed(1) }}</text>
          <text v-for="v in range(0, 30, 10)" :key="v" :x="sx(v)" :y="H - m.b + 18" text-anchor="middle">{{ v }}</text>
          <text :x="W - m.r" :y="H - 4" text-anchor="end">tokens (B)</text>
          <text :x="m.l - 40" :y="m.t - 14">BPB ↓</text>
        </g>
        <line :x1="m.l" :x2="W - m.r" :y1="sy(1.25)" :y2="sy(1.25)" :stroke="C.red" stroke-width="1.5" stroke-dasharray="6 4" />
        <g :clip-path="`url(#${uid}-plot)`">
          <path
            v-for="(r, i) in runs" :key="r.name" :d="pathOf(r.final)" fill="none" pathLength="1"
            class="draw" :class="{ on: shown(r.fam) }"
            :stroke="color(r.fam)" :stroke-width="r.name === 'dolma-v1_7' ? 3 : 1.6"
            :style="{ '--dur': r.fam === 'base' ? '0s' : '1s', '--delay': `${(i % 6) * 0.06}s`, opacity: r.name === 'dolma-v1_7' ? 1 : 0.85 }"
          />
        </g>
        <circle
          v-for="r in runs" :key="`d-${r.name}`" :cx="sx(crossing(r.final))" :cy="sy(1.25)" r="4"
          :fill="r.gpu32 ? 'white' : color(r.fam)" :stroke="color(r.fam)" stroke-width="2"
          class="fade" :style="{ opacity: shown(r.fam) ? 1 : 0, '--delay': '0.8s' }"
        />
      </svg>
    </div>

    <div class="tk-right">
      <svg :viewBox="`0 0 ${W2} ${H}`">
        <g class="ax">
          <line :x1="dx(0)" :x2="dx(30)" :y1="H - 30" :y2="H - 30" />
          <text v-for="v in range(0, 30, 10)" :key="v" :x="dx(v)" :y="H - 12" text-anchor="middle">{{ v }}B</text>
        </g>
        <g
          v-for="(r, i) in sorted" :key="r.name" :transform="`translate(0 ${6 + i * rowH})`"
          class="fade" :style="{ opacity: shown(r.fam) ? 1 : 0, '--delay': '0.8s' }"
        >
          <text x="102" :y="rowH / 2 + 4" text-anchor="end" style="font-size: 11.5px">{{ r.name }}</text>
          <line :x1="dx(0)" :x2="dx(r.cross)" :y1="rowH / 2" :y2="rowH / 2" :stroke="C.light" />
          <circle :cx="dx(r.cross)" :cy="rowH / 2" r="4.5" :fill="r.gpu32 ? 'white' : color(r.fam)" :stroke="color(r.fam)" stroke-width="2" />
        </g>
      </svg>
      <div class="tk-legend">
        <span v-for="f in families" :key="f.key" class="fade" :style="{ opacity: shown(f.key) ? 1 : 0.25 }"><i :style="{ background: f.color }" />{{ f.label }}</span>
        <span><i class="hollow" />32 GPU</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tk {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 1.2rem;
  align-items: start;
}

.tk-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem 0.8rem;
  margin-top: 0.2rem;
  color: var(--google-muted);
  font-size: 11.5px;
}

.tk-legend span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  transition: opacity 0.5s ease;
}

.tk-legend i {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 99px;
}

.tk-legend i.hollow {
  border: 2px solid var(--google-purple, #a142f4);
  background: white;
}
</style>
