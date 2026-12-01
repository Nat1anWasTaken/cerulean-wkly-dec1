<script setup lang="ts">
import { useStage } from '../utils/chart'

// X (513 × 19) → one LightGBM per Paloma source → mean → predicted macro,
// plus the CV ρ comparison. Ridge column appears at click 1, LightGBM at click 2.
const cv = [
  { name: 'dolma-v1_5', ridge: 0.489, lgbm: 0.972 },
  { name: 'subreddits', ridge: 0.730, lgbm: 0.973 },
  { name: 'macro', ridge: 0.472, lgbm: 0.971, key: true },
]

const { entered, at } = useStage()
</script>

<template>
  <div class="ch reg" :class="{ 'ch-reset': !entered }">
    <div class="reg-flow">
      <div class="ch-box reg-x" :class="{ 'ch-hidden': !at(0) }">X<small>513 × 19</small></div>
      <span class="ch-arrow" :style="{ opacity: at(0) ? 1 : 0, '--delay': '0.3s' }">→</span>
      <div class="reg-fs">
        <span v-for="i in 9" :key="i" class="reg-f" :class="{ on: at(0) }" :style="{ '--delay': `${0.45 + i * 0.03}s` }">f{{ "₁₂₃₄₅₆₇₈₉"[i - 1] }}</span>
      </div>
      <span class="ch-arrow" :style="{ opacity: at(0) ? 1 : 0, '--delay': '0.9s' }">→</span>
      <div class="ch-box" :class="{ 'ch-hidden': !at(0) }" style="--delay: 1s">平均</div>
      <span class="ch-arrow" :style="{ opacity: at(0) ? 1 : 0, '--delay': '1.2s' }">→</span>
      <div class="ch-box reg-out" :class="{ 'ch-hidden': !at(0) }" style="--delay: 1.3s">macro<small>預測</small></div>
    </div>
    <div class="reg-bottom">
      <div class="reg-formula">
        <slot />
      </div>
      <table class="reg-table">
        <thead>
          <tr><th>CV ρ</th><th :class="{ off: !at(1) }">Ridge</th><th :class="{ off: !at(2) }">LightGBM</th></tr>
        </thead>
        <tbody>
          <tr v-for="r in cv" :key="r.name" :class="{ key: r.key }">
            <td>{{ r.name }}</td>
            <td :class="{ off: !at(1) }">{{ r.ridge.toFixed(3) }}</td>
            <td :class="{ off: !at(2) }" class="win">{{ r.lgbm.toFixed(3) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.reg {
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
}

.reg-flow {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
}

.reg-fs {
  display: grid;
  grid-template-columns: repeat(3, 2.6rem);
  gap: 0.35rem;
}

.reg-f {
  display: grid;
  height: 2rem;
  place-items: center;
  border: 1.5px solid var(--google-blue);
  border-radius: 0.5rem;
  background: var(--google-blue-soft);
  color: var(--google-blue-dark);
  font-size: 14px;
  font-style: italic;
  font-weight: 600;
  opacity: 0;
  transform: scale(0.6);
  transition: opacity 0.4s ease var(--delay), transform 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) var(--delay);
}

.reg-f.on {
  opacity: 1;
  transform: none;
}

.reg-out {
  border-color: var(--google-blue);
  color: var(--google-blue-dark);
}

.reg-bottom {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  align-items: center;
}

.reg-formula {
  font-size: 20px;
}

.slidev-layout .reg-table {
  margin-top: 0;
  font-size: 16px;
}

.slidev-layout .reg-table th,
.slidev-layout .reg-table td {
  padding: 0.4rem 0.8rem;
  font-variant-numeric: tabular-nums;
  transition: opacity 0.5s ease;
}

.reg-table .off {
  opacity: 0;
}

.reg-table tr.key td {
  font-weight: 700;
}

.reg-table td.win {
  color: var(--google-blue-dark);
  font-weight: 600;
}
</style>
