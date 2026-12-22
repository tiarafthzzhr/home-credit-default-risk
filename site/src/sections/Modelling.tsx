import { SectionHeading } from '@/components/research/SectionHeading'
import { Reveal } from '@/components/motion/Reveal'
import { ModelComparison } from '@/components/charts/ModelComparison'
import { SplitStrip } from '@/components/charts/SplitStrip'
import { Heatmap } from '@/components/diagrams/Heatmap'
import { SchemeExplorer } from '@/components/charts/SchemeExplorer'
import { AblationChart } from '@/components/charts/AblationChart'
import { R } from '@/data/research'
import { d5, f5 } from '@/lib/utils'

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Reveal className="grid max-w-3xl gap-2 pt-4">
      <h3 className="text-2xl font-semibold">{title}</h3>
      <p className="text-[15.5px] leading-relaxed text-muted-foreground">{children}</p>
    </Reveal>
  )
}

export function Modelling() {
  const [hc, , , bag] = R.schemes
  return (
    <section aria-labelledby="models-title" className="shell grid gap-8 border-t border-border py-20">
      <SectionHeading id="models" num="05" kicker="Models" title="Model development and ensembling">
        <p>Five gradient-boosting models and two neural networks were trained with repeated 5-fold cross-validation and combined on the basis of their out-of-fold (OOF) predictions.</p>
      </SectionHeading>

      <Step title="Base models">The architecture, training protocol and ensemble role of each model are presented below.</Step>
      <Reveal><ModelComparison /></Reveal>

      <div id="ensemble" className="scroll-mt-20">
        <Step title="Ensemble construction">Ensemble weights were determined by hill-climbing with 60 greedy steps on rank-transformed OOF predictions. Four weighting schemes were compared, with weights estimated on four folds and evaluated on the fifth.</Step>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Reveal className="card grid content-start gap-4 p-6">
          <div className="grid gap-1">
            <h4 className="text-lg font-semibold">Correlation between models</h4>
            <p className="text-[14px] text-muted-foreground">Rank correlation of OOF predictions. The two neural networks exhibit the lowest correlation with the tree-based models.</p>
          </div>
          <Heatmap />
        </Reveal>
        <Reveal delay={0.06} className="card grid content-start gap-4 p-6">
          <h4 className="text-lg font-semibold">Comparison of weighting schemes</h4>
          <SchemeExplorer />
          <p className="border-t border-border pt-4 text-[14.5px] leading-relaxed">
            <span className="font-medium">Selected scheme: hill-climbing.</span> <span className="text-muted-foreground">The pre-specified rule required an improvement of at least <span className="font-mono text-foreground">{R.schemeThreshold.toFixed(4)}</span> to adopt an alternative. Bagged hill-climbing achieved {f5(bag.honestAuc)}, compared with {f5(hc.honestAuc)}, a difference of {d5(bag.diffVsHc)}.</span>
          </p>
        </Reveal>
      </div>

      <Step title="Contribution analysis">Two factors were examined: the contribution of each model and the averaging of predictions over multiple fold partitions.</Step>
      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal className="card grid content-start gap-3 p-6">
          <h4 className="text-lg font-semibold">Ablation study</h4>
          <p className="text-[14px] leading-relaxed text-muted-foreground">LightGBM deep and TabM provide the largest contributions. The removal of any other model changes the AUC by at most 0.00003.</p>
          <AblationChart />
        </Reveal>
        <Reveal delay={0.06} className="card grid content-start gap-3 p-6">
          <h4 className="text-lg font-semibold">Effect of repeated cross-validation</h4>
          <p className="text-[14px] leading-relaxed text-muted-foreground">For all seven models, the averaged prediction outperformed every individual split recorded.</p>
          <SplitStrip />
        </Reveal>
      </div>
    </section>
  )
}
