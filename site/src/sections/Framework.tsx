import { SectionHeading } from '@/components/research/SectionHeading'
import { Reveal } from '@/components/motion/Reveal'
import { Pipeline } from '@/components/diagrams/Pipeline'
import { CvDiagram } from '@/components/diagrams/CvDiagram'
import { VALIDATION } from '@/data/research'

export function Framework() {
  return (
    <section aria-labelledby="framework-title" className="shell grid gap-12 border-t border-border py-20">
      <SectionHeading id="framework" num="02" kicker="Approach" title="Methodology and system design">
        <p>The complete workflow is implemented in a single notebook, from <span className="code">train.csv</span> and <span className="code">test.csv</span> to <span className="code">submission.csv</span>. Each stage may be selected to display its inputs, outputs and rationale.</p>
      </SectionHeading>

      <Reveal><Pipeline /></Reveal>

      <Reveal className="grid gap-6">
        <div className="grid max-w-3xl gap-2">
          <h3 className="text-2xl font-semibold">Validation protocol</h3>
          <p className="text-[15.5px] leading-relaxed text-muted-foreground">All models are evaluated on applications excluded from their training data. The protocol comprises six components.</p>
        </div>
        <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-12">
          <div className="card p-6"><CvDiagram /></div>
          <ol className="grid content-start gap-x-8 sm:grid-cols-2">
            {VALIDATION.map((v) => (
              <li key={v.t} className="grid content-start gap-1 border-t border-border py-4">
                <span className="text-[15.5px] font-medium">{v.t}</span>
                <span className="text-[14px] leading-relaxed text-muted-foreground">{v.d}</span>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </section>
  )
}
