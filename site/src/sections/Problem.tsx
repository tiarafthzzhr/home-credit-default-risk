import { SectionHeading } from '@/components/research/SectionHeading'
import { Reveal } from '@/components/motion/Reveal'
import { RocChart } from '@/components/charts/RocChart'
import { META, R } from '@/data/research'
import { int } from '@/lib/utils'

const FACTS = [
  { k: 'Question', t: 'What is the probability that an applicant will experience payment difficulties?', d: 'TARGET = 1 denotes clients whose payment was more than X days late on at least one of the first Y instalments.' },
  { k: 'Data', t: 'A single table of 32 columns, without a customer identifier', d: `Loan amounts, income, age, employment, region, external scores and credit bureau enquiries, covering ${int(R.headline.trainRows)} training and ${int(R.headline.testRows)} test applications.` },
  { k: 'Metric', t: 'ROC-AUC, a measure of ranking quality', d: 'An AUC of 0.772 indicates that a randomly selected defaulter receives a higher risk score than a randomly selected non-defaulter with a probability of 77.2%.' },
]

export function Problem() {
  return (
    <section aria-labelledby="problem-title" className="shell grid gap-10 border-t border-border py-20">
      <SectionHeading id="problem" num="01" kicker="Problem" title="Problem statement">
        <p>
          Home Credit provides loans to individuals with limited or no credit history. The in-class competition of <span className="text-foreground">{META.competition}</span>, organised by the <span className="text-foreground">{META.organizer}</span>, requires participants to estimate the probability of default for each customer, using a subset of the data from the 2018 Kaggle competition.
        </p>
      </SectionHeading>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <dl className="grid content-start">
          {FACTS.map((f) => (
            <div key={f.k} className="grid gap-1.5 border-b border-border py-5 first:pt-0 last:border-0">
              <dt className="text-[13px] font-medium text-accent">{f.k}</dt>
              <dd className="grid gap-1.5">
                <span className="text-[19px] font-medium leading-snug">{f.t}</span>
                <span className="text-[15px] leading-relaxed text-muted-foreground">{f.d}</span>
              </dd>
            </div>
          ))}
        </dl>
        <Reveal className="card grid content-start gap-3 p-6">
          <h3 className="text-lg font-semibold">Interpretation of the metric</h3>
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">Each point corresponds to a decision threshold. Flagging more applicants identifies more defaulters but also more non-defaulters. The area under the curve summarises performance across all thresholds.</p>
          <RocChart />
        </Reveal>
      </div>
    </section>
  )
}
