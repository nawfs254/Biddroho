'use client';

import { useMotionValue, useSpring, MotionValue } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface ScrollOptions {
  startOffset?: number; // Pixels from top of viewport (e.g. 0 or 80 for sticky headers)
  mode?: 'sticky' | 'reveal';
  smooth?: boolean; // Default true: applies crisp 120Hz spring smoothing to bridge touch jitter
}

/**
 * Ultra-performance, zero-reflow, hardware-interpolated scroll progress tracker.
 *
 * 1. Geometry is cached via ResizeObserver + mount/resize: NEVER calls getBoundingClientRect() during scroll!
 * 2. Reads window.scrollY directly: zero layout thrashing, 0ms main-thread stall.
 * 3. Uses a crisp, low-mass spring to bridge mobile touch-event quantization into 60-120fps motion.
 */
export function useLiveContainerScroll(
  containerRef: React.RefObject<HTMLElement | null>,
  options: ScrollOptions = {}
): MotionValue<number> {
  const rawProgress = useMotionValue(0);

  const startOff = options.startOffset ?? 0;
  const mode = options.mode ?? 'sticky';
  const shouldSmooth = options.smooth ?? true;

  // Tight, responsive spring: bridges touch-sampling gaps smoothly without rubbery lag
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 420,
    damping: 38,
    mass: 0.1,
    restDelta: 0.0005,
  });

  const geoRef = useRef({
    top: 0,
    height: 0,
    windowH: 800,
    initialized: false,
  });

  useEffect(() => {
    let lastVal = -1;
    let isScheduled = false;
    let rafId: number | null = null;

    const computeVal = () => {
      const { top, height, windowH } = geoRef.current;
      const scrollY = window.scrollY || window.pageYOffset || 0;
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

    const measure = () => {
      isScheduled = false;
      const val = computeVal();
      if (Math.abs(val - lastVal) > 0.0005) {
        lastVal = val;
        rawProgress.set(val);
      }
    };

    const updateGeometry = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollY = window.scrollY || window.pageYOffset || 0;
      geoRef.current = {
        top: rect.top + scrollY,
        height: el.offsetHeight,
        windowH: window.innerHeight || document.documentElement.clientHeight || 800,
        initialized: true,
      };
      const val = computeVal();
      lastVal = val;
      rawProgress.set(val);
      if (!geoRef.current.initialized || scrollY === 0) {
        smoothProgress.jump(val);
      }
    };

    const scheduleMeasure = () => {
      if (!isScheduled) {
        isScheduled = true;
        rafId = requestAnimationFrame(measure);
      }
    };

    // Initial geometry calculation
    updateGeometry();
    // Sync spring immediately on initial mount so y=0 starts at exact progress
    smoothProgress.jump(rawProgress.get());

    // Watch container & document body for any hydration/mobile height shifts
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        updateGeometry();
      });
      if (containerRef.current) ro.observe(containerRef.current);
      if (document.body) ro.observe(document.body);
    }

    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('touchmove', scheduleMeasure, { passive: true });
    window.addEventListener('resize', updateGeometry, { passive: true });
    window.addEventListener('orientationchange', updateGeometry, { passive: true });

    const lenis = typeof window !== 'undefined' ? (window as any).__lenis : null;
    if (lenis && typeof lenis.on === 'function') {
      lenis.on('scroll', scheduleMeasure);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('touchmove', scheduleMeasure);
      window.removeEventListener('resize', updateGeometry);
      window.removeEventListener('orientationchange', updateGeometry);
      if (lenis && typeof lenis.off === 'function') {
        lenis.off('scroll', scheduleMeasure);
      }
    };
  }, [containerRef, startOff, mode, rawProgress, smoothProgress]);

  return shouldSmooth ? smoothProgress : rawProgress;
}
