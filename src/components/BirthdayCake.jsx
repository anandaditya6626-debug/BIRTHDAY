import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Mic, MicOff, RotateCcw, Sparkles } from 'lucide-react';
import { birthdayContent } from '../data/birthdayContent';
import { useDevicePerformance } from '../hooks/useDevicePerformance';
import { emitCosmicBurst } from './ParticleBackground';

const Cake3DScene = lazy(() => import('./Cake3DScene'));

class WebGLBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function LightweightCake({ litCandles, onExtinguish }) {
  return (
    <div className="relative mx-auto flex h-72 w-full max-w-xs flex-col items-center justify-end pb-4 sm:h-80 sm:max-w-sm">
      {/* Glow behind cake */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 h-44 w-44 rounded-full bg-cosmic-champagne/15 blur-3xl"
      />

      {/* Interactive Candles */}
      <div className="relative z-20 -mb-2 flex items-end justify-center gap-4 sm:gap-5">
        {litCandles.map((isLit, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => isLit && onExtinguish(idx)}
            aria-label={isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} blown out`}
            className="group relative flex flex-col items-center px-1.5 pt-8 focus:outline-none"
          >
            {/* Flame */}
            <AnimatePresence>
              {isLit && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.2 }}
                  transition={{ duration: 0.35 }}
                  className="flame-flicker relative mb-1 block h-6 w-3.5 rounded-full bg-gradient-to-t from-[#ff9f43] via-[#ffd97d] to-[#fff9e6] shadow-[0_0_18px_rgba(255,217,125,0.95)]"
                />
              )}
            </AnimatePresence>
            {/* Wick */}
            <span className="h-2 w-[2px] bg-[#2a1c3f]" />
            {/* Candle stick */}
            <span className="h-12 w-3 rounded-t-sm bg-gradient-to-b from-cosmic-champagne to-[#e5cca2] shadow-md transition-transform group-hover:scale-105" />
          </button>
        ))}
      </div>

      {/* Layered SVG Cake */}
      <svg viewBox="0 0 280 155" className="relative z-10 w-64 drop-shadow-[0_22px_38px_rgba(8,4,20,0.75)] sm:w-72">
        <defs>
          <linearGradient id="tierTop" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D9B8F0" />
            <stop offset="50%" stopColor="#e8d2f8" />
            <stop offset="100%" stopColor="#b993dc" />
          </linearGradient>
          <linearGradient id="tierMid" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6c51a3" />
            <stop offset="50%" stopColor="#8e72c8" />
            <stop offset="100%" stopColor="#583f8c" />
          </linearGradient>
          <linearGradient id="tierBase" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3c2664" />
            <stop offset="50%" stopColor="#513582" />
            <stop offset="100%" stopColor="#2c1a4d" />
          </linearGradient>
        </defs>
        {/* Top tier */}
        <rect x="70" y="10" width="140" height="34" rx="10" fill="url(#tierTop)" />
        <path d="M70 28 Q90 38 110 28 T150 28 T190 28 T210 28" fill="none" stroke="#F8EACB" strokeWidth="2.5" opacity="0.85" />
        {/* Middle tier */}
        <rect x="46" y="42" width="188" height="44" rx="10" fill="url(#tierMid)" />
        <path d="M46 66 Q70 76 94 66 T142 66 T190 66 T234 66" fill="none" stroke="#F5C9DD" strokeWidth="2.5" opacity="0.8" />
        {/* Bottom tier */}
        <rect x="24" y="84" width="232" height="48" rx="12" fill="url(#tierBase)" />
        {/* Pedestal */}
        <ellipse cx="140" cy="136" rx="126" ry="10" fill="#e6cfa9" />
        <rect x="118" y="140" width="44" height="12" rx="4" fill="#cbb187" />
      </svg>
    </div>
  );
}

/**
 * Section Six — Make a Wish.
 * Interactive 3D cake on capable desktops and lightweight SVG/CSS cake on mobile.
 * Candles can be clicked/tapped individually, blown out via optional mic permission,
 * or extinguished together, triggering fireworks and the wish message.
 */
export default function BirthdayCake() {
  const { useHeavy3D, prefersReducedMotion } = useDevicePerformance();
  const candleCount = birthdayContent.cake.candleCount;
  const [litCandles, setLitCandles] = useState(() => Array(candleCount).fill(true));
  const [micActive, setMicActive] = useState(false);
  const [micStatus, setMicStatus] = useState('');

  const micStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const micRafRef = useRef(null);
  const sectionRef = useRef(null);
  const celebratedWishRef = useRef(false);

  const litCount = litCandles.filter(Boolean).length;
  const allOut = litCount === 0;

  const stopMic = useCallback(() => {
    if (micRafRef.current) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicActive(false);
  }, []);

  useEffect(() => stopMic, [stopMic]);

  const launchWishFireworks = useCallback(() => {
    if (prefersReducedMotion) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const spots = [
      { x: w * 0.5, y: h * 0.42, delay: 0 },
      { x: w * 0.28, y: h * 0.34, delay: 280 },
      { x: w * 0.72, y: h * 0.32, delay: 520 },
      { x: w * 0.42, y: h * 0.25, delay: 800 },
      { x: w * 0.62, y: h * 0.28, delay: 1050 },
    ];
    spots.forEach(({ x, y, delay }) => {
      setTimeout(() => {
        emitCosmicBurst({ x, y, count: 65, mode: 'firework' });
      }, delay);
    });
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (allOut && !celebratedWishRef.current) {
      celebratedWishRef.current = true;
      stopMic();
      launchWishFireworks();
    } else if (!allOut) {
      celebratedWishRef.current = false;
    }
  }, [allOut, launchWishFireworks, stopMic]);

  const handleExtinguish = useCallback((index) => {
    setLitCandles((prev) => prev.map((lit, i) => (i === index ? false : lit)));
  }, []);

  const handleExtinguishAll = () => {
    setLitCandles(Array(candleCount).fill(false));
  };

  const handleRelight = () => {
    setMicStatus('');
    setLitCandles(Array(candleCount).fill(true));
  };

  const toggleMicBlow = async () => {
    if (micActive) {
      stopMic();
      setMicStatus('');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicStatus('Microphone is not supported in this browser — tap the candles instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.55;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);
      setMicStatus('Listening gently — blow toward your microphone to put out the candles!');

      let blowFrames = 0;
      const detectBlow = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < 24; i++) sum += data[i];
        const avg = sum / 24;

        if (avg > 70) {
          blowFrames += 1;
          if (blowFrames >= 4) {
            setLitCandles((prev) => {
              const firstLit = prev.findIndex(Boolean);
              if (firstLit === -1) return prev;
              return prev.map((lit, idx) => (idx === firstLit ? false : lit));
            });
            blowFrames = 0;
          }
        } else {
          blowFrames = Math.max(0, blowFrames - 1);
        }

        micRafRef.current = requestAnimationFrame(detectBlow);
      };

      micRafRef.current = requestAnimationFrame(detectBlow);
    } catch {
      setMicStatus('Microphone permission not granted — simply tap each candle to blow it out.');
      stopMic();
    }
  };

  return (
    <section
      id="make-a-wish"
      ref={sectionRef}
      aria-label="Make a Wish"
      className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-28 text-center sm:py-36"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        <p className="text-xs uppercase tracking-[0.28em] text-cosmic-lilac/85">
          {birthdayContent.cake.eyebrow}
        </p>
        <h2 className="text-glow-champagne mt-3 font-serif text-4xl font-semibold text-cosmic-champagne sm:text-5xl md:text-6xl">
          {birthdayContent.cake.title}
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-cosmic-lilac/80 sm:text-base">
          {birthdayContent.cake.subtitle}
        </p>

        {/* Cake Stage */}
        <div className="relative my-6 h-[320px] w-full max-w-xl sm:h-[390px]">
          {useHeavy3D ? (
            <WebGLBoundary
              fallback={
                <LightweightCake litCandles={litCandles} onExtinguish={handleExtinguish} />
              }
            >
              <Suspense
                fallback={
                  <LightweightCake litCandles={litCandles} onExtinguish={handleExtinguish} />
                }
              >
                <Cake3DScene
                  litCandles={litCandles}
                  onExtinguish={handleExtinguish}
                  allOut={allOut}
                />
              </Suspense>
            </WebGLBoundary>
          ) : (
            <LightweightCake litCandles={litCandles} onExtinguish={handleExtinguish} />
          )}
        </div>

        {/* Wish outcome or interactive controls */}
        <AnimatePresence mode="wait">
          {allOut ? (
            <motion.div
              key="wish-granted"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <div className="mb-3 flex items-center gap-2 text-cosmic-blush">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="text-glow-champagne max-w-xl font-serif text-2xl italic leading-relaxed text-cosmic-champagne sm:text-4xl">
                {birthdayContent.cake.wishFulfilledText}
              </p>
              <button
                type="button"
                onClick={handleRelight}
                className="mt-7 inline-flex items-center gap-2 rounded-full border border-cosmic-lilac/35 bg-cosmic-violet/40 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-cosmic-lilac transition-all hover:border-cosmic-champagne/60 hover:text-cosmic-champagne focus:outline-none"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{birthdayContent.cake.relightLabel}</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="candle-controls"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              {/* Quick candle dots for guaranteed accessibility alongside 3D click */}
              <div className="flex items-center gap-2.5" aria-label="Candle status">
                {litCandles.map((isLit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => isLit && handleExtinguish(idx)}
                    aria-label={isLit ? `Extinguish candle ${idx + 1}` : `Candle ${idx + 1} out`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-champagne ${
                      isLit
                        ? 'border-cosmic-champagne/55 bg-cosmic-champagne/15 text-cosmic-champagne hover:scale-110'
                        : 'border-cosmic-lilac/20 bg-white/5 text-cosmic-lilac/35'
                    }`}
                  >
                    <Flame className={`h-4 w-4 ${isLit ? 'animate-pulse' : 'opacity-30'}`} />
                  </button>
                ))}
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleExtinguishAll}
                  className="rounded-full border border-cosmic-champagne/45 bg-cosmic-violet/55 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-cosmic-champagne transition-all hover:scale-[1.03] hover:border-cosmic-champagne hover:shadow-[0_0_24px_rgba(248,234,203,0.3)] focus:outline-none"
                >
                  Blow Out Candles ✨
                </button>

                <button
                  type="button"
                  onClick={toggleMicBlow}
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] transition-all focus:outline-none ${
                    micActive
                      ? 'border-cosmic-blush/75 bg-cosmic-blush/20 text-cosmic-blush shadow-[0_0_20px_rgba(245,201,221,0.3)]'
                      : 'border-cosmic-lilac/35 bg-cosmic-deep/65 text-cosmic-lilac hover:border-cosmic-lilac/70 hover:text-cosmic-champagne'
                  }`}
                >
                  {micActive ? <Mic className="h-3.5 w-3.5 animate-pulse" /> : <MicOff className="h-3.5 w-3.5" />}
                  <span>{micActive ? 'Stop Mic' : birthdayContent.cake.micPromptLabel}</span>
                </button>
              </div>

              {micStatus && (
                <p className="max-w-md text-xs text-cosmic-blush/90">{micStatus}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
