import { useEffect, type RefObject } from 'react'

/**
 * Scroll reveals and pointer tilt. Content is visible by default: only blocks
 * that start below the fold are hidden, and only when motion is allowed.
 */
export function useSiteMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const node = root.current
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.remove('qc-hidden')
        observer.unobserve(entry.target)
      }
      // Start a little below the fold so blocks are in place as they arrive.
    }, { rootMargin: '0px 0px 20% 0px' })
    for (const block of node.querySelectorAll<HTMLElement>('[data-reveal]')) {
      if (block.getBoundingClientRect().top < window.innerHeight) continue
      block.classList.add('qc-hidden')
      observer.observe(block)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const card = (event.target as Element).closest<HTMLElement>('[data-tilt]')
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--x', String((event.clientX - box.left) / box.width - 0.5))
      card.style.setProperty('--y', String((event.clientY - box.top) / box.height - 0.5))
    }
    const onOut = (event: PointerEvent) => {
      const card = (event.target as Element).closest<HTMLElement>('[data-tilt]')
      if (!card || card.contains(event.relatedTarget as Node | null)) return
      card.style.removeProperty('--x')
      card.style.removeProperty('--y')
    }
    node.addEventListener('pointermove', onMove)
    node.addEventListener('pointerout', onOut)

    return () => {
      observer.disconnect()
      node.removeEventListener('pointermove', onMove)
      node.removeEventListener('pointerout', onOut)
    }
  }, [root])
}
