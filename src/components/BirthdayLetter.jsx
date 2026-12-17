import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MailOpen, RotateCcw } from 'lucide-react';
import { birthdayContent } from '../data/birthdayContent';
import { useDevicePerformance } from '../hooks/useDevicePerformance';
import { emitCosmicBurst } from './ParticleBackground';

/**
 * Section Five — A Letter from the Heart.
 * Floating sealed envelope that animates open and types out
 * the full handwritten letter configured in birthdayContent.js.
 */
export default function BirthdayLetter() {
  const { prefersReducedMotion } = useDevicePerformance();
  const [isOpen, setIsOpen] = useState(false);
  const [typedChars, setTypedChars] = useState(0);
  const [typingDone, setTypingDone] = useState(false);

  const fullText = useMemo(() => {
    const { salutation, opening, paragraphs, signOff } = birthdayContent.letter;
    return [salutation, opening, ...paragraphs, signOff].join('\n\n');
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    if (prefersReducedMotion) {
      setTypedChars(fullText.length);
      setTypingDone(true);
      return undefined;
    }

    if (typedChars >= fullText.length) {
      setTypingDone(true);
      return undefined;
    }

    const currentChar = fullText[typedChars];
    const delay =
      currentChar === '\n' ? 85 : currentChar === '.' || currentChar === ',' ? 55 : 22;

    const timer = setTimeout(() => {
      setTypedChars((prev) => prev + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [isOpen, typedChars, fullText, prefersReducedMotion]);

  const handleOpenLetter = (e) => {
    if (isOpen) return;
    const rect = e.currentTarget.getBoundingClientRect();
    emitCosmicBurst({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      count: 45,
      mode: 'burst',
    });
    setIsOpen(true);
    setTypedChars(prefersReducedMotion ? fullText.length : 0);
    setTypingDone(prefersReducedMotion);
  };

  const handleSkipTyping = () => {
    setTypedChars(fullText.length);
    setTypingDone(true);
  };

  const handleReplay = () => {
    setTypedChars(0);
    setTypingDone(false);
  };

  const visibleText = fullText.slice(0, typedChars);

  return (
    <section
      id="birthday-letter"
      aria-label="A Letter from the Heart"
      className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-28 sm:px-6 sm:py-36"
    >
      <div className="mx-auto w-full max-w-3xl text-center">
        <p className="text-xs uppercase tracking-[0.28em] text-cosmic-lilac/85">
          {birthdayContent.letter.eyebrow}
        </p>

        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="closed-envelope"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24, scale: 0.95 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8 }}
              className="mt-8 flex flex-col items-center"
            >
              <h2 className="text-glow-lilac font-serif text-3xl font-medium italic text-cosmic-champagne sm:text-4xl md:text-5xl">
                {birthdayContent.letter.introText}
              </h2>

              {/* Floating Magical Envelope */}
              <motion.div
                animate={prefersReducedMotion ? undefined : { y: [0, -10, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                className="relative my-12 cursor-pointer"
                onClick={handleOpenLetter}
              >
                <div
                  aria-hidden="true"
                  className="absolute -inset-6 rounded-full bg-cosmic-lilac/20 blur-2xl"
                />
                <svg
                  viewBox="0 0 320 210"
                  className="relative h-44 w-64 drop-shadow-[0_22px_45px_rgba(9,4,22,0.75)] sm:h-52 sm:w-80"
                >
                  <defs>
                    <linearGradient id="envBody" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3c2861" />
                      <stop offset="100%" stopColor="#21143a" />
                    </linearGradient>
                    <linearGradient id="envFlap" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#523882" />
                      <stop offset="100%" stopColor="#2f1e4f" />
                    </linearGradient>
                  </defs>

                  <rect
                    x="14"
                    y="22"
                    width="292"
                    height="170"
                    rx="14"
                    fill="url(#envBody)"
                    stroke="#D9B8F0"
                    strokeOpacity="0.48"
                    strokeWidth="2"
                  />
                  {/* Envelope inner folds */}
                  <path
                    d="M16 186 L128 102 M304 186 L192 102"
                    stroke="#D9B8F0"
                    strokeOpacity="0.22"
                    strokeWidth="1.5"
                  />
                  {/* Top flap */}
                  <path
                    d="M16 30 L160 124 L304 30 Z"
                    fill="url(#envFlap)"
                    stroke="#F8EACB"
                    strokeOpacity="0.4"
                    strokeWidth="1.5"
                  />
                  {/* Wax seal */}
                  <circle
                    cx="160"
                    cy="120"
                    r="21"
                    fill="#F5C9DD"
                    fillOpacity="0.92"
                    stroke="#F8EACB"
                    strokeWidth="2"
                  />
                  <path
                    d="M160 129 C160 129 149 121 149 115 C149 112 151.5 110 154.5 110 C157 110 159 111.5 160 113.5 C161 111.5 163 110 165.5 110 C168.5 110 171 112 171 115 C171 121 160 129 160 129 Z"
                    fill="#30204D"
                  />
                </svg>
              </motion.div>

              <button
                type="button"
                onClick={handleOpenLetter}
                className="group inline-flex items-center gap-3 rounded-full border border-cosmic-champagne/45 bg-gradient-to-r from-cosmic-violet/85 via-cosmic-lavender/45 to-cosmic-violet/85 px-8 py-4 text-sm font-medium tracking-[0.09em] text-cosmic-champagne shadow-[0_0_32px_rgba(217,184,240,0.3)] transition-all duration-300 hover:scale-[1.03] hover:border-cosmic-champagne/80 hover:shadow-[0_0_45px_rgba(248,234,203,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-champagne"
              >
                <MailOpen className="h-4 w-4 text-cosmic-blush transition-transform duration-300 group-hover:-translate-y-0.5" />
                <span>{birthdayContent.letter.buttonLabel}</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="open-letter"
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-8"
            >
              {/* Luminous parchment-tinted letter card */}
              <div className="relative mx-auto overflow-hidden rounded-2xl border border-cosmic-champagne/30 bg-gradient-to-b from-[#fcf6eb] via-[#f9efe1] to-[#f4e7d7] px-6 py-10 text-left text-[#2b1d42] shadow-[0_32px_85px_rgba(8,4,20,0.75),0_0_50px_rgba(248,234,203,0.16)] sm:px-12 sm:py-14">
                {/* Subtle stationery corner ornament */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 right-5 flex items-center gap-1.5 text-[#8064B8]/45"
                >
                  <Heart className="h-4 w-4 fill-current" />
                </div>

                <div className="whitespace-pre-line font-handwriting text-2xl leading-[1.65] tracking-wide sm:text-[1.75rem] sm:leading-[1.7]">
                  {visibleText}
                  {!typingDone && (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-6 w-[2px] animate-pulse bg-[#8064B8] align-middle"
                    />
                  )}
                </div>

                {/* Controls below letter */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#8064B8]/15 pt-5 text-xs font-medium text-[#6c5296]">
                  {!typingDone ? (
                    <button
                      type="button"
                      onClick={handleSkipTyping}
                      className="rounded-full border border-[#8064B8]/30 px-4 py-1.5 transition-colors hover:bg-[#8064B8]/10 focus:outline-none"
                    >
                      Reveal Full Letter
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#8064B8]/30 px-4 py-1.5 transition-colors hover:bg-[#8064B8]/10 focus:outline-none"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{birthdayContent.letter.replayLabel}</span>
                    </button>
                  )}

                  <span className="italic text-[#7e64a6]">
                    Written for {birthdayContent.recipientName}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
