import { SectionHeading } from '@/components/research/SectionHeading'
import { Disclosure } from '@/components/research/Disclosure'
import { DataDictionary } from '@/components/research/DataDictionary'
import { RuntimeChart } from '@/components/charts/RuntimeChart'
import { METHODOLOGY, REFERENCES, RULES, STACK } from '@/data/research'

function Pairs({ rows }: { rows: { k: string; v: string }[] }) {
  return (
    <dl className="grid text-[14.5px]">
      {rows.map((r) => (
        <div key={r.k} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[200px_1fr] sm:gap-6">
          <dt className="font-medium">{r.k}</dt><dd className="text-muted-foreground">{r.v}</dd>
        </div>
      ))}
    </dl>
  )
}

const ITEMS = [
  { t: 'Training methodology', d: 'Seeds, splits, fitting and refit logic', body: <Pairs rows={METHODOLOGY} /> },
  { t: 'Tech stack', d: 'Function of each library', body: <Pairs rows={STACK} /> },
  { t: 'Runtime', d: '503.8 minutes by pipeline stage', body: <RuntimeChart /> },
  { t: 'Data dictionary', d: 'Searchable description of all 34 columns', body: <DataDictionary /> },
  { t: 'Competition rules', d: 'Compliance with each requirement', body: <Pairs rows={RULES.map((r) => ({ k: r.rule, v: `${r.how} ${r.evidence}` }))} /> },
]

export function Appendix() {
  return (
    <section aria-labelledby="appendix-title" className="shell grid gap-10 border-t border-border py-20">
      <SectionHeading id="appendix" kicker="Appendix" title="Technical reference" />
      <div className="border-b border-border">
        {ITEMS.map((i) => (
          <Disclosure key={i.t} className="border-t border-border" summary={
            <span className="grid gap-0.5 py-1 sm:grid-cols-[240px_1fr] sm:items-baseline sm:gap-6">
              <span className="text-[17px] font-medium">{i.t}</span><span className="text-[14.5px] text-muted-foreground">{i.d}</span>
            </span>}>
            <div className="pb-4 pt-2">{i.body}</div>
          </Disclosure>
        ))}
      </div>
      <div className="grid gap-4">
        <h3 className="text-lg font-semibold">References and credits</h3>
        <ol className="grid gap-2.5 text-[14px] md:grid-cols-2 md:gap-x-10">
          {REFERENCES.map((r, i) => (
            <li key={r.text} className="grid grid-cols-[24px_1fr] gap-1">
              <span className="font-mono text-[12px] text-muted-foreground">[{i + 1}]</span>
              <span>
                {r.href ? <a href={r.href} target="_blank" rel="noopener noreferrer" className="link">{r.text}</a> : r.text}
                {r.note && <span className="block text-[13px] text-muted-foreground">{r.note}</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
