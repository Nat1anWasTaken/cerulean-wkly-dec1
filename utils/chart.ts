import { computed, ref, watch } from 'vue'
import { useIsSlideActive, useNav, useSlideContext } from '@slidev/client'

export const C = {
  blue: '#4285f4',
  blueDark: '#1967d2',
  blueMid: '#669df6',
  blueLight: '#aecbfa',
  red: '#ea4335',
  yellow: '#f9ab00',
  green: '#34a853',
  purple: '#a142f4',
  teal: '#12b5cb',
  gray: '#9aa0a6',
  light: '#dadce0',
  ink: '#202124',
  muted: '#5f6368',
}

/** Linear scale: maps [d0, d1] onto [r0, r1]. */
export function linear(d0: number, d1: number, r0: number, r1: number) {
  return (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0)
}

export function range(d0: number, d1: number, step: number) {
  const out: number[] = []
  const n = Math.round((d1 - d0) / step)
  for (let i = 0; i <= n; i++)
    out.push(+(d0 + i * step).toFixed(6))
  return out
}

/** Sample y = fn(t) on [t0, t1] into an SVG path. */
export function fnPath(fn: (t: number) => number, t0: number, t1: number, sx: (v: number) => number, sy: (v: number) => number, n = 120) {
  let d = ''
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n
    d += `${i ? 'L' : 'M'}${sx(t).toFixed(1)},${sy(fn(t)).toFixed(1)}`
  }
  return d
}

export function pointsPath(pts: [number, number][]) {
  return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('')
}

export function signed(v: number, digits = 3) {
  const s = Math.abs(v).toFixed(digits)
  return v > 0 ? `+${s}` : v < 0 ? `−${s}` : s
}

/** Deterministic PRNG so illustrative scatters look the same on every render. */
export function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function normal(rand: () => number) {
  const u = Math.max(rand(), 1e-9)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand())
}

export function gamma(rand: () => number, a: number): number {
  if (a < 1)
    return gamma(rand, a + 1) * rand() ** (1 / a)
  const d = a - 1 / 3
  const c = 1 / Math.sqrt(9 * d)
  for (;;) {
    let x: number
    let v: number
    do {
      x = normal(rand)
      v = 1 + c * x
    } while (v <= 0)
    v = v ** 3
    const u = rand()
    if (Math.log(u) < 0.5 * x * x + d - d * v + d * Math.log(v))
      return d * v
  }
}

/**
 * Animation state for a chart on the current slide.
 * - `entered` flips false → true each time the slide becomes active, so
 *   CSS transitions replay on entry (the root gets `ch-reset` while false).
 * - `at(n)` is true once the slide has reached click n.
 * In print/export mode everything is shown immediately.
 */
export function useStage(replay = true) {
  const { $clicks } = useSlideContext()
  const nav = useNav()
  const active = useIsSlideActive()
  const entered = ref(true)
  watch(active, (v) => {
    if (!v || !replay || nav.isPrintMode.value)
      return
    entered.value = false
    requestAnimationFrame(() => requestAnimationFrame(() => {
      entered.value = true
    }))
  }, { immediate: true })
  const clicks = computed(() => (nav.isPrintMode.value ? 999 : $clicks.value))
  const at = (n = 0) => entered.value && clicks.value >= n
  return { entered, clicks, at }
}

/** DataDecide recipes that appear on P7–P9; colours stay fixed across slides. */
export const RECIPES: Record<string, { label: string, color: string }> = {
  dolma: { label: 'dolma1_7', color: C.blue },
  dclm25: { label: 'dclm 25% + dolma', color: C.purple },
  dclm: { label: 'dclm-baseline', color: C.green },
  fwe: { label: 'fineweb-edu', color: C.red },
  c4: { label: 'c4', color: C.yellow },
}

/** Mixtures that appear on P19–P20. */
export const MIXES: Record<string, { label: string, color: string }> = {
  olmo: { label: 'olmo', color: C.ink },
  fit: { label: 'fit', color: C.blue },
  fitc5: { label: 'fit-code5', color: C.purple },
  top20: { label: 'top20', color: C.gray },
}
