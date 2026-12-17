import { Component, Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, RotateCcw, Sparkles, X } from 'lucide-react';
import { birthdayContent } from '../data/birthdayContent';
import { useDevicePerformance } from '../hooks/useDevicePerformance';
import { emitCosmicBurst } from './ParticleBackground';

const MemoryGalaxy3DScene = lazy(() => import('./MemoryGalaxy3DScene'));

class GalaxyWebGLBoundary extends Component {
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

/**
 * Lightweight 2.5D celestial planetarium for mobile and reduced-motion devices.
 */
function LightweightGalaxyStage({ planets, selectedPlanet, onSelectPlanet }) {
  const { prefersReducedMotion } = useDevicePerformance();

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Subtle sweeping orbital paths */}
      <svg
        viewBox="0 0 400 400"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
      >
        <ellipse
          cx="200"
          cy="200"
          rx="165"
          ry="95"
          transform="rotate(-14 200 200)"
          fill="none"
          stroke="#D9B8F0"
          strokeDasharray="4 6"
          strokeWidth="1"
        />
        <ellipse
          cx="200"
          cy="200"
          rx="130"
          ry="150"
          transform="rotate(20 200 200)"
          fill="none"
          stroke="#F5C9DD"
          strokeDasharray="3 7"
          strokeWidth="0.9"
        />
      </svg>

