import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** AUC and other 5-decimal research metrics, e.g. 0.77198 */
export const f5 = (v: number) => v.toFixed(5)
/** Signed 5-decimal delta with a true minus sign, e.g. +0.00175 / −0.00057 */
export const d5 = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toFixed(5)
/** Percentage; the epsilon keeps exact halves such as 2.15 from rounding down in binary floating point. */
export const pct = (v: number, digits = 1) => `${(v * 100 + 1e-9).toFixed(digits)}%`
export const int = (v: number) => v.toLocaleString('en-US')

/** Continuous risk colour: low default rate → research teal, high → risk rose. */
export function riskColor(rate: number, lo = 0.02, hi = 0.16) {
  const t = Math.max(0, Math.min(1, (rate - lo) / (hi - lo)))
  return `color-mix(in oklab, var(--risk) ${Math.round(t * 100)}%, var(--accent))`
}
