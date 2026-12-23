import { useEffect } from 'react'

// Elements that fade/slide in as they scroll into view, across every page.
const SELECTOR = '.section-title, .kc-card, .cta-band, .benefit-item, .reveal-me'

/**
 * Adds a scroll-reveal animation to cards and section titles inside `root`,
 * including ones rendered later (e.g. after products load). Siblings get a
 * small stagger so grids cascade in.
 */
export default function useAutoReveal(rootSelector, deps = []) {
  useEffect(() => {
    const root = document.querySelector(rootSelector)
    if (!root || !('IntersectionObserver' in window)) return undefined
    document.documentElement.classList.add('kc-reveal-on')

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.08 },
    )

    const prepare = (el) => {
      if (el.classList.contains('reveal') || el.closest('.kc-modal')) return
      const index = el.parentElement ? Array.from(el.parentElement.parentElement?.children ?? []).indexOf(el.parentElement) : 0
      el.style.setProperty('--reveal-delay', `${Math.min(Math.max(index, 0), 7) * 70}ms`)
      el.classList.add('reveal')
      io.observe(el)
    }
    const scan = (node) => {
      if (!(node instanceof Element)) return
      if (node.matches(SELECTOR)) prepare(node)
      node.querySelectorAll(SELECTOR).forEach(prepare)
    }

    scan(root)
    const mo = new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach(scan)))
    mo.observe(root, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
