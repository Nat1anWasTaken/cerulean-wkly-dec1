<script setup lang="ts">
import { C, useStage } from '../utils/chart'

// Search funnel + the resulting mixtures. Source colours follow P2
// (web = blue, code = red, the rest grey).
const funnel = [
  { n: '1,000,000', label: '候選配比', w: 100 },
  { n: '100', label: '預測最好的', w: 62 },
  { n: '1', label: '平均 → fit', w: 30 },
]
const mixes = [
  { id: 'olmo', falcon: 26.6, reddit: 4.7, starcoder: 15.4 },
  { id: 'fit', falcon: 44.7, reddit: 13.1, starcoder: 1.3 },
  { id: 'fitc5', falcon: 43.0, reddit: 12.6, starcoder: 5.0 },
  { id: 'top20', falcon: 31.2, reddit: 7.9, starcoder: 6.7 },
]
const segs = [
  { key: 'falcon', label: 'falcon', color: C.blueDark },
  { key: 'reddit', label: 'reddit', color: C.blueMid },
  { key: 'starcoder', label: 'starcoder', color: C.red },
  { key: 'other', label: '其他 16 個', color: C.light },
] as const

const parts = (m: typeof mixes[number]) => {
  const other = 100 - m.falcon - m.reddit - m.starcoder
  return [m.falcon, m.reddit, m.starcoder, other]
}

const { entered, at } = useStage()
</script>

<template>
  <div class="ch mix" :class="{ 'ch-reset': !entered }">
    <div class="mix-funnel">
      <template v-for="(f, i) in funnel" :key="f.n">
        <span v-if="i" class="ch-arrow" :style="{ opacity: at(0) ? 1 : 0, '--delay': `${i * 0.3}s` }">→</span>
        <div class="mix-stage" :class="{ 'ch-hidden': !at(0) }" :style="{ '--delay': `${i * 0.3}s`, '--w': `${f.w}%` }">
          <b>{{ f.n }}</b><small>{{ f.label }}</small>
        </div>
      </template>
    </div>
    <div class="mix-bars">
      <template v-for="(m, i) in mixes" :key="m.id">
        <div class="mix-label"><RecipeChip :id="m.id" kind="mix" /></div>
        <div class="mix-bar" :style="{ transform: `scaleX(${(i === 0 || at(1)) ? 1 : 0})`, '--delay': `${i === 0 ? 0 : (i - 1) * 0.15}s` }">
          <span v-for="(v, j) in parts(m)" :key="j" class="mix-seg" :style="{ width: `${v}%`, background: segs[j].color }">
            <template v-if="j < 3 && v >= 4">{{ v.toFixed(1) }}%</template>
          </span>
        </div>
      </template>
    </div>
    <div class="mix-legend">
      <span v-for="s in segs" :key="s.key"><i :style="{ background: s.color }" />{{ s.label }}</span>
    </div>
  </div>
</template>

<style scoped>
.mix {
  display: flex;
  flex-direction: column;
  gap: 1.3rem;
}

.mix-funnel {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
}

.mix-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: calc(var(--w) * 2.2);
  padding: 0.45rem 0.6rem;
  border-radius: 0.8rem;
  background: var(--google-blue-soft);
  color: var(--google-blue-dark);
  transition: opacity 0.5s ease var(--delay), transform 0.5s ease var(--delay);
}

.mix-stage b {
  font-size: 22px;
  line-height: 1.1;
}

.mix-stage small {
  color: var(--google-muted);
  font-size: 12px;
}

.mix-bars {
  display: grid;
  grid-template-columns: 7.5rem 1fr;
  gap: 0.55rem 0.8rem;
  align-items: center;
}

.mix-label {
  text-align: right;
}

.mix-bar {
  display: flex;
  height: 2rem;
  overflow: hidden;
  border-radius: 0.45rem;
  transform-origin: left;
  transition: transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) var(--delay);
}

.mix-seg {
  display: grid;
  place-items: center;
  overflow: hidden;
  color: white;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

.mix-legend {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  color: var(--google-muted);
  font-size: 12.5px;
}

.mix-legend span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.mix-legend i {
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 0.15rem;
}
</style>
