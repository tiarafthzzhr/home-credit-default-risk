import { SectionHeading } from '@/components/research/SectionHeading'
import { Reveal } from '@/components/motion/Reveal'
import { Disclosure } from '@/components/research/Disclosure'
import { RepeatDiagram } from '@/components/diagrams/RepeatDiagram'
import { Stage2Results } from '@/components/charts/Stage2Results'
import { R } from '@/data/research'
import { int } from '@/lib/utils'

const SAFEGUARDS = [
  { t: 'Validation-label isolation', d: 'All validation labels are inverted and all test labels are overwritten; the reconstructed pair features must remain identical. This condition is asserted in the notebook.' },
  { t: 'Self-label exclusion', d: `The labels of sampled training rows are inverted; the features of those rows must not change. Verified on ${int(R.leakageTests.pairRows)} rows (pair features) and ${int(R.leakageTests.labelRows)} rows (labelled features).` },
  { t: 'Fold-aware construction', d: 'Labelled matching features for a validation fold are computed from training-fold labels only; test rows use all training labels.' },
  { t: 'Shuffled-label placebo', d: 'With permuted training labels, the improvement of LL over L disappears (−0.00004, 7/15 folds).' },
  { t: 'Pre-specified selection criteria', d: 'A variant is adopted only if it improves performance on the screening splits and on two further splits excluded from selection.' },
]

export function SecondStage() {
  return (
    <section aria-labelledby="stage2-title" className="shell grid gap-10 border-t border-border py-20">
      <SectionHeading id="stage2" num="06" kicker="Second stage" title="Identification of repeat applicants">
        <p>Some individuals submit more than one application, and these additional applications are informative of default risk. They were matched through date differences that remain constant over time, and a compact model was used to correct the ensemble score.</p>
      </SectionHeading>

      <Reveal><Stage2Results /></Reveal>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        <Reveal className="card p-6"><RepeatDiagram /></Reveal>
        <div className="grid content-start gap-6">
          <Reveal delay={0.06} className="card grid content-start gap-4 p-6">
            <h3 className="text-lg font-semibold">Reliability of the matching keys</h3>
            <div className="overflow-x-auto">
              <table className="table-research min-w-[500px]">
                <caption className="sr-only">Identity key tiers with a random-collision control</caption>
                <thead><tr><th scope="col">Tier</th><th scope="col">Key</th><th scope="col" className="num">Matches</th><th scope="col" className="num">By chance</th><th scope="col" className="num">Precision</th></tr></thead>
                <tbody>
                  {R.tiers.map((t) => (
                    <tr key={t.tier} className={t.used ? '' : 'text-muted-foreground'}>
                      <td className="whitespace-nowrap"><span className="font-mono">{t.tier}</span><span className={`block text-[12px] ${t.used ? 'text-accent' : 'text-risk'}`}>{t.used ? 'used' : 'rejected'}</span></td>
                      <td className="text-[13px]">{t.key}</td>
                      <td className="num">{int(t.rows)}</td>
                      <td className="num">{int(t.random)}</td>
                      <td className="num">{t.precisionProxy.toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[13px] leading-relaxed text-muted-foreground">Matches denote applications that share a key with at least one other application. Permuting one key column provides the number of matches expected by chance; precision is estimated as 1 − chance ÷ matches.</p>
          </Reveal>
          <Reveal delay={0.1} className="card p-6">
            <h3 className="mb-1 text-lg font-semibold">Leakage safeguards</h3>
            {SAFEGUARDS.map((s) => (
              <Disclosure key={s.t} className="border-b border-border last:border-0" summary={<span className="text-[14.5px] font-medium">{s.t}</span>}>
                <p className="text-[14px] leading-relaxed text-muted-foreground">{s.d}</p>
              </Disclosure>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
