<script setup lang="ts">
import { useStage } from '../utils/chart'

// A pipeline of steps. `big` is the explainer slide; `compact` is the small
// progress strip pinned top-right on the slides that follow. Each step keeps
// the same view-transition-name in both, so the boxes shrink into the strip.
interface Step { label: string, sub?: string, tag?: string, icon?: 'landscape' | 'noise' }

const props = withDefaults(defineProps<{
  steps: Step[]
  prefix: string
  compact?: boolean
  /** Highlighted steps in compact mode (0-based). */
  current?: number[]
  /** big mode: 'appear' shows step i at click i; 'light' shows all and lights step i at click i. */
  mode?: 'appear' | 'light'
}>(), { compact: false, current: () => [], mode: 'appear' })

const { entered, at } = useStage()
const on = (i: number) => props.compact || at(i)
</script>

<template>
  <div class="ch steps" :class="{ compact: props.compact, 'ch-reset': !entered }">
    <template v-for="(s, i) in props.steps" :key="s.label">
      <span v-if="i" class="steps-arrow" :style="{ opacity: props.mode === 'appear' && !on(i) ? 0 : 1 }">→</span>
      <div class="steps-cell">
        <div
          class="steps-box"
          :class="{
            hidden: props.mode === 'appear' && !on(i),
            lit: props.compact ? props.current.includes(i) : props.mode === 'light' && on(i),
            dim: !props.compact && props.mode === 'light' && !on(i),
          }"
          :style="{ viewTransitionName: `${props.prefix}-${i}` }"
        >
          <span class="steps-n">{{ i + 1 }}</span>
          <span class="steps-label">{{ s.label }}</span>
          <small v-if="s.sub && !props.compact">{{ s.sub }}</small>
          <svg v-if="s.icon === 'landscape' && !props.compact" class="steps-icon" viewBox="0 0 120 60">
            <ellipse cx="62" cy="32" rx="52" ry="24" fill="none" stroke="#aecbfa" stroke-width="2" />
            <ellipse cx="66" cy="34" rx="34" ry="15" fill="none" stroke="#669df6" stroke-width="2" />
            <ellipse cx="70" cy="36" rx="16" ry="7" fill="none" stroke="#1967d2" stroke-width="2" />
            <text x="64" y="41" fill="#fbbc04" style="font-size: 16px">★</text>
          </svg>
          <svg v-if="s.icon === 'noise' && !props.compact" class="steps-icon noise" :class="{ flash: on(i) }" viewBox="0 0 120 60">
            <rect x="6" y="20" width="108" height="20" rx="4" fill="#9aa0a6" opacity="0.22" />
            <line x1="6" x2="114" y1="30" y2="30" stroke="#202124" stroke-dasharray="5 4" opacity="0.5" />
            <circle v-for="k in 9" :key="k" :cx="6 + k * 12" :cy="30 + Math.sin(k * 2.1) * 8" r="2.6" fill="#4285f4" />
          </svg>
        </div>
        <div v-if="s.tag && !props.compact" class="steps-tag" :style="{ opacity: on(i) ? 1 : 0 }">{{ s.tag }}</div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.steps {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.6rem;
}

.steps-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
}

.steps-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 6.6rem;
  min-height: 8.4rem;
  padding: 0.9rem 0.9rem 0.8rem;
  border: 1.5px solid var(--google-border);
  border-radius: 1rem;
  background: white;
  box-shadow: 0 4px 18px rgba(60, 64, 67, 0.08);
  transition: opacity 0.5s ease, transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), border-color 0.4s ease, background 0.4s ease, color 0.4s ease;
}

.steps-box.hidden {
  opacity: 0;
  transform: translateY(10px);
}

.steps-box.dim {
  opacity: 0.45;
}

.steps-box.lit {
  border-color: var(--google-blue);
  background: var(--google-blue-soft);
  color: var(--google-blue-dark);
}

.steps-n {
  display: grid;
  width: 1.7rem;
  height: 1.7rem;
  margin-bottom: 0.55rem;
  place-items: center;
  border-radius: 0.55rem;
  background: var(--google-blue);
  color: white;
  font-size: 13px;
  font-weight: 700;
}

.steps-box.dim .steps-n {
  background: var(--google-gray);
}

.steps-label {
  font-size: 19px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}

.steps-box small {
  margin-top: 0.2rem;
  color: var(--google-muted);
  font-size: 13px;
}

.steps-icon {
  width: 5.5rem;
  height: auto;
  margin-top: 0.5rem;
}

.steps-icon.noise.flash {
  animation: steps-flash 1.2s ease 0.4s 2;
}

@keyframes steps-flash {
  50% { transform: scale(1.12); filter: drop-shadow(0 0 6px rgba(66, 133, 244, 0.6)); }
}

.steps-arrow {
  align-self: center;
  margin-top: -1.6rem;
  color: var(--google-gray);
  font-size: 22px;
  transition: opacity 0.5s ease;
}

.steps-tag {
  padding: 0.15rem 0.6rem;
  border-radius: 99px;
  background: var(--google-surface);
  color: var(--google-ink);
  font-size: 13px;
  font-weight: 600;
  max-width: 7.2rem;
  text-align: center;
  line-height: 1.3;
  transition: opacity 0.5s ease 0.3s;
}

/* Compact progress strip in the top-right corner */
.steps.compact {
  position: absolute;
  top: 2.7rem;
  right: 4rem;
  width: auto;
  gap: 0.25rem;
}

.steps.compact .steps-cell {
  gap: 0;
}

.steps.compact .steps-box {
  flex-direction: row;
  gap: 0.3rem;
  min-width: 0;
  min-height: 0;
  padding: 0.18rem 0.55rem;
  border-radius: 99px;
  box-shadow: none;
}

.steps.compact .steps-n {
  width: 1.05rem;
  height: 1.05rem;
  margin: 0;
  border-radius: 99px;
  background: var(--google-gray);
  font-size: 10px;
}

.steps.compact .steps-box.lit .steps-n {
  background: var(--google-blue);
}

.steps.compact .steps-label {
  color: var(--google-muted);
  font-size: 12px;
}

.steps.compact .steps-box.lit .steps-label {
  color: var(--google-blue-dark);
}

.steps.compact .steps-arrow {
  margin: 0;
  font-size: 12px;
}
</style>
