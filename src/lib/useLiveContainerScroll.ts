'use client';

import { useMotionValue, MotionValue } from 'framer-motion';
import { useEffect } from 'react';

interface ScrollOptions {
  startOffset?: number; // Pixels from top of viewport (e.g. 0 or 80 for sticky headers)
  mode?: 'sticky' | 'reveal';
}

/**
 * Ultra-performance, hardware-accelerated scroll progress tracker.
 * Only measures DOM metrics on actual scroll/touchmove events using a single
 * scheduled animation frame, completely eliminating infinite main-thread layout thrashing.
 */
export function useLiveContainerScroll(
  containerRef: React.RefObject<HTMLElement | null>,
  options: ScrollOptions = {}
): MotionValue<number> {
  const progress = useMotionValue(0);

  const startOff = options.startOffset ?? 0;
  const mode = options.mode ?? 'sticky';

  useEffect(() => {
    let lastProgress = -1;
    let isScheduled = false;
    let rafId: number | null = null;

    const measure = () => {
      isScheduled = false;
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const windowH = window.innerHeight || document.documentElement.clientHeight || 800;

      let val = 0;
      if (mode === 'reveal') {
        const startY = windowH * 0.88;
        const endY = -windowH * 0.08;
        const totalDistance = Math.max(startY - endY, 1);
        const currentDistance = startY - rect.top;
        val = Math.min(Math.max(currentDistance / totalDistance, 0), 1);
      } else {
        const total = el.offsetHeight - windowH + startOff;
        if (total > 0) {
          const current = -(rect.top - startOff);
          val = Math.min(Math.max(current / total, 0), 1);
        }
      }

      if (Math.abs(val - lastProgress) > 0.0005) {
        lastProgress = val;
        progress.set(val);
      }
    };

    const scheduleMeasure = () => {
      if (!isScheduled) {
        isScheduled = true;
        rafId = requestAnimationFrame(measure);
      }
    };

    // Initial measurement
    scheduleMeasure();

    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('touchmove', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    // Lenis listener if available
    const lenis = typeof window !== 'undefined' ? (window as any).__lenis : null;
    if (lenis && typeof lenis.on === 'function') {
      lenis.on('scroll', scheduleMeasure);
    }

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('touchmove', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
      if (lenis && typeof lenis.off === 'function') {
        lenis.off('scroll', scheduleMeasure);
      }
    };
  }, [containerRef, startOff, mode, progress]);

  return progress;
}

