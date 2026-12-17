import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { birthdayContent } from '../data/birthdayContent';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

gsap.registerPlugin(ScrollTrigger);

/**
 * Section Three — Her Little Universe.
 * Scroll-choreographed celestial tribute with orbital rings,
 * poetic animated typography, and editable constellation highlights.
 */
export default function HerUniverse({ secretStarSlot }) {
  const sectionRef = useRef(null);
  const orbitRef = useRef(null);
  const { prefersReducedMotion } = useDevicePerformance();

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.universe-line', {
        y: 34,
        opacity: 0,
        duration: 1.05,
        stagger: 0.24,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 68%',
          once: true,
        },
      });

      gsap.from('.constellation-pill', {
        y: 26,
        opacity: 0,
        scale: 0.94,
        duration: 0.85,
        stagger: 0.18,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.constellation-grid',
          start: 'top 80%',
          once: true,
        },
      });

      if (orbitRef.current) {
        gsap.to(orbitRef.current, {
          rotation: 32,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="her-universe"
      ref={sectionRef}
      aria-label="Her Little Universe"
      className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-28 sm:py-36"
    >
      {/* Parallax orbital rings (organic non-rectangular framing) */}
      <div
        ref={orbitRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 sm:h-[620px] sm:w-[620px] lg:h-[760px] lg:w-[760px]"
      >
        <div className="absolute inset-0 rounded-full border border-cosmic-lilac/15" />
        <div className="absolute inset-10 rotate-12 rounded-full border border-dashed border-cosmic-blush/20 sm:inset-16" />
        <div className="absolute inset-20 -rotate-6 rounded-full border border-cosmic-champagne/10 sm:inset-32" />
        <span className="absolute top-6 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-cosmic-champagne shadow-[0_0_16px_rgba(248,234,203,0.9)]" />
        <span className="absolute bottom-14 right-10 h-2 w-2 rounded-full bg-cosmic-blush shadow-[0_0_14px_rgba(245,201,221,0.9)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cosmic-lilac/25 bg-cosmic-violet/35 px-4 py-1.5 text-xs uppercase tracking-[0.28em] text-cosmic-lilac">
          <Sparkles className="h-3.5 w-3.5 text-cosmic-champagne" />
          <span>{birthdayContent.herUniverse.eyebrow}</span>
        </div>

        <div className="space-y-6 sm:space-y-8">
          {birthdayContent.herUniverse.lines.map((line, index) => (
            <p
              key={line}
              className={`universe-line font-serif leading-snug tracking-wide ${
                index === 0
                  ? 'text-glow-lilac text-3xl font-medium text-cosmic-champagne sm:text-5xl md:text-6xl'
                  : index === 1
                    ? 'text-2xl font-normal italic text-cosmic-lilac sm:text-4xl md:text-5xl'
                    : 'text-glow-champagne text-2xl font-medium text-cosmic-blush sm:text-4xl md:text-5xl'
              }`}
            >
              {line}
            </p>
          ))}
        </div>

        {/* Floating organic constellation orbs */}
        <div className="constellation-grid relative mt-16 grid grid-cols-1 gap-5 sm:mt-20 sm:grid-cols-3 sm:gap-7">
          {birthdayContent.herUniverse.constellations.map((item, idx) => (
            <div
              key={item.title}
              className={`constellation-pill glass-cosmic rounded-full px-6 py-6 text-center transition-transform duration-500 hover:-translate-y-1.5 ${
                idx === 1 ? 'sm:-translate-y-4' : ''
              }`}
            >
              <span className="mb-1.5 inline-block h-1.5 w-1.5 rounded-full bg-cosmic-champagne shadow-[0_0_10px_rgba(248,234,203,0.9)]" />
              <h3 className="font-serif text-xl font-semibold tracking-wider text-cosmic-champagne">
                {item.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-cosmic-lilac/80 sm:text-sm">
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Hidden discoverable star nestled organically among the constellations */}
      {secretStarSlot}
    </section>
  );
}
