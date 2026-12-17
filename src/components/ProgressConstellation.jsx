import { useEffect, useState } from 'react';
import { birthdayContent } from '../data/birthdayContent';

/**
 * Subtle constellation progress indicator for jumping between chapters
 * without adding a heavy navigation bar.
 */
export default function ProgressConstellation() {
  const [activeId, setActiveId] = useState(birthdayContent.chapters[0].id);
  const [scrollRatio, setScrollRatio] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollRatio(Math.min(1, Math.max(0, window.scrollY / maxScroll)));

      const viewportMid = window.innerHeight * 0.42;
      for (let i = birthdayContent.chapters.length - 1; i >= 0; i--) {
        const el = document.getElementById(birthdayContent.chapters[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= viewportMid) {
            setActiveId(birthdayContent.chapters[i].id);
            break;
          }
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToChapter = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Subtle top hairline progress */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-40 h-[2px] bg-white/5"
      >
        <div
          className="h-full bg-gradient-to-r from-cosmic-lavender via-cosmic-lilac to-cosmic-blush transition-[width] duration-150"
          style={{ width: `${scrollRatio * 100}%` }}
        />
      </div>

      {/* Desktop subtle star-dot rail */}
      <nav
        aria-label="Story chapters"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 md:flex"
      >
        {birthdayContent.chapters.map((chapter) => {
          const isActive = activeId === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => scrollToChapter(chapter.id)}
              aria-label={`Jump to ${chapter.label}`}
              className="group flex items-center gap-3 py-0.5 focus:outline-none"
            >
              <span
                className={`text-[11px] uppercase tracking-[0.2em] transition-all duration-300 ${
                  isActive
                    ? 'translate-x-0 text-cosmic-champagne opacity-95'
                    : 'translate-x-2 text-cosmic-lilac/60 opacity-0 group-hover:translate-x-0 group-hover:opacity-90'
                }`}
              >
                {chapter.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'h-3 w-3 bg-cosmic-champagne shadow-[0_0_12px_rgba(248,234,203,0.9)]'
                    : 'h-2 w-2 bg-cosmic-lilac/40 group-hover:scale-125 group-hover:bg-cosmic-lilac'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Mobile compact bottom chapter pill */}
      <nav
        aria-label="Story chapters"
        className="glass-cosmic fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full px-3.5 py-2 md:hidden"
      >
        {birthdayContent.chapters.map((chapter) => {
          const isActive = activeId === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => scrollToChapter(chapter.id)}
              aria-label={`Jump to ${chapter.label}`}
              title={chapter.label}
              className="flex items-center justify-center p-1 focus:outline-none"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'h-2.5 w-6 bg-gradient-to-r from-cosmic-lilac to-cosmic-champagne shadow-[0_0_10px_rgba(217,184,240,0.8)]'
                    : 'h-2 w-2 bg-cosmic-lilac/40'
                }`}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
}
