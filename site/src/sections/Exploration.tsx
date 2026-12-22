import { SectionHeading } from '@/components/research/SectionHeading'
import { Reveal } from '@/components/motion/Reveal'
import { ClassBalance } from '@/components/charts/ClassBalance'
import { RateExplorer } from '@/components/charts/RateExplorer'
import { SignalRanking } from '@/components/charts/SignalRanking'
import { EDA } from '@/data/research'
import { pct } from '@/lib/utils'

function findings() {
  const bins = (k: string) => EDA.rates.find((t) => t.key === k)!.bins
  const ew = bins('EXT_WEIGHTED'), ag = bins('Age (years)'), ct = bins('CREDIT_TERM (credit / annuity)')
  const segs = [...EDA.kde.segs].sort((a, b) => a.r - b.r)
  const ext1 = EDA.columns.find((c) => c.name === 'EXT_SOURCE_1')!.missing
  return [
    { t: 'External scores are the strongest predictors.', d: `Default falls from ${pct(ew[0].r)} in the lowest EXT_WEIGHTED decile to ${pct(ew[ew.length - 1].r)} in the highest, a ${Math.round(ew[0].r / ew[ew.length - 1].r)}× gap.` },
    { t: 'The effect of loan term is non-monotonic.', d: `Default rates in adjacent CREDIT_TERM deciles rise from ${pct(ct[4].r)} to ${pct(ct[5].r)}. The density has 25 peaks, with segment default rates from ${pct(segs[0].r)} to ${pct(segs[segs.length - 1].r)}.` },
    { t: 'Missing values are informative.', d: `EXT_SOURCE_1 is ${pct(ext1, 0)} missing, and DAYS_EMPLOYED uses 365243 as a code for "not employed".` },
    { t: 'Default rates decline with age.', d: `${pct(ag[0].r)} for ages ${ag[0].l} against ${pct(ag[ag.length - 1].r)} for ages ${ag[ag.length - 1].l}.` },
  ]
}

export function Exploration() {
  const F = findings()
  return (
    <section aria-labelledby="data-title" className="shell grid gap-10 border-t border-border py-20">
      <SectionHeading id="data" num="03" kicker="Data" title="Exploratory data analysis">
        <p>The analysis of {EDA.n_train.toLocaleString('en-US')} training applications produced four findings that informed feature engineering and validation design.</p>
      </SectionHeading>

      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal className="card grid content-start gap-4 p-6">
          <h3 className="text-lg font-semibold">Class balance</h3>
          <ClassBalance />
          <p className="text-[14px] leading-relaxed text-muted-foreground">A model that always predicts "no default" would be correct for {pct(1 - EDA.rate, 0)} of applicants while identifying no defaulters. A ranking metric is therefore appropriate, and stratified folds preserve the {pct(EDA.rate, 2)} rate.</p>
        </Reveal>
        <Reveal delay={0.06} className="card grid content-start gap-4 p-6">
          <h3 className="text-lg font-semibold">Key findings</h3>
          <ol className="grid gap-3.5">
            {F.map((f, i) => (
              <li key={f.t} className="grid grid-cols-[28px_1fr] gap-2">
                <span className="font-mono text-[12px] text-accent">0{i + 1}</span>
                <p className="text-[14.5px] leading-relaxed"><span className="font-medium">{f.t}</span> <span className="text-muted-foreground">{f.d}</span></p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal className="card grid content-start gap-4 p-6">
          <div className="grid gap-1">
            <h3 className="text-lg font-semibold">Default rate by feature</h3>
            <p className="text-[14px] leading-relaxed text-muted-foreground">Observed default rates across the groups of the selected feature.</p>
          </div>
          <RateExplorer />
        </Reveal>
        <Reveal delay={0.06} className="card grid content-start gap-4 p-6">
          <div className="grid gap-1">
            <h3 className="text-lg font-semibold">Predictive power of individual features</h3>
            <p className="text-[14px] leading-relaxed text-muted-foreground">ROC-AUC of each feature used individually as a score. Three of the four strongest features were engineered in this study.</p>
          </div>
          <SignalRanking />
        </Reveal>
      </div>
    </section>
  )
}
