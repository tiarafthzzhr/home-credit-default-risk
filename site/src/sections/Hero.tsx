import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useReducedMotion } from 'motion/react'
import { LoanDensity } from '@/components/diagrams/LoanDensity'
import { OrganiserLogos } from '@/components/layout/OrganiserLogos'
import { EDA, META, R } from '@/data/research'
import { d5, f5, int, pct } from '@/lib/utils'

const H = R.headline

function AucCounter() {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el || !inView) return
    if (reduce) { el.textContent = f5(H.honestAuc); return }
    // counts up from 0.5 (a coin flip) and always lands exactly on the reported value
    const controls = animate(0.5, H.honestAuc, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { el.textContent = v.toFixed(5) },
      onComplete: () => { el.textContent = f5(H.honestAuc) },
    })
    return () => { controls.stop(); el.textContent = f5(H.honestAuc) }
  }, [inView, reduce])
  return (
    <span className="relative inline-block">
      <span className="sr-only">{f5(H.honestAuc)}</span>
      <span ref={ref} aria-hidden className="tnum">{f5(H.honestAuc)}</span>
    </span>
  )
}

const METRICS = [
  { v: int(H.trainRows), k: 'training applications' },
  { v: pct(EDA.rate, 2), k: 'default rate' },
  { v: `${H.rawColumns} → ${H.modelFeatures}`, k: 'raw columns → model features' },
  { v: String(H.models), k: 'models trained from scratch' },
  { v: `${(H.runtimeMinutes / 60).toFixed(1)} h`, k: `full pipeline (${H.runtimeMinutes} min, T4 GPU)` },
]

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(60%_50%_at_85%_0%,color-mix(in_oklab,var(--accent)_10%,transparent),transparent_70%)]" />
      <div className="shell grid gap-10 pb-12 pt-12 md:pt-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-14 lg:pb-16">
        <div className="grid min-w-0 gap-6">
          <motion.div initial={{ y: 8 }} animate={{ y: 0 }} transition={{ duration: 0.4 }} className="flex w-fit max-w-full flex-col gap-3 rounded-xl border border-border bg-surface p-2.5">
            <OrganiserLogos />
            <span className="min-w-0 px-1 pb-0.5 text-[13.5px] leading-snug">
              <span className="font-medium">{META.competition} · {META.competitionKind}</span>
              <span className="block text-muted-foreground">Organised by {META.organizer}</span>
            </span>
          </motion.div>
          <div className="grid gap-3">
            <motion.h1 id="hero-title" initial={{ y: 12 }} animate={{ y: 0 }} transition={{ duration: 0.5, delay: 0.05 }} className="text-[clamp(40px,6.4vw,72px)] font-semibold leading-[1.02] tracking-[-0.03em]">
              {META.title}
            </motion.h1>
            <motion.p initial={{ y: 10 }} animate={{ y: 0 }} transition={{ duration: 0.5, delay: 0.12 }} className="text-[clamp(19px,2.2vw,24px)] font-medium text-accent">
              {META.subtitle}
            </motion.p>
          </div>
          <motion.p initial={false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 }} className="max-w-[58ch] text-[17px] leading-relaxed text-muted-foreground">
            This study derives 122 features from a single 32-column application table, combines seven models into an ensemble, and applies a second stage that identifies repeat applicants. Author: <span className="text-foreground">{META.author}</span>.
          </motion.p>
          <motion.div initial={false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.28 }} className="flex flex-wrap gap-2.5">
            <a href="#framework" className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[15px] font-medium text-background transition-transform duration-150 hover:-translate-y-px active:translate-y-0">
              View methodology
              <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
            <a href="#results" className="inline-flex items-center rounded-full border border-border-strong px-5 py-2.5 text-[15px] font-medium transition-colors hover:bg-surface-2">View results</a>
          </motion.div>
        </div>

        <motion.aside initial={{ y: 16 }} animate={{ y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }} aria-label="Headline result" className="card relative grid min-w-0 gap-4 p-6 shadow-[var(--shadow)]">
          <div className="flex items-center justify-between gap-3">
            <span className="eyebrow">Headline result</span>
            <span className="chip">ROC-AUC</span>
          </div>
          <div className="font-mono text-[clamp(56px,9vw,92px)] font-medium leading-none tracking-[-0.04em] text-accent">
            <AucCounter />
          </div>
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">
            <span className="text-foreground">Cross-validated ROC-AUC</span> of the seven-model ensemble. A randomly selected defaulter is ranked above a randomly selected non-defaulter in 77% of cases.
          </p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg bg-surface-2 px-3 py-2 text-[13.5px]">
            <span className="font-mono text-accent tnum">{d5(H.stage2Gain)}</span>
            <span className="text-muted-foreground">second-stage improvement, positive in {H.stage2Wins} held-out folds</span>
          </div>
          <figure className="grid gap-1.5">
            <LoanDensity compact height={110} />
            <figcaption className="font-mono text-[11.5px] text-muted-foreground">Density of the credit-to-annuity ratio for cash loans, with default rate by segment.</figcaption>
          </figure>
        </motion.aside>
      </div>

      <div className="shell pb-6">
        <ul aria-label="Project in numbers" className="grid grid-cols-2 overflow-hidden rounded-[14px] border border-border bg-border sm:grid-cols-3 lg:grid-cols-5" style={{ gap: 1 }}>
          {METRICS.map((m, i) => (
            <motion.li key={m.k} initial={{ y: 8 }} animate={{ y: 0 }} transition={{ duration: 0.35, delay: 0.35 + i * 0.06 }} className={`grid gap-0.5 bg-surface px-5 py-4 ${i === METRICS.length - 1 ? 'col-span-2 sm:col-span-1' : ''}`}>
              <span className="font-mono text-[26px] font-medium tracking-tight tnum">{m.v}</span>
              <span className="text-[13px] text-muted-foreground">{m.k}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
