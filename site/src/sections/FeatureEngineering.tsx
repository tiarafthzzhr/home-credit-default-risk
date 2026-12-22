import { SectionHeading } from '@/components/research/SectionHeading'
import { Reveal } from '@/components/motion/Reveal'
import { SegmentExplorer } from '@/components/research/SegmentExplorer'
import { DecileVsSegment } from '@/components/charts/DecileVsSegment'
import { FeatureExplorer } from '@/components/research/FeatureExplorer'
import { EDA, R } from '@/data/research'
import { int, pct } from '@/lib/utils'

export function FeatureEngineering() {
  const n = EDA.kde.segs.reduce((a, s) => a + s.n, 0)
  return (
    <section aria-labelledby="features-title" className="shell grid gap-10 border-t border-border py-20">
      <SectionHeading id="features" num="04" kicker="Features" title="Feature engineering">
        <p>Ninety features were constructed in addition to the 32 original columns. The principal contribution is derived from the ratio of the loan amount to the instalment.</p>
      </SectionHeading>

      <Reveal className="card grid gap-6 p-6">
        <div className="grid gap-2 lg:max-w-[80ch]">
          <h3 className="text-2xl font-semibold">Multimodal structure of the credit-to-annuity ratio</h3>
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            For a cash loan, the credit-to-annuity ratio approximates the number of instalments, discounted by interest. A Gaussian kernel density estimate over {int(n)} training cash loans (bandwidth {R.segments.bandwidth}, peak prominence ≥ {pct(R.segments.prominence, 0)} of the highest) reveals {R.segments.coarsePeaks} distinct peaks, consistent with standard combinations of term and interest rate. Partitioning at the density minima yields segments whose default rates differ by a factor of seven.
          </p>
        </div>
        <SegmentExplorer />
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <Reveal className="card grid content-start gap-4 p-6">
          <h3 className="text-lg font-semibold">Comparison of deciles and density segments</h3>
          <DecileVsSegment />
        </Reveal>
        <Reveal delay={0.06} className="card grid content-start gap-4 p-6">
          <h3 className="text-lg font-semibold">Derivation of the segment features</h3>
          <ol className="grid gap-3 text-[14.5px]">
            {[
              ['Log ratio', 'log(AMT_CREDIT ÷ AMT_ANNUITY) for cash loans; revolving loans are assigned a separate code.'],
              ['Density and peaks', `gaussian_kde on a 60,000-loan sample, find_peaks with 3% prominence → ${R.segments.coarsePeaks} peaks; a finer estimate identifies ${R.segments.finePeaks}.`],
              ['Segments', 'Boundaries at the density minimum between neighbouring peaks.'],
              ['Features', 'SEG_ID and SEGF_ID (categories), distance to the peak, position inside the segment, local density, implied term and implied annual rate.'],
              ['Models', 'Native categories in LightGBM, CatBoost target statistics, and learned embeddings in the MLP and TabM.'],
            ].map(([k, v], i) => (
              <li key={k} className="grid grid-cols-[26px_1fr] gap-2">
                <span className="grid size-6 place-items-center rounded-full bg-accent-soft font-mono text-[11px] text-accent">{i + 1}</span>
                <p><span className="font-medium">{k}.</span> <span className="text-muted-foreground">{v}</span></p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <Reveal className="grid gap-4">
        <h3 className="text-xl font-semibold">Feature families</h3>
        <FeatureExplorer />
      </Reveal>
    </section>
  )
}
