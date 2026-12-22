import { SectionHeading } from '@/components/research/SectionHeading'
import { Reveal } from '@/components/motion/Reveal'
import { FoldChart } from '@/components/charts/FoldChart'
import { EDA, LESSONS, LIMITATIONS, R } from '@/data/research'
import { d5, f5, int } from '@/lib/utils'

export function Results() {
  const H = R.headline
  const best = R.models.reduce((a, b) => (b.oofAuc > a.oofAuc ? b : a))
  const ladder = [
    { k: 'Best single feature', v: EDA.uni_auc[0].auc.toFixed(4), note: EDA.uni_auc[0].f.replace('*', '') },
    { k: 'Best single model', v: f5(best.oofAuc), note: best.name },
    { k: 'Seven-model ensemble', v: f5(H.honestAuc), note: 'cross-validated, mean of 5 folds', main: true },
    { k: 'Second-stage improvement', v: d5(H.stage2Gain), note: `${H.stage2Wins} held-out folds improved` },
  ]
  return (
    <section aria-labelledby="results-title" className="shell grid gap-12 border-t border-border py-20">
      <SectionHeading id="results" num="07" kicker="Results" title="Results and discussion">
        <p>The ensemble achieved a cross-validated ROC-AUC of {f5(H.honestAuc)} using a single table and no external data. The complete procedure, including the submission file of {int(H.testRows)} rows, is reproducible from one notebook.</p>
      </SectionHeading>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-12">
        <dl className="grid content-start">
          {ladder.map((t) => (
            <div key={t.k} className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-border py-4 first:pt-0 last:border-0">
              <dt><span className="block text-[16px] font-medium">{t.k}</span><span className="text-[13.5px] text-muted-foreground">{t.note}</span></dt>
              <dd className={`font-mono tracking-tight tnum ${t.main ? 'text-[34px] font-medium text-accent' : 'text-[22px]'}`}>{t.v}</dd>
            </div>
          ))}
        </dl>
        <Reveal className="card grid content-start gap-3 p-6">
          <h3 className="text-lg font-semibold">Ensemble AUC per fold</h3>
          <FoldChart />
        </Reveal>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
        <div className="grid content-start gap-5">
          <h3 className="text-2xl font-semibold">Key lessons</h3>
          <ul className="grid gap-5">
            {LESSONS.map((l) => (
              <li key={l.t} className="grid gap-1"><p className="text-[16.5px] font-medium">{l.t}</p><p className="text-[15px] leading-relaxed text-muted-foreground">{l.d}</p></li>
            ))}
          </ul>
        </div>
        <div className="grid content-start gap-5">
          <h3 className="text-2xl font-semibold">Limitations</h3>
          <ul className="grid gap-4">
            {LIMITATIONS.map((l) => (
              <li key={l.t} className="text-[14.5px] leading-relaxed text-muted-foreground"><span className="font-medium text-foreground">{l.t}.</span> {l.d}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-3 border-t border-border pt-8 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
        <div className="grid gap-3">
          <h3 className="text-2xl font-semibold">Future work</h3>
          <p className="text-[15.5px] leading-relaxed text-muted-foreground">
            <a href="https://arxiv.org/abs/2207.01848" target="_blank" rel="noopener noreferrer" className="link">TabPFN</a>, a pretrained model for tabular data, is a candidate for an eighth ensemble member. Its learning mechanism differs from that of gradient-boosted trees, and the contribution of TabM suggests that architectural diversity benefits this ensemble. As pretrained models were not permitted in the competition, all seven models were trained from scratch.
          </p>
        </div>
      </div>
    </section>
  )
}
