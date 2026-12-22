import { OrganiserLogos } from '@/components/layout/OrganiserLogos'
import { META, SECTIONS } from '@/data/research'

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/50">
      <div className="shell grid gap-8 py-12 md:grid-cols-[1.4fr_1fr]">
        <div className="grid content-start gap-3">
          <span className="text-lg font-semibold">{META.title}</span>
          <p className="max-w-[56ch] text-[14px] leading-relaxed text-muted-foreground">
            A solution to the {META.competition} {META.competitionKind.toLowerCase()}, organised by {META.organizer}. Author: {META.author}.
          </p>
          <OrganiserLogos lazy />
        </div>
        <nav aria-label="Footer" className="grid content-start gap-2">
          <span className="eyebrow">Sections</span>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[14px]">
            {SECTIONS.map((s) => <li key={s.id}><a href={`#${s.id}`} className="text-muted-foreground hover:text-foreground">{s.label}</a></li>)}
            <li><a href="#top" className="text-muted-foreground hover:text-foreground">Back to top ↑</a></li>
          </ul>
        </nav>
      </div>
      <div className="shell flex flex-wrap justify-between gap-2 border-t border-border py-4 text-[12.5px] text-muted-foreground" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))' }}>
        <span>© 2026 {META.author}</span>
        <span>{META.competition} · {META.organizer}</span>
      </div>
    </footer>
  )
}
