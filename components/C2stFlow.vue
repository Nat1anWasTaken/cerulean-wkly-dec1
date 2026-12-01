<script setup lang="ts">
import { useStage } from '../utils/chart'

const { entered, at } = useStage()
const hide = (n: number) => ({ 'ch-hidden': !at(n) })
</script>

<template>
  <div class="ch c2st" :class="{ 'ch-reset': !entered }">
    <div class="ch-flow">
      <div class="c2st-inputs">
        <div class="ch-box" :class="hide(0)">Dolma 段落<small>128 tokens</small></div>
        <div class="ch-box" :class="hide(0)" style="--delay: 0.1s">Paloma 段落<small>128 tokens</small></div>
      </div>
      <span class="ch-arrow" :style="{ opacity: at(0) ? 1 : 0, '--delay': '0.35s' }">→</span>
      <div class="ch-box" :class="hide(0)" style="--delay: 0.45s">fastText<small>分類：來自哪邊？</small></div>
      <span class="ch-arrow" :style="{ opacity: at(0) ? 1 : 0, '--delay': '0.7s' }">→</span>
      <div class="ch-box accent" :class="hide(0)" style="--delay: 0.8s">AUC</div>
      <div class="c2st-scale" :class="hide(0)" style="--delay: 1.1s">
        <AucScale height="13rem" />
      </div>
    </div>
    <div class="c2st-controls">
      <span class="ch-box" :class="hide(1)">128-token 等長切段</span>
      <span class="ch-box" :class="hide(1)" style="--delay: 0.1s">group CV</span>
      <span class="ch-box" :class="hide(1)" style="--delay: 0.2s">null control 0.49–0.54</span>
    </div>
  </div>
</template>

<style scoped>
.c2st {
  display: flex;
  flex-direction: column;
  gap: 2.2rem;
}

.c2st-inputs {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.ch-box.accent {
  border-color: var(--google-blue);
  background: var(--google-blue-soft);
  color: var(--google-blue-dark);
  font-size: 24px;
}

.c2st-scale {
  margin-left: 2.4rem;
  transition: opacity 0.5s ease var(--delay, 0s), transform 0.5s ease var(--delay, 0s);
}

.c2st-controls {
  display: flex;
  justify-content: center;
  gap: 0.8rem;
}

.c2st-controls .ch-box {
  padding: 0.4rem 0.9rem;
  border-radius: 99px;
  box-shadow: none;
  color: var(--google-muted);
  font-size: 15px;
  font-weight: 500;
}
</style>
