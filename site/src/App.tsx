import { createContext, lazy, Suspense, useContext, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Hero } from '@/sections/Hero'
import { Glance } from '@/sections/Glance'
import { Footer } from '@/sections/Footer'
import { useTheme } from '@/hooks/useTheme'

const Problem = lazy(() => import('@/sections/Problem').then((m) => ({ default: m.Problem })))
const Framework = lazy(() => import('@/sections/Framework').then((m) => ({ default: m.Framework })))
const Exploration = lazy(() => import('@/sections/Exploration').then((m) => ({ default: m.Exploration })))
const FeatureEngineering = lazy(() => import('@/sections/FeatureEngineering').then((m) => ({ default: m.FeatureEngineering })))
const Modelling = lazy(() => import('@/sections/Modelling').then((m) => ({ default: m.Modelling })))
const SecondStage = lazy(() => import('@/sections/SecondStage').then((m) => ({ default: m.SecondStage })))
const Results = lazy(() => import('@/sections/Results').then((m) => ({ default: m.Results })))
const Appendix = lazy(() => import('@/sections/Appendix').then((m) => ({ default: m.Appendix })))

/** When true, every deferred section mounts (deep links, in-page navigation, or idle time after load). */
const MountAll = createContext(false)

/**
 * A stable anchor (<div id>) whose heavy content mounts only when it nears the viewport.
 * The reserved min-height keeps scroll positions stable and avoids layout shift.
 */
function Deferred({ id, minH, children }: { id: string; minH: number; children: React.ReactNode }) {
  const all = useContext(MountAll)
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (near || all || !ref.current) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '1200px 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [near, all])
  const placeholder = (loading: boolean) => <div aria-hidden data-loading={loading || undefined} style={{ minHeight: minH }} className="shell border-t border-border" />
  return (
    <div id={id} ref={ref}>
      {near || all ? <Suspense fallback={placeholder(true)}>{children}</Suspense> : placeholder(false)}
    </div>
  )
}

const byHash = (hash: string) => document.getElementById(decodeURIComponent(hash.replace(/^#/, '')))

let stopGuard: (() => void) | null = null

/**
 * Scrolls to a section, then keeps it in place for a few seconds while late layout changes
 * (lazy sections, charts measuring themselves, the mobile menu closing) settle. The guard stops
 * as soon as the visitor scrolls on their own.
 */
function scrollToHash(hash: string, smooth: boolean) {
  stopGuard?.()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const el0 = byHash(hash)
  if (!el0) return
  el0.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto', block: 'start' })
  const realign = () => {
    const el = byHash(hash)
    if (el && Math.abs(el.getBoundingClientRect().top - 84) > 60) el.scrollIntoView({ behavior: 'instant', block: 'start' })
  }
  const main = document.getElementById('main')
  const ro = new ResizeObserver(() => { if (armed) realign() })
  let armed = !smooth
  const arm = window.setTimeout(() => { armed = true; realign() }, smooth && !reduce ? 1100 : 0)
  const stop = () => { window.clearTimeout(arm); window.clearTimeout(end); ro.disconnect(); ['wheel', 'touchstart', 'keydown'].forEach((t) => window.removeEventListener(t, stop)); stopGuard = null }
  const end = window.setTimeout(stop, 4000)
  if (main) ro.observe(main)
  ;['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, stop, { passive: true, once: true }))
  stopGuard = stop
}

export function App() {
  const { theme, toggle } = useTheme()
  const [all, setAll] = useState(false)
  const pending = useRef<{ hash: string; smooth: boolean } | null>(null)

  useEffect(() => {
    // deep link on first load
    if (location.hash.length > 1) { pending.current = { hash: location.hash, smooth: false }; setAll(true) }
    // mount everything once the main thread is idle after load
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    let idle = 0
    const t = window.setTimeout(() => {
      idle = w.requestIdleCallback ? w.requestIdleCallback(() => setAll(true), { timeout: 4000 }) : window.setTimeout(() => setAll(true), 0)
    }, 3500)
    // in-page navigation: mount everything first so the target lands in the right place
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
      const hash = a?.getAttribute('href')
      // leave plain "#" and the skip link (which must move keyboard focus) to the browser
      if (!a || !hash || hash === '#' || hash === '#main' || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
      e.preventDefault()
      history.pushState(null, '', hash)
      pending.current = { hash, smooth: true }
      setAll(true)
      if (all) { scrollToHash(hash, true); pending.current = null }
    }
    const onPop = () => { if (location.hash.length > 1) scrollToHash(location.hash, true) }
    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPop)
    return () => { window.clearTimeout(t); document.removeEventListener('click', onClick); window.removeEventListener('popstate', onPop); void idle }
  }, [all])

  // after sections mount, settle on the pending target (two frames so lazy content has laid out)
  useEffect(() => {
    if (!all || !pending.current) return
    const { hash, smooth } = pending.current
    let tries = 0
    const tick = () => {
      tries++
      const loading = document.querySelector('[data-loading]')
      if (loading && tries < 300) { requestAnimationFrame(tick); return }
      requestAnimationFrame(() => { scrollToHash(hash, smooth); pending.current = null })
    }
    requestAnimationFrame(tick)
  }, [all])

  return (
    <MountAll.Provider value={all}>
      <MotionConfig reducedMotion="user">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-background">Skip to content</a>
        <SiteHeader theme={theme} onToggleTheme={toggle} />
        <main id="main">
          <Hero />
          <Glance />
          <Deferred id="problem" minH={900}><Problem /></Deferred>
          <Deferred id="framework" minH={1500}><Framework /></Deferred>
          <Deferred id="data" minH={1300}><Exploration /></Deferred>
          <Deferred id="features" minH={2000}><FeatureEngineering /></Deferred>
          <Deferred id="models" minH={2400}><Modelling /></Deferred>
          <Deferred id="stage2" minH={1600}><SecondStage /></Deferred>
          <Deferred id="results" minH={1200}><Results /></Deferred>
          <Deferred id="appendix" minH={900}><Appendix /></Deferred>
        </main>
        <Footer />
      </MotionConfig>
    </MountAll.Provider>
  )
}
