/** Standard loan terms (months) used by the notebook to infer a term from credit ÷ annuity. */
export const STD_TERMS = [6, 10, 12, 18, 24, 30, 36, 42, 48, 54, 60]

/** Nearest standard term that is ≥ the ratio (notebook logic); undefined above 60. */
export const impliedTerm = (ratio: number) => STD_TERMS.find((t) => t >= ratio)

/**
 * Annual rate r·12 that solves the annuity identity R = (1 − (1+r)^−n) / r by bisection,
 * exactly as in the notebook's implied_rate().
 */
export function impliedAnnualRate(n: number, ratio: number) {
  let lo = 1e-9
  let hi = 0.2
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2
    const f = (1 - Math.pow(1 + mid, -n)) / mid
    if (f < ratio) hi = mid
    else lo = mid
  }
  return 12 * ((lo + hi) / 2)
}
