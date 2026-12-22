import { useEffect, useState } from 'react'

/**
 * Tracks which section is under the reading line (just below the sticky header) with one
 * IntersectionObserver, so scrolling never triggers per-frame React updates.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const visible = new Map<string, boolean>()
    let raf = 0
    const pick = () => {
      raf = 0
      const first = ids.find((id) => visible.get(id))
      setActive(first ?? null)
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting))
        if (!raf) raf = requestAnimationFrame(pick)
      },
      // a thin band 90px below the top of the viewport acts as the reading line
      { rootMargin: '-90px 0px -60% 0px', threshold: 0 },
    )
    const seen = new Set<string>()
    // lazily rendered sections appear later; observe them once they exist, then stop watching the DOM
    const mo = new MutationObserver(() => observeAll())
    const observeAll = () => {
      ids.forEach((id) => {
        if (seen.has(id)) return
        const el = document.getElementById(id)
        if (el) { io.observe(el); seen.add(id) }
      })
      if (seen.size === ids.length) mo.disconnect()
    }
    mo.observe(document.body, { childList: true, subtree: true })
    observeAll()
    return () => { io.disconnect(); mo.disconnect(); if (raf) cancelAnimationFrame(raf) }
  }, [ids])

  return active
}
