import { useEffect, useState } from 'react';

/**
 * Tracks viewport tier, reduced-motion preference, and WebGL suitability
 * so mobile and reduced-motion devices receive lightweight yet lush visuals.
 */
export function useDevicePerformance() {
  const [state, setState] = useState(() => {
    if (typeof window === 'undefined') {
      return {
        isMobile: false,
        isTablet: false,
        prefersReducedMotion: false,
        useHeavy3D: true,
      };
    }

    const width = window.innerWidth;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = width < 768;
    const isTablet = width >= 768 && width < 1024;
    const lowCores =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 2;

    return {
      isMobile,
      isTablet,
      prefersReducedMotion: reduced,
      useHeavy3D: !isMobile && !reduced && !lowCores,
    };
  });

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      const width = window.innerWidth;
      const reduced = motionQuery.matches;
      const isMobile = width < 768;
      const isTablet = width >= 768 && width < 1024;
      const lowCores =
        typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 2;

      setState({
        isMobile,
        isTablet,
        prefersReducedMotion: reduced,
        useHeavy3D: !isMobile && !reduced && !lowCores,
      });
    };

    window.addEventListener('resize', update, { passive: true });
    motionQuery.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      motionQuery.removeEventListener('change', update);
    };
  }, []);

  return state;
}
