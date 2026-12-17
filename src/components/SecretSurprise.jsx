import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { birthdayContent } from '../data/birthdayContent';
import { emitCosmicBurst } from './ParticleBackground';

/**
 * Hidden glowing star placed organically in the universe.
 * Easy to spot on desktop & mobile for explorers, without blocking the main story.
 */
export function SecretStarTrigger({ onDiscover, discovered }) {
  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    emitCosmicBurst({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      count: 90,
      mode: 'firework',
    });
    onDiscover();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Discover hidden glowing star"
      title="A quiet glowing star..."
      className="group relative mt-14 flex h-12 w-12 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-champagne sm:absolute sm:right-14 sm:bottom-16 sm:mt-0"
    >
      {/* Subtle aura */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 rounded-full transition-all duration-700 ${
          discovered
            ? 'scale-150 bg-cosmic-champagne/35 blur-md'
            : 'animate-pulse-soft bg-cosmic-champagne/20 blur-sm group-hover:scale-125 group-hover:bg-cosmic-blush/35'
        }`}
      />
      {/* Four-point celestial star */}
      <svg
        viewBox="0 0 40 40"
        className="relative h-7 w-7 text-cosmic-champagne transition-transform duration-500 group-hover:rotate-45 group-hover:scale-125"
      >
        <path
          d="M20 3 L23.5 16.5 L37 20 L23.5 23.5 L20 37 L16.5 23.5 L3 20 L16.5 16.5 Z"
          fill="currentColor"
        />
      </svg>
    </button>
  );
}

/**
 * Section Seven — The Secret Surprise Modal.
 * Transforms the backdrop into a luminous galaxy and reveals the secret message.
 */
export default function SecretSurprise({ isOpen, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Secret Surprise"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090418]/80 px-5 py-10 backdrop-blur-md"
        >
          {/* Galaxy halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-gradient-to-tr from-cosmic-lavender/30 via-cosmic-blush/20 to-cosmic-champagne/20 blur-3xl sm:h-[620px] sm:w-[620px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="glass-cosmic relative w-full max-w-xl rounded-3xl px-7 py-11 text-center sm:px-12 sm:py-14"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close secret surprise"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-cosmic-lilac/30 text-cosmic-lilac transition-colors hover:bg-white/10 hover:text-cosmic-champagne focus:outline-none"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cosmic-champagne/35 bg-cosmic-champagne/10 px-4 py-1.5 text-[11px] uppercase tracking-[0.24em] text-cosmic-champagne">
              <Sparkles className="h-3.5 w-3.5 text-cosmic-blush" />
              <span>{birthdayContent.secretSurprise.badge}</span>
            </div>

            <div className="space-y-5">
              {birthdayContent.secretSurprise.message.map((block, idx) => (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.25 + idx * 0.2 }}
                  className={`whitespace-pre-line font-serif leading-relaxed ${
                    idx === birthdayContent.secretSurprise.message.length - 1
                      ? 'text-glow-champagne pt-2 text-2xl font-semibold text-cosmic-champagne sm:text-3xl'
                      : 'text-xl text-cosmic-lilac/95 sm:text-2xl'
                  }`}
                >
                  {block}
                </motion.p>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-9 inline-flex items-center gap-2 rounded-full border border-cosmic-lilac/45 bg-cosmic-violet/60 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-cosmic-champagne transition-all hover:scale-[1.03] hover:border-cosmic-champagne focus:outline-none"
            >
              {birthdayContent.secretSurprise.closeLabel}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
