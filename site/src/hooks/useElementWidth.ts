import { useLayoutEffect, useState } from 'react'

/**
 * Measures an element's content width so custom SVGs can draw at real pixel size
 * (readable text at any width). Returns a callback ref, so it also works for
 * elements that mount later (e.g. after a mobile → desktop layout switch).
 */
export function useElementWidth<T extends HTMLElement>(fallback = 640) {
  const [el, setEl] = useState<T | null>(null)
  const [width, setWidth] = useState(fallback)
  useLayoutEffect(() => {
    if (!el) return
    setWidth(Math.round(el.getBoundingClientRect().width) || fallback)
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width)
      if (w) setWidth((prev) => (Math.abs(prev - w) >= 2 ? w : prev))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [el, fallback])
  return [setEl, width] as const
}
