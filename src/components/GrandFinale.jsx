import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';
import { birthdayContent } from '../data/birthdayContent';
import { useDevicePerformance } from '../hooks/useDevicePerformance';
import { emitCosmicBurst } from './ParticleBackground';

const FINALE_PALETTE = ['#F8EACB', '#FFE29A', '#D9B8F0', '#8064B8', '#FFFFFF'];

/**
 * Secret Final Message (typing animation unlocked via glowing star)
 * followed by the Grand Birthday Finale with converging stars and golden/lavender fireworks.
 */
export default function GrandFinale() {
  const { isMobile, prefersReducedMotion } = useDevicePerformance();
  const { secretFinalMessage, grandFinale } = birthdayContent;

  const [secretUnlocked, setSecretUnlocked] = useState(false);
  const [typedChars, setTypedChars] = useState(0);
  const [typingDone, setTypingDone] = useState(false);

  const [finaleTriggered, setFinaleTriggered] = useState(false);
  const [gatherKey, setGatherKey] = useState(0);
  const finaleRef = useRef(null);

  const fullSecretText = secretFinalMessage.message;

  // Character-by-character typing animation for the Secret Final Message
  useEffect(() => {
    if (!secretUnlocked) return undefined;

    if (prefersReducedMotion) {
      setTypedChars(fullSecretText.length);
      setTypingDone(true);
      return undefined;
    }

    if (typedChars >= fullSecretText.length) {
      setTypingDone(true);
      return undefined;
    }

    const ch = fullSecretText[typedChars];
    const delay = ch === '\n' ? 95 : ch === '.' || ch === ',' ? 60 : 24;

    const timer = setTimeout(() => {
      setTypedChars((prev) => prev + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [secretUnlocked, typedChars, fullSecretText, prefersReducedMotion]);

  const launchFinaleFireworks = useCallback(() => {
    if (prefersReducedMotion) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const salvos = [
      { x: w * 0.5, y: h * 0.45, delay: 420, count: 78 },
      { x: w * 0.25, y: h * 0.34, delay: 780, count: 65 },
      { x: w * 0.75, y: h * 0.32, delay: 1080, count: 65 },
      { x: w * 0.38, y: h * 0.24, delay: 1450, count: 72 },
      { x: w * 0.64, y: h * 0.26, delay: 1760, count: 72 },
      { x: w * 0.5, y: h * 0.3, delay: 2150, count: 85 },
    ];

    salvos.forEach(({ x, y, delay, count }) => {
      setTimeout(() => {
        emitCosmicBurst({
          x,
          y,
          count,
          mode: 'firework',
          palette: FINALE_PALETTE,
        });
      }, delay);
    });
  }, [prefersReducedMotion]);

  // Trigger star convergence & fireworks once when scrolling into the finale
  useEffect(() => {
    const el = finaleRef.current;
    if (!el || finaleTriggered) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setFinaleTriggered(true);
          launchFinaleFireworks();
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [finaleTriggered, launchFinaleFireworks]);

  const handleUnlockSecret = (e) => {
    if (secretUnlocked) return;
    const rect = e.currentTarget.getBoundingClientRect();
    emitCosmicBurst({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      count: 68,
      mode: 'firework',
      palette: FINALE_PALETTE,
    });
    setSecretUnlocked(true);
    setTypedChars(prefersReducedMotion ? fullSecretText.length : 0);
    setTypingDone(prefersReducedMotion);
  };

  const handleReplayFinale = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    emitCosmicBurst({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      count: 60,
      mode: 'burst',
      palette: FINALE_PALETTE,
    });
    setGatherKey((k) => k + 1);
    launchFinaleFireworks();
  };

  // Precomputed orbital starting offsets for converging stars
  const gatheringStars = useMemo(() => {
    const total = isMobile ? 12 : 18;
    const radius = isMobile ? 135 : 230;
    return Array.from({ length: total }, (_, i) => {
      const angle = (Math.PI * 2 * i) / total;
      return {
        id: i,
        startX: Math.cos(angle) * radius,
        startY: Math.sin(angle) * (radius * 0.65),
        color: i % 2 === 0 ? '#F8EACB' : '#D9B8F0',
        size: i % 3 === 0 ? 10 : 7,
        delay: i * 0.04,
      };
    });
  }, [isMobile]);

  return (
    <section
      id="grand-finale"
      aria-label="Secret Final Message and Grand Birthday Finale"
      className="relative z-10 flex w-full flex-col items-center overflow-hidden px-5 pt-20 pb-28 text-center sm:px-6 sm:pt-28 sm:pb-32"
    >
      {/* 1. SECRET FINAL MESSAGE */}
      <div className="relative z-10 mx-auto mb-24 w-full max-w-2xl sm:mb-32">
        <AnimatePresence mode="wait">
          {!secretUnlocked ? (
            <motion.div
              key="secret-star-lock"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center"
            >
              <p className="text-xs uppercase tracking-[0.28em] text-cosmic-lilac/80">
                {secretFinalMessage.eyebrow}
              </p>
              <p className="mt-3 font-serif text-lg italic text-cosmic-lilac/90 sm:text-xl">
                {secretFinalMessage.unlockHint}
              </p>

              <button
                type="button"
                onClick={handleUnlockSecret}
                className="group relative mt-8 flex flex-col items-center gap-4 focus:outline-none"
              >
                <span className="relative flex h-20 w-20 items-center justify-center rounded-full">
                  <span
                    aria-hidden="true"
                    className="animate-pulse-soft absolute inset-0 rounded-full bg-cosmic-champagne/25 blur-xl transition-transform duration-500 group-hover:scale-125 group-hover:bg-cosmic-lilac/40"
                  />
                  <svg
                    viewBox="0 0 48 48"
                    className="relative h-12 w-12 text-cosmic-champagne drop-shadow-[0_0_18px_rgba(248,234,203,0.85)] transition-transform duration-500 group-hover:rotate-45 group-hover:scale-110"
                  >
                    <path
                      d="M24 4 L28.5 19.5 L44 24 L28.5 28.5 L24 44 L19.5 28.5 L4 24 L19.5 19.5 Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>

                <span className="glass-cosmic inline-flex items-center gap-2 rounded-full border border-cosmic-champagne/40 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-cosmic-champagne transition-all duration-300 group-hover:scale-[1.03] group-hover:border-cosmic-champagne/80 group-hover:shadow-[0_0_32px_rgba(248,234,203,0.35)] sm:text-sm">
                  {secretFinalMessage.buttonLabel}
                </span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="secret-star-unlocked"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="glass-cosmic relative rounded-3xl px-6 py-9 text-left sm:px-11 sm:py-12"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full border border-cosmic-champagne/35 bg-cosmic-champagne/10 px-3.5 py-1 text-[10px] uppercase tracking-[0.24em] text-cosmic-champagne">
                  <Sparkles className="h-3 w-3 text-cosmic-blush" />
                  <span>{secretFinalMessage.badge}</span>
                </span>
                <Heart className="h-4 w-4 fill-cosmic-blush/60 text-cosmic-blush" />
              </div>

              <div className="whitespace-pre-line font-serif text-lg leading-relaxed text-cosmic-champagne/95 sm:text-2xl sm:leading-relaxed">
                {fullSecretText.slice(0, typedChars)}
                {!typingDone && (
                  <span
                    aria-hidden="true"
                    className="ml-1 inline-block h-5 w-[2px] animate-pulse bg-cosmic-champagne align-middle"
                  />
                )}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-cosmic-lilac/20 pt-4 text-xs text-cosmic-lilac/80">
                {!typingDone ? (
                  <button
                    type="button"
                    onClick={() => {
                      setTypedChars(fullSecretText.length);
                      setTypingDone(true);
                    }}
                    className="rounded-full border border-cosmic-lilac/35 px-4 py-1.5 transition-colors hover:border-cosmic-champagne hover:text-cosmic-champagne focus:outline-none"
                  >
                    Reveal Full Message
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setTypedChars(0);
                      setTypingDone(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-cosmic-lilac/35 px-4 py-1.5 transition-colors hover:border-cosmic-champagne hover:text-cosmic-champagne focus:outline-none"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{secretFinalMessage.replayLabel}</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. GRAND BIRTHDAY FINALE */}
      <div
        ref={finaleRef}
        className="relative flex min-h-[75vh] w-full max-w-4xl flex-col items-center justify-center py-12"
      >
        {/* Golden & Lavender radial light bloom */}
        <motion.div
          aria-hidden="true"
          animate={
            finaleTriggered
              ? { opacity: [0.35, 0.9, 0.65], scale: [0.7, 1.18, 1] }
              : { opacity: 0.2, scale: 0.7 }
          }
          transition={{ duration: 2.2, ease: 'easeOut' }}
          className="pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[540px] sm:w-[540px]"
          style={{
            background:
              'radial-gradient(circle, rgba(248,234,203,0.28) 0%, rgba(217,184,240,0.22) 44%, rgba(128,100,184,0.12) 68%, transparent 80%)',
          }}
        />

        {/* Converging Glowing Stars */}
        {!prefersReducedMotion && (
          <div
            key={gatherKey}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            {gatheringStars.map((star) => (
              <motion.span
                key={star.id}
                initial={{
                  x: star.startX,
                  y: star.startY,
                  opacity: 0,
                  scale: 0.5,
                }}
                animate={
                  finaleTriggered
                    ? {
                        x: [star.startX, star.startX * 0.25, 0],
                        y: [star.startY, star.startY * 0.25, 0],
                        opacity: [0, 1, 0],
                        scale: [0.7, 1.25, 0.3],
                      }
                    : { opacity: 0 }
                }
                transition={{
                  duration: 1.85,
                  delay: star.delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  width: star.size,
                  height: star.size,
                  backgroundColor: star.color,
                  boxShadow: `0 0 14px ${star.color}`,
                }}
                className="absolute block rounded-full"
              />
            ))}
          </div>
        )}

        {/* Final Reveal Typography */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={
            finaleTriggered
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 24, scale: 0.95 }
          }
          transition={{ duration: 1.15, delay: prefersReducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col items-center"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-cosmic-lilac/85">
            {grandFinale.eyebrow}
          </p>

          <h2 className="text-glow-champagne mt-5 bg-gradient-to-r from-cosmic-champagne via-[#ffe8b3] to-cosmic-lilac bg-clip-text font-serif text-4xl font-semibold tracking-[0.12em] text-transparent sm:text-6xl md:text-7xl">
            {grandFinale.headline}
          </h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={finaleTriggered ? { opacity: 1, y: 0 } : { opacity: 0 }}
            transition={{ duration: 0.95, delay: prefersReducedMotion ? 0 : 0.95 }}
            className="mt-6 max-w-xl font-serif text-2xl italic leading-relaxed text-cosmic-champagne/95 sm:text-3xl"
          >
            {grandFinale.subtitle}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={finaleTriggered ? { opacity: 1, y: 0 } : { opacity: 0 }}
            transition={{ duration: 0.9, delay: prefersReducedMotion ? 0 : 1.35 }}
            className="mt-6 font-handwriting text-3xl text-cosmic-blush sm:text-4xl"
          >
            {grandFinale.signOff}
          </motion.p>

          <motion.button
            type="button"
            onClick={handleReplayFinale}
            initial={{ opacity: 0 }}
            animate={finaleTriggered ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.8, delay: prefersReducedMotion ? 0 : 1.65 }}
            className="glass-cosmic mt-10 inline-flex items-center gap-2 rounded-full border border-cosmic-champagne/40 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-cosmic-champagne transition-all hover:scale-[1.04] hover:border-cosmic-champagne/80 hover:shadow-[0_0_30px_rgba(248,234,203,0.35)] focus:outline-none"
          >
            <Sparkles className="h-4 w-4 text-cosmic-blush" />
            <span>{grandFinale.celebrateLabel}</span>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
