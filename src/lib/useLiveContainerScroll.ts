'use client';

import { useMotionValue, MotionValue } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface ScrollOptions {
  startOffset?: number; // Pixels from top of viewport (e.g. 0 or 80 for sticky headers)
  mode?: 'sticky' | 'reveal';
}

/**
 * Ultra-responsive, 1:1 hardware-locked scroll progress tracker for mobile & desktop.
 *
 * - Caches container geometry via ResizeObserver / resize / visualViewport: ZERO reflows during scroll.
 * - Uses an active-gesture requestAnimationFrame watcher during scroll/touch/momentum so
 *   iOS Safari, Android Chrome, and in-app WebViews update at full 60-120fps even when
 *   native `scroll` events are throttled during inertial flicks.
 * - Auto-sleeps after ~400ms of zero scroll movement (0% idle CPU usage).
 * - Direct 1:1 MotionValue updates without artificial spring lag so animations stay locked
 *   to sticky containers and native touch momentum.
 */
export function useLiveContainerScroll(
  containerRef: React.RefObject<HTMLElement | null>,
  options: ScrollOptions = {}
): MotionValue<number> {
  const progress = useMotionValue(0);

  const startOff = options.startOffset ?? 0;
  const mode = options.mode ?? 'sticky';

  const geoRef = useRef({
    top: 0,
    height: 0,
    windowH: 800,
  });

  useEffect(() => {
    let lastVal = -1;
    let lastScrollY = -1;
    let lastMoveTime = 0;
    let rafId: number | null = null;
    let isLoopRunning = false;

    const getScrollY = () =>
      window.scrollY ??
      window.pageYOffset ??
      document.documentElement?.scrollTop ??
      document.body?.scrollTop ??
      0;

    const computeVal = (scrollY: number) => {
      const { top, height, windowH } = geoRef.current;
      const rectTop = top - scrollY;

      if (mode === 'reveal') {
        const startY = windowH * 0.88;
        const endY = -windowH * 0.08;
        const totalDistance = Math.max(startY - endY, 1);
        const currentDistance = startY - rectTop;
        return Math.min(Math.max(currentDistance / totalDistance, 0), 1);
      }

      const total = height - windowH + startOff;
      if (total > 0) {
        const current = -(rectTop - startOff);
        return Math.min(Math.max(current / total, 0), 1);
      }
      return 0;
    };

    const syncProgress = () => {
      const scrollY = getScrollY();
      const val = computeVal(scrollY);
      if (Math.abs(val - lastVal) > 0.0002) {
        lastVal = val;
        progress.set(val);
      }
      return scrollY;
    };

    const tick = (now: number) => {
      const scrollY = syncProgress();
      if (scrollY !== lastScrollY) {
        lastScrollY = scrollY;
        lastMoveTime = now;
      }

      // Keep running smoothly at 60/120fps during active touch/momentum scrolling;
      // go completely idle 450ms after scrolling stops (0% idle CPU).
      if (now - lastMoveTime < 450) {
        rafId = requestAnimationFrame(tick);
      } else {
        isLoopRunning = false;
        rafId = null;
      }
    };

    const wakeLoop = () => {
      lastMoveTime = performance.now();
      syncProgress();
      if (!isLoopRunning) {
        isLoopRunning = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const updateGeometry = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollY = getScrollY();
      geoRef.current = {
        top: rect.top + scrollY,
        height: el.offsetHeight,
        windowH:
          window.visualViewport?.height ||
          window.innerHeight ||
          document.documentElement?.clientHeight ||
          800,
      };
      syncProgress();
    };

    // Initial measurement
    updateGeometry();

    // Observe layout shifts (e.g. hydration resize, fonts, images)
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateGeometry);
      if (containerRef.current) ro.observe(containerRef.current);
      if (document.body) ro.observe(document.body);
    }

    window.addEventListener('scroll', wakeLoop, { passive: true });
    document.addEventListener('scroll', wakeLoop, { passive: true });
    window.addEventListener('touchstart', wakeLoop, { passive: true });
    window.addEventListener('touchmove', wakeLoop, { passive: true });
    window.addEventListener('touchend', wakeLoop, { passive: true });
    window.addEventListener('wheel', wakeLoop, { passive: true });
    window.addEventListener('resize', updateGeometry, { passive: true });
    window.addEventListener('orientationchange', updateGeometry, { passive: true });
    window.visualViewport?.addEventListener('resize', updateGeometry, { passive: true });

    let attachedLenis: any = null;
    const attachLenis = () => {
      const lenis = typeof window !== 'undefined' ? (window as any).__lenis : null;
      if (lenis && typeof lenis.on === 'function' && lenis !== attachedLenis) {
        attachedLenis = lenis;
        lenis.on('scroll', wakeLoop);
      }
    };
    attachLenis();
    window.addEventListener('lenis-ready', attachLenis);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('scroll', wakeLoop);
      document.removeEventListener('scroll', wakeLoop);
      window.removeEventListener('touchstart', wakeLoop);
      window.removeEventListener('touchmove', wakeLoop);
      window.removeEventListener('touchend', wakeLoop);
      window.removeEventListener('wheel', wakeLoop);
      window.removeEventListener('resize', updateGeometry);
      window.removeEventListener('orientationchange', updateGeometry);
      window.visualViewport?.removeEventListener('resize', updateGeometry);
      window.removeEventListener('lenis-ready', attachLenis);
      if (attachedLenis && typeof attachedLenis.off === 'function') {
        attachedLenis.off('scroll', wakeLoop);
      }
    };
  }, [containerRef, startOff, mode, progress]);

  return progress;
}
