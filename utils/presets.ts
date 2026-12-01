import { C } from './chart'

// Data for FracChart (P10, P12, P13) and the two step strips.

const preselect = { key: 'ps', label: 'PreSelect（原版）', color: C.red, labelAt: 'right' as const, pts: [
  { x: 0.1, y: 1.0716 },
  { x: 0.3, y: 1.0635 },
  { x: 0.5, y: 1.0536, sd: 0.0008 },
  { x: 1.0, y: 1.0406, sd: 0.0013 },
] }
const paloma = { key: 'psp', label: 'PreSelect（瞄準 Paloma）', color: C.purple, labelAt: 'left' as const, pts: [
  { x: 0.3, y: 1.0649 },
  { x: 0.5, y: 1.0529 },
  { x: 0.7, y: 1.0460 },
] }
const absolute = { y: [1.03, 1.08] as [number, number], yStep: 0.01, yDigits: 2, baseline: { y: 1.0406, label: '不篩 1.0406' } }

// DCLM slide: differences to each run's own frac1.0 (DCLM 1.0372, PreSelect 1.0406).
const rel = (s: typeof preselect, base: number) => ({ ...s, pts: s.pts.map(p => ({ x: p.x, y: +(p.y - base).toFixed(4) })) })

export const FRAC_PRESETS = {
  preselect: { ...absolute, series: [{ ...preselect, enter: 'draw' as const }] },
  paloma: { ...absolute, series: [{ ...preselect, enter: 'static' as const }, { ...paloma, enter: 'draw' as const }] },
  dclm: {
    y: [-0.006, 0.036] as [number, number],
    yStep: 0.006,
    yDigits: 3,
    delta: true,
    yLabel: 'Δ vs frac 1.0',
    baseline: { y: 0, label: '各自的 frac 1.0' },
    series: [
      { ...rel(preselect, 1.0406), label: 'PreSelect', enter: 'static' as const, faded: true },
      { ...rel(paloma, 1.0406), label: 'PreSelect-Paloma', enter: 'static' as const, faded: true },
      { key: 'dall', label: 'DCLM all', color: C.green, enter: 'draw' as const, labelAt: 'right' as const, pts: [
        { x: 0.1, y: 0.023 },
        { x: 0.3, y: 0.014 },
        { x: 1.0, y: 0 },
      ] },
      { key: 'dweb', label: 'DCLM web', color: C.blue, enter: 'draw' as const, labelAt: 'left' as const, pts: [
        { x: 0.1, y: 0.017 },
        { x: 0.3, y: 0.007 },
        { x: 0.5, y: 0.005 },
        { x: 1.0, y: 0 },
      ] },
    ],
  },
}

export const STEP_PRESETS = {
  regmix: [
    { label: '抽配比', sub: 'Dirichlet' },
    { label: '訓練 proxy', sub: '513 × 150M', icon: 'noise' as const },
    { label: '回歸', sub: 'LightGBM', icon: 'landscape' as const },
    { label: '搜尋', sub: '100 萬候選' },
  ],
  sweep: [
    { label: 'seed', tag: '雜訊 0.0006' },
    { label: 'batch × LR', tag: '524k · 0.02' },
    { label: 'schedule', tag: 'power 1.25 · decay 0.4' },
    { label: 'optimizer', tag: '合併' },
    { label: 'WSD', tag: '分支 ≈ 從頭' },
    { label: 'confirm', tag: '1.0715' },
  ],
}
