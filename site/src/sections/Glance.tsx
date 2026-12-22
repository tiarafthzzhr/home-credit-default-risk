import { CHAPTERS } from '@/data/research'

/** The case study in one view: every chapter with its main finding, doubling as the table of contents. */
export function Glance() {
  return (
    <section id="glance" aria-labelledby="glance-title" className="shell grid gap-6 pb-16 pt-10">
      <h2 id="glance-title" className="text-2xl font-semibold">Overview of the study</h2>
      <ol className="border-t border-border">
        {CHAPTERS.map((c, i) => (
          <li key={c.id} className="border-b border-border">
            <a href={`#${c.id}`} className="group grid grid-cols-[32px_1fr_auto] items-baseline gap-x-3 gap-y-1 py-4 transition-colors hover:bg-surface md:grid-cols-[48px_180px_1fr_150px] md:gap-x-6">
              <span className="font-mono text-[13px] text-accent tnum">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-[17px] font-medium group-hover:text-accent">{c.label}</span>
              <span className="order-last col-span-2 col-start-2 text-[15px] leading-relaxed text-muted-foreground md:order-none md:col-span-1 md:col-start-auto">{c.finding}</span>
              <span className="text-right font-mono text-[15px] tnum">{c.figure}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}
