import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Sparkles } from 'lucide-react';
import { birthdayContent } from '../data/birthdayContent';
import { useDevicePerformance } from '../hooks/useDevicePerformance';
import { emitCosmicBurst } from './ParticleBackground';

/**
 * Section Two — The Birthday Reveal.
 * Floating mouse-reactive gift box with lid-opening animation,
 * particle burst, lighting transition, and birthday headline reveal.
 */
export default function GiftReveal({ isOpened, onOpen }) {
  const { isMobile, prefersReducedMotion } = useDevicePerformance();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const boxRef = useRef(null);

  const handlePointerMove = (e) => {
    if (isMobile || prefersReducedMotion || isOpened) return;
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -ny * 18,
      rotateY: nx * 18,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const handleOpenGift = (e) => {
    if (isOpened) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    emitCosmicBurst({ x: cx, y: cy, count: 95, mode: 'burst' });
    setTimeout(() => {
      emitCosmicBurst({ x: cx, y: cy - 40, count: 65, mode: 'firework' });
    }, 260);

    onOpen();
  };

  const scrollToNext = () => {
    document.getElementById('her-universe')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="gift-reveal"
      aria-label="The Birthday Reveal"
      className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-24 text-center"
    >
      {/* Celebratory ambient bloom when opened */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: isOpened ? 0.9 : 0.35,
          scale: isOpened ? 1.25 : 0.9,
        }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[560px] sm:w-[560px]"
        style={{
          background: isOpened
            ? 'radial-gradient(circle, rgba(245,201,221,0.28) 0%, rgba(217,184,240,0.2) 45%, transparent 72%)'
            : 'radial-gradient(circle, rgba(128,100,184,0.28) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 flex max-w-3xl flex-col items-center">
        {!isOpened && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="mb-10 text-xs uppercase tracking-[0.28em] text-cosmic-lilac/85 sm:text-sm"
          >
            {birthdayContent.giftReveal.prompt}
          </motion.p>
        )}

        {/* Interactive Floating Gift Box */}
        <div
          ref={boxRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative mb-6 flex items-center justify-center"
          style={{ perspective: '900px' }}
        >
          <motion.button
            type="button"
            onClick={handleOpenGift}
            aria-label={isOpened ? 'Birthday gift opened' : 'Open your birthday gift'}
            animate={
              isOpened
                ? { scale: 0.88, y: -12 }
                : {
                    rotateX: tilt.rotateX,
                    rotateY: tilt.rotateY,
                    y: prefersReducedMotion ? 0 : [0, -12, 0],
                  }
            }
            transition={
              isOpened
                ? { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
                : {
                    rotateX: { type: 'spring', stiffness: 160, damping: 16 },
                    rotateY: { type: 'spring', stiffness: 160, damping: 16 },
                    y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
                  }
            }
            whileHover={!isOpened ? { scale: 1.05 } : undefined}
            whileTap={!isOpened ? { scale: 0.96 } : undefined}
            className="group relative flex h-48 w-48 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-champagne sm:h-56 sm:w-56"
          >
            {/* Glowing outline ring */}
            <div
              aria-hidden="true"
              className={`absolute inset-2 rounded-3xl transition-all duration-700 ${
                isOpened
                  ? 'bg-cosmic-champagne/15 blur-2xl'
                  : 'bg-cosmic-lilac/20 blur-xl group-hover:bg-cosmic-blush/30'
              }`}
            />

            {/* Layered Gift Box SVG with animated lid */}
            <svg
              viewBox="0 0 220 220"
              className="relative h-44 w-44 overflow-visible drop-shadow-[0_0_25px_rgba(217,184,240,0.45)] sm:h-52 sm:w-52"
            >
              <defs>
                <linearGradient id="boxBody" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4c327a" />
                  <stop offset="100%" stopColor="#261742" />
                </linearGradient>
                <linearGradient id="boxLid" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#65449c" />
                  <stop offset="100%" stopColor="#342158" />
                </linearGradient>
                <linearGradient id="ribbonGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F8EACB" />
                  <stop offset="55%" stopColor="#F5C9DD" />
                  <stop offset="100%" stopColor="#D9B8F0" />
                </linearGradient>
              </defs>

              {/* Inner light rising when opened */}
              <motion.ellipse
                cx="110"
                cy="98"
                rx="55"
                ry="20"
                fill="#F8EACB"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{
                  opacity: isOpened ? 0.85 : 0,
                  scale: isOpened ? 1.3 : 0.5,
                }}
                transition={{ duration: 0.7 }}
              />

              {/* Box Base */}
              <rect
                x="44"
                y="96"
                width="132"
                height="92"
                rx="14"
                fill="url(#boxBody)"
                stroke="#D9B8F0"
                strokeOpacity="0.6"
                strokeWidth="2"
              />
              {/* Vertical Ribbon */}
              <rect
                x="98"
                y="96"
                width="24"
                height="92"
                fill="url(#ribbonGold)"
                opacity="0.92"
              />

              {/* Animated Lid + Bow */}
              <motion.g
                initial={false}
                animate={
                  isOpened
                    ? { y: -48, x: 16, rotate: 18, opacity: 0 }
                    : { y: 0, x: 0, rotate: 0, opacity: 1 }
                }
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: '110px 96px' }}
              >
                <rect
                  x="34"
                  y="72"
                  width="152"
                  height="30"
                  rx="10"
                  fill="url(#boxLid)"
                  stroke="#F8EACB"
                  strokeOpacity="0.7"
                  strokeWidth="2"
                />
                <rect
                  x="96"
                  y="72"
                  width="28"
                  height="30"
                  fill="url(#ribbonGold)"
                />
                {/* Bow loops */}
                <path
                  d="M110 72 C85 38, 56 54, 72 72 C82 80, 102 74, 110 72 Z"
                  fill="none"
                  stroke="url(#ribbonGold)"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M110 72 C135 38, 164 54, 148 72 C138 80, 118 74, 110 72 Z"
                  fill="none"
                  stroke="url(#ribbonGold)"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle cx="110" cy="70" r="8" fill="#F8EACB" />
              </motion.g>
            </svg>
          </motion.button>
        </div>

        {/* Hint before open vs Birthday Reveal after open */}
        <AnimatePresence mode="wait">
          {!isOpened ? (
            <motion.p
              key="gift-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-center gap-2 text-sm text-cosmic-champagne/80"
            >
              <Sparkles className="h-4 w-4 text-cosmic-blush" />
              <span>{birthdayContent.giftReveal.hint}</span>
            </motion.p>
          ) : (
            <motion.div
              key="gift-celebration"
              initial={{ opacity: 0, y: 26, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-2 flex flex-col items-center"
            >
              {/* Floating decorative stars */}
              <div className="mb-4 flex items-center gap-4 text-cosmic-champagne/80" aria-hidden="true">
                <Sparkles className="h-4 w-4 animate-pulse text-cosmic-lilac" />
                <span className="h-px w-12 bg-gradient-to-r from-transparent via-cosmic-champagne/50 to-transparent" />
                <Sparkles className="h-5 w-5 animate-pulse text-cosmic-champagne" />
                <span className="h-px w-12 bg-gradient-to-r from-transparent via-cosmic-champagne/50 to-transparent" />
                <Sparkles className="h-4 w-4 animate-pulse text-cosmic-blush" />
              </div>

              <h2 className="text-glow-champagne bg-gradient-to-r from-cosmic-champagne via-cosmic-blush to-cosmic-lilac bg-clip-text font-serif text-4xl font-semibold tracking-[0.09em] text-transparent sm:text-6xl md:text-7xl">
                {birthdayContent.giftReveal.headline}
              </h2>

              <p className="mt-5 max-w-xl font-serif text-xl italic tracking-wide text-cosmic-champagne/90 sm:text-2xl md:text-3xl">
                {birthdayContent.giftReveal.subheadline}
              </p>

              <button
                type="button"
                onClick={scrollToNext}
                className="mt-12 inline-flex flex-col items-center gap-2 text-xs uppercase tracking-[0.24em] text-cosmic-lilac/80 transition-colors hover:text-cosmic-champagne focus:outline-none"
              >
                <span>{birthdayContent.giftReveal.continueHint}</span>
                <ChevronDown className="h-5 w-5 animate-bounce text-cosmic-champagne/80" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
