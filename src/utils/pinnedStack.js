import { useEffect } from 'react'

import { gsap, motionGated } from '../utils/gsapClient'

/**
 * usePinnedStack — GSAP ScrollTrigger that pins a container and reveals
 * children one-by-one as stacked cards (each slides over the previous with a
 * slight scale-down + rotation offset), then unpins after the last card.
 *
 * Usage:
 *   const ref = usePinnedStack(containerRef, '.stack-card')
 *
 * Gate: only desktop (≥1024px), motion allowed. Mobile/narrow screens keep
 * the normal grid flow untouched.
 */
export const usePinnedStack = (containerRef, selector = '.stack-card', version) => {
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    if (!motionGated()) return
    if (!window.matchMedia('(min-width: 1024px)').matches) return

    const cards = container.querySelectorAll(selector)
    if (cards.length < 2) return // stacking needs at least 2 cards

    // Pin the container while scrolling through cards.
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top 15%',
        // 35% a card: the stack still reads, without the long pinned corridor.
        end: `+=${cards.length * 35}%`,
        pin: true,
        anticipatePin: 1,
        scrub: 0.8,
        invalidateOnRefresh: true,
      },
    })

    cards.forEach((card, i) => {
      if (i === 0) {
        // First card is already visible.
        gsap.set(card, { opacity: 1, y: 0, scale: 1, rotation: 0 })
        return
      }
      // Stack animation: slide up from below, previous card shrinks back.
      tl.to(cards[i - 1], {
        scale: 0.94 - i * 0.01,
        y: -20 * i,
        rotation: (i % 2 === 0 ? 1 : -1) * 1.2,
        opacity: 0.6,
        duration: 1,
        ease: 'none',
      }, i - 1)
        .fromTo(card, {
          y: '100%',
          opacity: 0,
          scale: 0.9,
          zIndex: i + 1,
        }, {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1,
          ease: 'power2.out',
        }, i - 1)
    })

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
      // Reset inline styles so the grid works normally on mobile.
      cards.forEach((c) => gsap.set(c, { clearProps: 'all' }))
    }
    // `version` re-syncs the pin when the card set changes (e.g. filtering
    // remounts the grid), otherwise the trigger stays bound to the removed node.
  }, [containerRef, selector, version])
}