      {planets.map((planet, idx) => {
        const isSelected = selectedPlanet?.id === planet.id;
        const hiddenBehind = Boolean(selectedPlanet && !isSelected);

        return (
          <motion.button
            key={planet.id}
            type="button"
            onClick={() => onSelectPlanet(planet)}
            aria-label={`Explore ${planet.name}`}
            animate={
              isSelected
                ? {
                    left: '50%',
                    top: '30%',
                    scale: 1.45,
                    opacity: 1,
                  }
                : hiddenBehind
                  ? {
                      left: `${planet.mobilePos.x}%`,
                      top: `${planet.mobilePos.y}%`,
                      scale: 0.6,
                      opacity: 0.2,
                    }
                  : {
                      left: `${planet.mobilePos.x}%`,
                      top: `${planet.mobilePos.y}%`,
                      scale: 1,
                      opacity: 1,
                      y: prefersReducedMotion ? 0 : [0, idx % 2 === 0 ? -8 : 8, 0],
                    }
            }
            transition={{
              duration: 0.75,
              ease: [0.22, 1, 0.36, 1],
              y: { duration: 4.5 + idx * 0.6, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
          >
            <div className="relative flex flex-col items-center">
              {/* Planet glow */}
              <span
                aria-hidden="true"
                className="absolute inset-0 scale-150 rounded-full blur-xl transition-opacity duration-500"
                style={{ backgroundColor: planet.colors.glow }}
              />
              {/* Tilted orbital ring */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-11 w-24 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-full border-2 opacity-75 sm:h-12 sm:w-28"
                style={{ borderColor: planet.colors.ring }}
              />
              {/* 3D-shaded radial sphere */}
              <span
                className="relative block h-16 w-16 rounded-full shadow-[inset_-10px_-10px_22px_rgba(16,8,34,0.75),0_0_25px_rgba(217,184,240,0.35)] transition-transform duration-300 group-hover:scale-110 sm:h-20 sm:w-20"
                style={{
                  background: `radial-gradient(circle at 32% 28%, ${planet.colors.primary} 0%, ${planet.colors.secondary} 62%, #191030 100%)`,
                }}
              />
              {!selectedPlanet && (
                <span className="mt-3 whitespace-nowrap rounded-full border border-cosmic-lilac/30 bg-cosmic-deep/80 px-2.5 py-0.5 font-serif text-[11px] tracking-wider text-cosmic-champagne backdrop-blur-sm">
                  {planet.name}
                </span>
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

/**
 * Section Four — The Memory Galaxy (No Photos).
 * Interactive 3D cosmic universe with four explorable planets,
 * a connect-the-stars constellation experience, and a hidden secret star.
 */
export default function MemoryGalaxy() {
  const { useHeavy3D, prefersReducedMotion } = useDevicePerformance();
  const { planets, constellation, hiddenStar } = birthdayContent.memoryGalaxy;

  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [connectedIds, setConnectedIds] = useState([]);
  const [hiddenStarOpen, setHiddenStarOpen] = useState(false);

  const constellationComplete = connectedIds.length === constellation.stars.length;

  const handleSelectPlanet = useCallback(
    (planet, clickEvent) => {
      if (clickEvent?.currentTarget) {
        const rect = clickEvent.currentTarget.getBoundingClientRect();
        emitCosmicBurst({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          count: 45,
          mode: 'burst',
        });
      } else {
        emitCosmicBurst({
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
          count: 45,
          mode: 'burst',
        });
      }
      setSelectedPlanet(planet);
    },
    []
  );

  const handleReturnToGalaxy = useCallback(() => {
    setSelectedPlanet(null);
  }, []);

  const stepPlanet = useCallback(
    (dir) => {
      if (!selectedPlanet) return;
      const idx = planets.findIndex((p) => p.id === selectedPlanet.id);
      const next = (idx + dir + planets.length) % planets.length;
      setSelectedPlanet(planets[next]);
    },
    [selectedPlanet, planets]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (hiddenStarOpen) setHiddenStarOpen(false);
        else if (selectedPlanet) setSelectedPlanet(null);
      }
      if (selectedPlanet && !hiddenStarOpen) {
        if (e.key === 'ArrowRight') stepPlanet(1);
        if (e.key === 'ArrowLeft') stepPlanet(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPlanet, hiddenStarOpen, stepPlanet]);

  const handleStarClick = (starId, e) => {
    if (connectedIds.includes(starId)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const next = [...connectedIds, starId];
    setConnectedIds(next);

    emitCosmicBurst({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      count: next.length === constellation.stars.length ? 75 : 22,
      mode: next.length === constellation.stars.length ? 'firework' : 'burst',
    });
  };

  const handleHiddenStarClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    emitCosmicBurst({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      count: 70,
      mode: 'firework',
    });
    setHiddenStarOpen(true);
  };

  const connectedStars = connectedIds
    .map((id) => constellation.stars.find((s) => s.id === id))
    .filter(Boolean);

  return (
    <section
      id="memory-galaxy"
      aria-label="The Memory Galaxy"
      className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-24 sm:px-6 sm:py-32"
    >
      {/* Dynamic subtle background nebula wash responding to the selected planet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-1000"
        style={{
          background: selectedPlanet
            ? `radial-gradient(circle at 50% 50%, ${selectedPlanet.colors.glow} 0%, rgba(48, 32, 77, 0.25) 48%, transparent 78%)`
            : 'radial-gradient(ellipse at 50% 48%, rgba(128, 100, 184, 0.18) 0%, rgba(245, 201, 221, 0.08) 42%, transparent 74%)',
        }}
      />

      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85 }}
        className="relative z-10 mx-auto mb-8 max-w-2xl text-center"
      >
        <p className="text-xs uppercase tracking-[0.28em] text-cosmic-lilac/85">
          {birthdayContent.memoryGalaxy.eyebrow}
        </p>
        <h2 className="text-glow-champagne mt-3 font-serif text-4xl font-semibold text-cosmic-champagne sm:text-5xl md:text-6xl">
          {birthdayContent.memoryGalaxy.title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-cosmic-lilac/80 sm:text-base">
          {birthdayContent.memoryGalaxy.subtitle}
        </p>
      </motion.div>

      {/* Main Cosmic Galaxy Viewport */}
      <div className="relative z-10 mx-auto h-[540px] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-cosmic-lilac/20 bg-gradient-to-b from-[#1a1135]/70 via-[#150d2b]/80 to-[#110a22]/85 shadow-[0_30px_90px_rgba(6,2,18,0.8),inset_0_0_80px_rgba(128,100,184,0.12)] sm:h-[620px]">
        {/* Lavender & Pink Nebula Clouds */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-cosmic-lavender/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-cosmic-blush/15 blur-3xl"
        />

        {/* 3D Planets Canvas (Desktop) or Lightweight Celestial Stage (Mobile / Fallback) */}
        <div className="absolute inset-0 z-10">
          {useHeavy3D ? (
            <GalaxyWebGLBoundary
              fallback={
                <LightweightGalaxyStage
                  planets={planets}
                  selectedPlanet={selectedPlanet}
                  onSelectPlanet={(p) => handleSelectPlanet(p)}
                />
              }
            >
              <Suspense
                fallback={
                  <LightweightGalaxyStage
                    planets={planets}
                    selectedPlanet={selectedPlanet}
                    onSelectPlanet={(p) => handleSelectPlanet(p)}
                  />
                }
              >
                <MemoryGalaxy3DScene
                  planets={planets}
                  selectedPlanet={selectedPlanet}
                  onSelectPlanet={(p) => handleSelectPlanet(p)}
                />
              </Suspense>
            </GalaxyWebGLBoundary>
          ) : (
            <LightweightGalaxyStage
              planets={planets}
              selectedPlanet={selectedPlanet}
              onSelectPlanet={(p) => handleSelectPlanet(p)}
            />
          )}
        </div>

        {/* Interactive Constellation Layer (visible when browsing galaxy) */}
        {!selectedPlanet && (
          <div className="pointer-events-none absolute inset-0 z-20">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <filter id="starLineGlow">
                  <feGaussianBlur stdDeviation="0.6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {connectedStars.length > 1 &&
                connectedStars.slice(0, -1).map((star, i) => {
                  const nextStar = connectedStars[i + 1];
                  return (
                    <line
                      key={`${star.id}-${nextStar.id}`}
                      x1={star.x}
                      y1={star.y}
                      x2={nextStar.x}
                      y2={nextStar.y}
                      stroke="#F8EACB"
                      strokeOpacity="0.85"
                      strokeWidth="0.35"
                      strokeLinecap="round"
                      filter="url(#starLineGlow)"
                    />
                  );
                })}
            </svg>

            {/* Interactive Constellation Stars */}
            {constellation.stars.map((star, idx) => {
              const order = connectedIds.indexOf(star.id);
              const isConnected = order !== -1;

              return (
                <button
                  key={star.id}
                  type="button"
                  onClick={(e) => handleStarClick(star.id, e)}
                  aria-label={`Constellation star ${idx + 1}${isConnected ? ' connected' : ''}`}
                  style={{ left: `${star.x}%`, top: `${star.y}%` }}
                  className="pointer-events-auto group absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-champagne"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute rounded-full transition-all duration-500 ${
                      isConnected
                        ? 'h-6 w-6 bg-cosmic-champagne/40 blur-[4px]'
                        : 'h-4 w-4 animate-pulse bg-cosmic-lilac/35 blur-[3px] group-hover:scale-150 group-hover:bg-cosmic-champagne/50'
                    }`}
                  />
                  <span
                    className={`relative block rounded-full transition-all duration-300 ${
                      isConnected
                        ? 'h-3 w-3 bg-cosmic-champagne shadow-[0_0_14px_rgba(248,234,203,1)]'
                        : 'h-2.5 w-2.5 bg-cosmic-lilac/85 ring-2 ring-cosmic-champagne/30 group-hover:scale-125 group-hover:bg-cosmic-champagne'
                    }`}
                  />
                </button>
              );
            })}

            {/* Constellation Prompt or Completed Reveal */}
            <div className="pointer-events-none absolute inset-x-0 top-4 flex justify-center px-4">
              <AnimatePresence mode="wait">
                {!constellationComplete ? (
                  <motion.div
                    key="constellation-hint"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-cosmic-lilac/25 bg-cosmic-deep/65 px-4 py-1.5 text-[11px] tracking-wide text-cosmic-lilac/90 backdrop-blur-md sm:text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-cosmic-champagne" />
                    <span>
                      {constellation.prompt} ({connectedIds.length}/{constellation.stars.length})
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="constellation-done"
                    initial={{ opacity: 0, y: -10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-cosmic pointer-events-auto flex max-w-md flex-col items-center rounded-2xl px-5 py-3.5 text-center"
                  >
                    <p className="whitespace-pre-line font-serif text-base italic leading-relaxed text-cosmic-champagne sm:text-lg">
                      {constellation.completedMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => setConnectedIds([])}
                      className="mt-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-cosmic-lilac/75 hover:text-cosmic-champagne focus:outline-none"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Trace Again</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Hidden Star tucked quietly in the corner of the galaxy */}
        {!selectedPlanet && (
          <button
            type="button"
            onClick={handleHiddenStarClick}
            aria-label="Discover hidden galaxy star"
            title="A quiet star in the distance..."
            className="group absolute bottom-5 left-5 z-30 flex h-11 w-11 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-champagne sm:bottom-7 sm:left-7"
          >
            <span
              aria-hidden="true"
              className="absolute h-5 w-5 animate-pulse-soft rounded-full bg-cosmic-blush/25 blur-sm transition-transform duration-300 group-hover:scale-150 group-hover:bg-cosmic-champagne/45"
            />
            <svg
              viewBox="0 0 32 32"
              className="relative h-5 w-5 text-cosmic-champagne/75 transition-all duration-500 group-hover:rotate-45 group-hover:scale-125 group-hover:text-cosmic-champagne"
            >
              <path
                d="M16 3 L18.6 13.4 L29 16 L18.6 18.6 L16 29 L13.4 18.6 L3 16 L13.4 13.4 Z"
                fill="currentColor"
              />
            </svg>
          </button>
        )}

        {/* Expanded Planet Interactive Experience Overlay */}
        <AnimatePresence>
          {selectedPlanet && (
            <motion.div
              key={selectedPlanet.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.2 : 0.45 }}
              className="pointer-events-none absolute inset-0 z-30 flex items-end justify-center p-4 sm:items-center sm:justify-end sm:p-10"
            >
              <motion.div
                initial={{ opacity: 0, x: 24, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 16, y: 12, scale: 0.97 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="glass-cosmic pointer-events-auto relative w-full max-w-md rounded-3xl p-6 text-left sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cosmic-champagne/30 bg-cosmic-champagne/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-cosmic-champagne">
                  <Sparkles className="h-3 w-3 text-cosmic-blush" />
                  <span>{selectedPlanet.theme}</span>
                </span>

                <h3 className="text-glow-champagne mt-4 font-serif text-3xl font-semibold tracking-wide text-cosmic-champagne sm:text-4xl">
                  {selectedPlanet.name}
                </h3>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.15 }}
                  className="mt-4 font-serif text-xl italic leading-relaxed text-cosmic-blush sm:text-2xl"
                >
                  “{selectedPlanet.reveal}”
                </motion.p>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.28 }}
                  className="mt-3 text-xs leading-relaxed text-cosmic-lilac/85 sm:text-sm"
                >
                  {selectedPlanet.note}
                </motion.p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-cosmic-lilac/20 pt-4">
                  <button
                    type="button"
                    onClick={handleReturnToGalaxy}
                    className="inline-flex items-center gap-2 rounded-full border border-cosmic-champagne/45 bg-cosmic-violet/70 px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-cosmic-champagne transition-all hover:scale-[1.03] hover:border-cosmic-champagne focus:outline-none"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{birthdayContent.memoryGalaxy.returnLabel}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => stepPlanet(-1)}
                      aria-label="Previous planet"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-cosmic-lilac/30 text-cosmic-lilac transition-colors hover:border-cosmic-champagne hover:text-cosmic-champagne focus:outline-none"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepPlanet(1)}
                      aria-label="Next planet"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-cosmic-lilac/30 text-cosmic-lilac transition-colors hover:border-cosmic-champagne hover:text-cosmic-champagne focus:outline-none"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle Floating Planet Orbit Selector Chips (touch & keyboard accessible) */}
      <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {planets.map((planet) => {
          const active = selectedPlanet?.id === planet.id;
          return (
            <button
              key={planet.id}
              type="button"
              onClick={(e) => handleSelectPlanet(planet, e)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs tracking-wider transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-champagne ${
                active
                  ? 'border-cosmic-champagne/75 bg-cosmic-violet/80 text-cosmic-champagne shadow-[0_0_20px_rgba(248,234,203,0.3)]'
                  : 'border-cosmic-lilac/25 bg-cosmic-deep/65 text-cosmic-lilac/85 hover:border-cosmic-lilac/60 hover:text-cosmic-champagne'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: planet.colors.primary }}
              />
              <span>{planet.name}</span>
            </button>
          );
        })}
      </div>

      {/* Hidden Galaxy Star Modal */}
      <AnimatePresence>
        {hiddenStarOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={hiddenStar.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setHiddenStarOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#090418]/80 px-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-cosmic relative w-full max-w-md rounded-3xl px-7 py-10 text-center sm:px-10"
            >
              <button
                type="button"
                onClick={() => setHiddenStarOpen(false)}
                aria-label="Close hidden star message"
                className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-cosmic-lilac/30 text-cosmic-lilac hover:bg-white/10 hover:text-cosmic-champagne focus:outline-none"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-cosmic-champagne/35 bg-cosmic-champagne/10 px-3.5 py-1 text-[10px] uppercase tracking-[0.22em] text-cosmic-champagne">
                <Sparkles className="h-3 w-3 text-cosmic-blush" />
                <span>{hiddenStar.badge}</span>
              </span>

              <h3 className="text-glow-champagne mt-5 font-serif text-3xl font-semibold text-cosmic-champagne">
                {hiddenStar.title}
              </h3>

              <p className="mt-4 font-serif text-xl italic leading-relaxed text-cosmic-lilac">
                {hiddenStar.message}
              </p>

              <button
                type="button"
                onClick={() => setHiddenStarOpen(false)}
                className="mt-7 rounded-full border border-cosmic-lilac/40 bg-cosmic-violet/60 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-cosmic-champagne transition-all hover:border-cosmic-champagne focus:outline-none"
              >
                {hiddenStar.closeLabel}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
