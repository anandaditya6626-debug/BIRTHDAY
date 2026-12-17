import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { birthdayContent } from '../data/birthdayContent';
import { useDevicePerformance } from '../hooks/useDevicePerformance';
import { emitCosmicBurst } from './ParticleBackground';

/**
 * Section One — The Cosmic Entrance.
 * Full-screen opening scene with crescent moon, gradual light bloom,
 * sequential text reveal, and particle-burst transition into the universe.
 */
export default function CosmicIntro({ onEnter }) {
  const { prefersReducedMotion } = useDevicePerformance();
  const [stage, setStage] = useState(prefersReducedMotion ? 3 : 0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setStage(3);
      return undefined;
    }

    const t1 = setTimeout(() => setStage(1), 700);
    const t2 = setTimeout(() => setStage(2), 2300);
    const t3 = setTimeout(() => setStage(3), 3600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [prefersReducedMotion]);

  const handleEnterClick = (e) => {
    if (exiting) return;
    setExiting(true);

    const rect = e.currentTarget.getBoundingClientRect();
    emitCosmicBurst({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      count: 85,
      mode: 'burst',
    });

    setTimeout(() => {
      onEnter();
    }, prefersReducedMotion ? 150 : 850);
  };

  return (
    <motion.section
      aria-label="Cosmic Entrance"
      initial={{ opacity: 1 }}
      animate={
        exiting
          ? { opacity: 0, scale: prefersReducedMotion ? 1 : 1.07 }
          : { opacity: 1, scale: 1 }
      }
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.25 : 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-16 text-center"
    >
        {/* Delicate rotating light rays behind center */}
        <div
          aria-hidden="true"
          className="light-rays-spin pointer-events-none absolute top-1/2 left-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 opacity-25 sm:h-[820px] sm:w-[820px]"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(217,184,240,0.2) 14deg, transparent 28deg, transparent 90deg, rgba(248,234,203,0.16) 104deg, transparent 120deg, transparent 210deg, rgba(245,201,221,0.18) 224deg, transparent 242deg)',
            maskImage: 'radial-gradient(circle, black 10%, transparent 65%)',
            WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 65%)',
          }}
        />

        {/* Soft central cosmic light bloom */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: stage >= 1 ? 0.85 : 0.15, scale: stage >= 1 ? 1 : 0.6 }}
          transition={{ duration: 1.8, ease: 'easeOut' }}
          className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[420px] sm:w-[420px]"
          style={{
            background:
              'radial-gradient(circle, rgba(217,184,240,0.28) 0%, rgba(128,100,184,0.14) 50%, transparent 75%)',
          }}
        />

        {/* Glowing Crescent Moon */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
          className="relative mb-8 flex items-center justify-center sm:mb-10"
        >
          <div className="relative h-20 w-20 sm:h-24 sm:w-24">
            <div className="absolute inset-0 rounded-full bg-cosmic-champagne/25 blur-xl" />
            <svg
              viewBox="0 0 100 100"
              className="relative h-full w-full drop-shadow-[0_0_24px_rgba(248,234,203,0.65)]"
            >
              <path
                d="M62 14 A36 36 0 1 0 88 64 A28 28 0 1 1 62 14 Z"
                fill="#F8EACB"
              />
              <circle cx="72" cy="28" r="2.2" fill="#F5C9DD" />
            </svg>
          </div>
        </motion.div>

        {/* Opening lines */}
        <div className="relative z-10 max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: stage >= 1 ? 1 : 0, y: stage >= 1 ? 0 : 14 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="whitespace-pre-line font-serif text-xl font-normal leading-relaxed tracking-wide text-cosmic-lilac/90 sm:text-2xl md:text-3xl"
          >
            {birthdayContent.intro.prelude}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{
              opacity: stage >= 2 ? 1 : 0,
              y: stage >= 2 ? 0 : 18,
              scale: stage >= 2 ? 1 : 0.96,
            }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-glow-champagne mt-6 font-serif text-3xl font-semibold tracking-[0.14em] text-cosmic-champagne sm:mt-8 sm:text-5xl md:text-6xl"
          >
            {birthdayContent.intro.reveal}
          </motion.h1>

          {/* Enter CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: stage >= 3 ? 1 : 0, y: stage >= 3 ? 0 : 16 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="mt-10 sm:mt-12"
          >
            <button
              type="button"
              onClick={handleEnterClick}
              disabled={stage < 3 || exiting}
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-cosmic-lilac/45 bg-gradient-to-r from-cosmic-violet/80 via-cosmic-lavender/45 to-cosmic-violet/80 px-7 py-4 text-sm font-medium tracking-[0.08em] text-cosmic-champagne shadow-[0_0_38px_rgba(128,100,184,0.45)] transition-all duration-500 hover:scale-[1.03] hover:border-cosmic-champagne/70 hover:shadow-[0_0_52px_rgba(217,184,240,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-champagne sm:px-9 sm:py-[18px] sm:text-base"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 group-hover:translate-x-full"
              />
              <Sparkles className="h-4 w-4 text-cosmic-blush transition-transform duration-300 group-hover:rotate-12" />
              <span className="relative">{birthdayContent.intro.cta}</span>
            </button>
          </motion.div>
        </div>
      </motion.section>
  );
}
