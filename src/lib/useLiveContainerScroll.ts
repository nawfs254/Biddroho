'use client';

import { useMotionValue, useSpring, MotionValue } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface ScrollOptions {
  startOffset?: number; // Pixels from top of viewport (e.g. 0 or 80 for sticky headers)
  mode?: 'sticky' | 'reveal';
  smooth?: boolean; // Default true: applies 120Hz spring physics to eliminate touch jitter
}

/**
 * Ultra-performance, zero-reflow, hardware-interpolated scroll progress tracker.
 *
 * 1. Geometry is cached on mount & resize: NEVER calls getBoundingClientRect() during scroll!
 * 2. Reads window.scrollY directly: zero layout thrashing, 0ms main thread stall.
 * 3. Spring physics (useSpring): eliminates touch-event stepping and guarantees butter-smooth 60-120fps.
 */
export function useLiveContainerScroll(
  containerRef: React.RefObject<HTMLElement | null>,
  options: ScrollOptions = {}
): MotionValue<number> {
  const rawProgress = useMotionValue(0);

  const startOff = options.startOffset ?? 0;
  const mode = options.mode ?? 'sticky';
  const shouldSmooth = options.smooth ?? true;

  // Spring physics interpolation converts choppy touch scroll ticks into buttery fluid 120fps motion
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 280,
    damping: 32,
    mass: 0.15,
    restDelta: 0.0005,
  });

  const geoRef = useRef({
    top: 0,
    height: 0,
    windowH: 800,
  });

  useEffect(() => {
    let lastVal = -1;
    let isScheduled = false;
    let rafId: number | null = null;

    const updateGeometry = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollY = window.scrollY || window.pageYOffset || 0;
      geoRef.current = {
        top: rect.top + scrollY,
        height: el.offsetHeight,
        windowH: window.innerHeight || document.documentElement.clientHeight || 800,
      };
      measure();
    };

    const measure = () => {
      isScheduled = false;
      const { top, height, windowH } = geoRef.current;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const rectTop = top - scrollY;

      let val = 0;
      if (mode === 'reveal') {
        const startY = windowH * 0.88;
        const endY = -windowH * 0.08;
        const totalDistance = Math.max(startY - endY, 1);
        const currentDistance = startY - rectTop;
        val = Math.min(Math.max(currentDistance / totalDistance, 0), 1);
      } else {
        const total = height - windowH + startOff;
        if (total > 0) {
          const current = -(rectTop - startOff);
          val = Math.min(Math.max(current / total, 0), 1);
        }
      }

      if (Math.abs(val - lastVal) > 0.0005) {
        lastVal = val;
        rawProgress.set(val);
      }
    };

    const scheduleMeasure = () => {
      if (!isScheduled) {
        isScheduled = true;
        rafId = requestAnimationFrame(measure);
      }
    };

    // Calculate initial geometry and start measuring
    updateGeometry();

    // Event listeners
    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('touchmove', scheduleMeasure, { passive: true });
    window.addEventListener('resize', updateGeometry, { passive: true });
    window.addEventListener('orientationchange', updateGeometry, { passive: true });

    // In case fonts/images shift page layout slightly after load
    const timer = setTimeout(updateGeometry, 500);

    return () => {
      clearTimeout(timer);
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('touchmove', scheduleMeasure);
      window.removeEventListener('resize', updateGeometry);
      window.removeEventListener('orientationchange', updateGeometry);
    };
  }, [containerRef, startOff, mode, rawProgress]);

  return shouldSmooth ? smoothProgress : rawProgress;
}

