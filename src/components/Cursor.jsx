import { useEffect, useRef } from 'react'

import { gsap, motionGated } from '../utils/gsapClient'

/**
 * Blueprint Reticle — a measurement-style pointer cursor.
 *
 * Two faint full-viewport guide lines track the pointer like graph-paper axes,
 * a corner-bracketed reticle box sits at the point, and a live mono coordinate
 * readout shows the current x · y. Hovering a compact target (link, button,
 * card) snaps the reticle to enclose that element's bounding box and swaps the
 * readout to its W × H, then releases on leave. Everything is white composited
 * with `mix-blend-difference`, so it stays visible on the paper sections and
 * the dark theater alike. Touch, narrow screens, reduced motion and save-data
 * visitors never see it; the native cursor stays put.
 */

// ─── Sizing & timing ──────────────────────────────────────────────────────────
const IDLE = 30 // default reticle size, centred on the pointer
const LINE_LAG = { duration: 0.4, ease: 'power3.out' }
const SNAP = { duration: 0.4, ease: 'power3.out' }
// Only enclose reasonably compact targets; big sections keep the idle reticle
// so the readout still snaps to them but the box never swallows the screen.
const MAX_W = 560
const MAX_H = 420

function targetInfo(el) {
  if (!el) return null
  const tag = el.closest('[data-cursor], a, button, input, select, .stack-card, .reticle-target')
  if (!tag) return null
  const rect = tag.getBoundingClientRect()
  const label = tag.getAttribute('data-cursor') || tag.tagName.toLowerCase()
  const compact = rect.width <= MAX_W && rect.height <= MAX_H
  return { el: tag, rect, label, compact }
}

const Cursor = () => {
  const rootRef = useRef(null)
  const hRef = useRef(null)
  const vRef = useRef(null)
  const boxRef = useRef(null)
  const plusRef = useRef(null)
  const labelRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const hLine = hRef.current
    const vLine = vRef.current
    const box = boxRef.current
    const plus = plusRef.current
    const label = labelRef.current
    if (!root || !hLine || !vLine || !box || !plus || !label) return

    // Gate: only wide + fine pointer + motion allowed.
    const fine = window.matchMedia('(pointer: fine)')
    const wide = window.matchMedia('(min-width: 900px)')
    if (!fine.matches || !wide.matches || !motionGated()) return

    document.documentElement.classList.add('cursor-hidden')
    gsap.set(root, { autoAlpha: 0 })
    gsap.set(box, { width: IDLE, height: IDLE })

    const xH = gsap.quickTo(hLine, 'y', LINE_LAG)
    const yV = gsap.quickTo(vLine, 'x', LINE_LAG)
    // Position the box with transforms, not left/top: left/top are layout
    // properties, so writing them between the bounding-rect reads below would
    // force a synchronous layout. x/y stay on the compositor.
    const boxX = gsap.quickTo(box, 'x', SNAP)
    const boxY = gsap.quickTo(box, 'y', SNAP)
    const xP = gsap.quickTo(plus, 'x', { duration: 0.12 })
    const yP = gsap.quickTo(plus, 'y', { duration: 0.12 })

    let hovered = null // element the box is currently enclosing, or null

    // Latest pointer state, flushed once per animation frame. Without this,
    // `targetInfo` reads a bounding rect on every `pointermove`, which fires up
    // to ~250 Hz on a high-polling mouse and thrashes layout at that rate.
    let px = 0
    let py = 0
    let ptarget = null
    let frame = 0

    const render = () => {
      frame = 0
      xH(py)
      yV(px)
      xP(px)
      yP(py)

      const info = targetInfo(ptarget)

      if (info && info.compact) {
        // Enclose the target.
        if (hovered !== info.el) {
          hovered = info.el
          gsap.to(box, { width: info.rect.width, height: info.rect.height, ...SNAP })
        }
        boxX(info.rect.left)
        boxY(info.rect.top)
        label.textContent = `${Math.round(info.rect.width)} × ${Math.round(info.rect.height)}`
      } else {
        // Idle reticle centred on the pointer.
        if (hovered) {
          hovered = null
          gsap.to(box, { width: IDLE, height: IDLE, ...SNAP })
        }
        boxX(px - IDLE / 2)
        boxY(py - IDLE / 2)
        label.textContent = `${Math.round(px)} · ${Math.round(py)}`
      }
    }

    const onMove = (e) => {
      px = e.clientX
      py = e.clientY
      ptarget = e.target
      if (gsap.getProperty(root, 'opacity') === 0) gsap.to(root, { autoAlpha: 1, duration: 0.3 })
      if (!frame) frame = requestAnimationFrame(render)
    }

    // Press feedback: brackets bite inward.
    const onDown = () => {
      gsap.to(box, { scale: hovered ? 0.96 : 0.7, duration: 0.12, ease: 'power2.out' })
      gsap.to(plus, { scale: 1.6, duration: 0.12 })
    }
    const onUp = () => {
      gsap.to(box, { scale: 1, duration: 0.4, ease: 'back.out(2.5)' })
      gsap.to(plus, { scale: 1, duration: 0.3 })
    }

    // Passive: nothing here calls preventDefault(), so the browser needn't block
    // the gesture waiting on a layout-reading handler.
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.classList.remove('cursor-hidden')
      gsap.set([hLine, vLine, box, plus], { clearProps: 'all' })
    }
  }, [])

  const blend = { mixBlendMode: 'difference' }

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none"
      style={{ ...blend, willChange: 'opacity' }}
    >
      {/* Graph-paper guide lines */}
      <div ref={hRef} className="absolute left-0 top-0 h-px w-full bg-white/20" />
      <div ref={vRef} className="absolute left-0 top-0 w-px h-full bg-white/20" />

      {/* Measurement box with L-shaped corner brackets */}
      <div ref={boxRef} className="absolute left-0 top-0 text-white">
        <span className='absolute left-0 top-0 h-3 w-3 border-t-2 border-l-2 border-current' />
        <span className='absolute right-0 top-0 h-3 w-3 border-t-2 border-r-2 border-current' />
        <span className='absolute left-0 bottom-0 h-3 w-3 border-b-2 border-l-2 border-current' />
        <span className='absolute right-0 bottom-0 h-3 w-3 border-b-2 border-r-2 border-current' />
        <span
          ref={labelRef}
          className='absolute left-0 -top-4 whitespace-nowrap font-mono text-[0.55rem] tracking-widest tabular-nums'
        />
      </div>

      {/* Exact-point crosshair */}
      <div ref={plusRef} className="absolute left-0 top-0 flex items-center justify-center text-white">
        <span className="absolute h-3 w-px bg-current" />
        <span className="absolute h-px w-3 bg-current" />
      </div>
    </div>
  )
}

export default Cursor
