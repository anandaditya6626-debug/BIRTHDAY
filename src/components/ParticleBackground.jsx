import { useEffect, useMemo, useRef } from 'react';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

/**
 * Triggers a particle burst or firework bloom on the global cosmic canvas.
 */
export function emitCosmicBurst({
  x = typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
  y = typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
  count = 55,
  mode = 'burst',
  palette = null,
} = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('universe-burst', { detail: { x, y, count, mode, palette } })
  );
}

const PETAL_COLORS = ['#F5C9DD', '#D9B8F0', '#F8EACB'];

export default function ParticleBackground({ galaxyMode = false, celebrated = false }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const glowRef = useRef(null);
  const { isMobile, prefersReducedMotion } = useDevicePerformance();

  const petals = useMemo(() => {
    if (prefersReducedMotion) return [];
    const total = isMobile ? 7 : 14;
    return Array.from({ length: total }, (_, idx) => ({
      id: idx,
      left: `${(idx * 7.3 + 4) % 96}%`,
      size: 10 + (idx % 4) * 4,
      duration: `${14 + (idx % 5) * 3}s`,
      delay: `${-(idx * 1.9)}s`,
      driftX: `${(idx % 2 === 0 ? 1 : -1) * (25 + (idx % 4) * 18)}px`,
      color: PETAL_COLORS[idx % PETAL_COLORS.length],
    }));
  }, [isMobile, prefersReducedMotion]);

  // Subtle mouse-responsive radial lighting on desktop
  useEffect(() => {
    if (isMobile || prefersReducedMotion) return undefined;

    const handleMove = (e) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${e.clientX - 240}px, ${e.clientY - 240}px, 0)`;
        glowRef.current.style.opacity = '1';
      }
    };

    const handleLeave = () => {
      pointerRef.current.active = false;
      if (glowRef.current) {
        glowRef.current.style.opacity = '0';
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
    };
  }, [isMobile, prefersReducedMotion]);

  // Single unified canvas loop for stars, floating dust, and burst fireworks
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const starCount = prefersReducedMotion ? 55 : isMobile ? 75 : 140;
    const dustCount = prefersReducedMotion ? 0 : isMobile ? 16 : 34;

    const starColors = ['#F8EACB', '#D9B8F0', '#F5C9DD', '#FFFFFF'];

    const stars = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 1.6,
      baseAlpha: 0.25 + Math.random() * 0.65,
      twinkleSpeed: 0.008 + Math.random() * 0.02,
      phase: Math.random() * Math.PI * 2,
      color: starColors[i % starColors.length],
    }));

    const dust = Array.from({ length: dustCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.1 - Math.random() * 0.25,
      r: 1.2 + Math.random() * 2.2,
      alpha: 0.12 + Math.random() * 0.3,
      color: starColors[i % starColors.length],
    }));

    const bursts = [];

    const handleBurst = (e) => {
      if (prefersReducedMotion) return;
      const { x, y, count = 50, mode = 'burst', palette: customPalette } = e.detail || {};
      const cappedCount = isMobile ? Math.min(count, 40) : count;
      const palette =
        Array.isArray(customPalette) && customPalette.length > 0
          ? customPalette
          : ['#F8EACB', '#D9B8F0', '#F5C9DD', '#8064B8', '#FFFFFF'];

      for (let i = 0; i < cappedCount; i++) {
        const angle =
          mode === 'firework'
            ? (Math.PI * 2 * i) / cappedCount + (Math.random() - 0.5) * 0.25
            : Math.random() * Math.PI * 2;
        const speed =
          mode === 'firework'
            ? 1.8 + Math.random() * 4.8
            : 1.2 + Math.random() * 5.2;

        bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (mode === 'firework' ? 1.1 : 0.4),
          r: 1.4 + Math.random() * 2.6,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.014,
          gravity: mode === 'firework' ? 0.045 : 0.025,
          color: palette[i % palette.length],
        });
      }
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('universe-burst', handleBurst);
    window.addEventListener('resize', handleResize, { passive: true });

    let frameId;
    let tick = 0;

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const alpha = prefersReducedMotion
          ? s.baseAlpha
          : s.baseAlpha * (0.55 + 0.45 * Math.sin(tick * s.twinkleSpeed + s.phase));

        ctx.globalAlpha = Math.max(0.08, Math.min(1, alpha));
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -10) d.y = height + 10;
        if (d.x < -10) d.x = width + 10;
        if (d.x > width + 10) d.x = -10;

        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += b.gravity;
        b.vx *= 0.985;
        b.alpha -= b.decay;

        if (b.alpha <= 0.02) {
          bursts.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = b.alpha;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        frameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener('universe-burst', handleBurst);
      window.removeEventListener('resize', handleResize);
    };
  }, [isMobile, prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-1000"
    >
      {/* Base cosmic gradient shifting warmly when celebrated or in secret galaxy mode */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          background: galaxyMode
            ? 'radial-gradient(circle at 50% 35%, rgba(128, 100, 184, 0.35) 0%, rgba(48, 32, 77, 0.72) 45%, #0c071b 100%)'
            : celebrated
              ? 'radial-gradient(ellipse at 50% 15%, rgba(128, 100, 184, 0.25) 0%, rgba(48, 32, 77, 0.48) 45%, #17112E 100%)'
              : 'radial-gradient(ellipse at 50% 10%, rgba(48, 32, 77, 0.55) 0%, #17112E 65%, #0d081d 100%)',
        }}
      />

      {/* Aurora veil gradients */}
      <div
        className="aurora-layer-1 absolute -top-1/4 -left-1/4 h-[80vh] w-[90vw] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(128,100,184,0.28) 0%, rgba(217,184,240,0.12) 45%, transparent 75%)',
        }}
      />
      <div
        className="aurora-layer-2 absolute -bottom-1/4 -right-1/4 h-[75vh] w-[85vw] rounded-full blur-3xl"
        style={{
          background: galaxyMode
            ? 'radial-gradient(circle, rgba(245,201,221,0.24) 0%, rgba(128,100,184,0.18) 48%, transparent 75%)'
            : 'radial-gradient(circle, rgba(245,201,221,0.16) 0%, rgba(48,32,77,0.24) 48%, transparent 75%)',
        }}
      />

      {/* Mouse-responsive soft moonlight halo (desktop only) */}
      {!isMobile && !prefersReducedMotion && (
        <div
          ref={glowRef}
          className="fixed top-0 left-0 h-[480px] w-[480px] rounded-full opacity-0 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle, rgba(217,184,240,0.11) 0%, rgba(248,234,203,0.04) 38%, transparent 70%)',
          }}
        />
      )}

      {/* Starfield & particle bursts canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Delicate floating flower petals */}
      {petals.map((petal) => (
        <span
          key={petal.id}
          className="petal-float absolute top-0"
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size * 1.35,
            '--duration': petal.duration,
            '--delay': petal.delay,
            '--drift-x': petal.driftX,
          }}
        >
          <svg viewBox="0 0 24 32" className="h-full w-full opacity-60">
            <path
              d="M12 1C18 8 22 16 12 31C2 16 6 8 12 1Z"
              fill={petal.color}
              fillOpacity="0.45"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}
