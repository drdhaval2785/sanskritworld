'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export function LegacySliderInit() {
  const pathname = usePathname()

  useEffect(() => {
    let cancelled = false
    let attempts = 0

    const tryInit = () => {
      if (cancelled) return
      const $ = (window as any).jQuery || (window as any).$
      if (!$) {
        if (attempts++ < 50) setTimeout(tryInit, 50)
        return
      }

      // Elements expected on current page. If the page has none of the targets,
      // we still want to init superfish on the sidebar, so we never "finish" too early.
      const hasSlider = $('#slider').length > 0
      const hasBrand = $('#brandslider').length > 0
      const hasReview = $('#review_slider').length > 0
      const hasMenu = $('ul.sf-menu').length > 0

      try {
        // Nivo slider (home top banner) — guard via plugin-internal state
        if (hasSlider && typeof $.fn.nivoSlider === 'function') {
          const $nivo = $('#slider')
          if (!$nivo.data('nivo:vars') && !$nivo.hasClass('nivo-initialized')) {
            $nivo.nivoSlider()
            $nivo.addClass('nivo-initialized')
          }
        }

        const slideOpts = {
          start: 1,
          generateNextPrev: true,
          effect: 'slide',
          hoverPause: true,
          autoHeight: true,
          slideSpeed: 700,
          generatePagination: false,
        }

        if (hasBrand && typeof $.fn.slides === 'function') {
          const $brand = $('#brandslider')
          if (!$brand.hasClass('slides-initialized')) {
            $brand.slides(slideOpts)
            $brand.addClass('slides-initialized')
          }
        }

        if (hasReview && typeof $.fn.slides === 'function') {
          const $review = $('#review_slider')
          if (!$review.hasClass('slides-initialized')) {
            $review.slides(slideOpts)
            $review.addClass('slides-initialized')
          }
        }

        // Superfish (sidebar Categories / Authors)
        if (hasMenu && typeof $.fn.superfish === 'function') {
          $('ul.sf-menu').each(function (this: any) {
            const $menu = $(this)
            if ($menu.hasClass('sf-initialized')) return
            if (typeof $.fn.supersubs === 'function') {
              $menu.supersubs({ minWidth: 18, extraWidth: 1 })
            }
            $menu.superfish()
            $menu.addClass('sf-initialized')
          })
        }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn('Legacy slider init error:', e)
      }

      // Retry a few times in case React hasn't committed all target elements yet.
      // Cap attempts so we don't loop forever on pages without sliders.
      const pageHasTargets = hasSlider || hasBrand || hasReview || hasMenu
      if (!pageHasTargets && attempts++ < 20) {
        setTimeout(tryInit, 50)
      }
    }

    const t = setTimeout(tryInit, 0)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [pathname])

  return null
}
