import { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play } from 'lucide-react';
import { birthdayContent } from '../data/birthdayContent';

const STORAGE_KEY = 'agni_universe_music';

/**
 * Floating ambient music controller for the lullaby.
 * Stays mounted across all sections so music never restarts during transitions.
 * Respects browser autoplay rules and provides clear Playing / Paused states.
 */
export default function MusicController() {
  const audioRef = useRef(null);
  const fadeRafRef = useRef(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'paused'
  const [rememberedOn, setRememberedOn] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === 'on';
    } catch {
      return false;
    }
  });
  const [audioError, setAudioError] = useState(false);

  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';

  const cancelFade = () => {
    if (fadeRafRef.current) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  };

  const fadeVolume = (audio, from, to, durationMs, onComplete) => {
    cancelFade();
    const start = performance.now();
    audio.volume = from;

    const step = (now) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = progress * (2 - progress);
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));

      if (progress < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      } else {
        fadeRafRef.current = null;
        if (onComplete) onComplete();
      }
    };

    fadeRafRef.current = requestAnimationFrame(step);
  };

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio || audioError) return;

    if (isPlaying) {
      setStatus('paused');
      setRememberedOn(false);
      try {
        sessionStorage.setItem(STORAGE_KEY, 'off');
      } catch {
        // Ignore storage errors
      }
      fadeVolume(audio, audio.volume, 0, 500, () => {
        audio.pause();
      });
    } else {
      try {
        cancelFade();
        const startVol = audio.paused ? 0 : audio.volume;
        audio.volume = startVol;
        await audio.play();
        setStatus('playing');
        setRememberedOn(true);
        try {
          sessionStorage.setItem(STORAGE_KEY, 'on');
        } catch {
          // Ignore storage errors
        }
        fadeVolume(audio, startVol, birthdayContent.music.maxVolume, 1000);
      } catch {
        setStatus(audio.currentTime > 0 ? 'paused' : 'idle');
      }
    }
  };

  useEffect(() => {
    return () => {
      cancelFade();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const mobileLabel = isPlaying
    ? 'Playing'
    : isPaused
      ? 'Paused'
      : rememberedOn
        ? 'Resume'
        : 'Music';

  const desktopLabel = isPlaying
    ? `Playing · ${birthdayContent.music.title}`
    : isPaused
      ? 'Paused · Resume'
      : rememberedOn
        ? `Resume · ${birthdayContent.music.title}`
        : `Play · ${birthdayContent.music.title}`;

  return (
    <div className="fixed top-4 right-4 z-50 sm:top-6 sm:right-6">
      <audio
        ref={audioRef}
        src={birthdayContent.music.src}
        loop
        preload="metadata"
        onError={() => setAudioError(true)}
      />

      <button
        type="button"
        onClick={toggleMusic}
        disabled={audioError}
        aria-label={
          isPlaying
            ? 'Pause lullaby music'
            : isPaused
              ? 'Resume lullaby music'
              : 'Play lullaby music'
        }
        aria-pressed={isPlaying}
        className={`glass-cosmic group flex items-center gap-2.5 rounded-full px-3.5 py-2 text-xs font-medium tracking-wide transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-lilac disabled:opacity-50 sm:px-4 sm:py-2.5 sm:text-sm ${
          isPlaying
            ? 'border-cosmic-champagne/45 text-cosmic-champagne shadow-[0_0_26px_rgba(248,234,203,0.22)]'
            : isPaused
              ? 'border-cosmic-blush/35 text-cosmic-blush'
              : 'text-cosmic-lilac hover:border-cosmic-lilac/50 hover:text-cosmic-champagne'
        }`}
      >
        <span
          className={`relative flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
            isPlaying
              ? 'bg-cosmic-champagne/15 text-cosmic-champagne'
              : 'bg-cosmic-lilac/15 text-cosmic-lilac group-hover:text-cosmic-champagne'
          }`}
        >
          {isPlaying ? (
            <>
              <Music className="h-3.5 w-3.5 transition-opacity duration-200 group-hover:opacity-0" />
              <Pause className="absolute h-3.5 w-3.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
            </>
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5" />
          )}
        </span>

        <span className="sm:hidden">{mobileLabel}</span>
        <span className="hidden sm:inline">{desktopLabel}</span>

        {isPlaying ? (
          <span className="flex items-end gap-[2px]" aria-hidden="true">
            <span className="h-2 w-[2px] animate-pulse rounded-full bg-cosmic-champagne" />
            <span className="h-3.5 w-[2px] animate-pulse rounded-full bg-cosmic-lilac [animation-delay:150ms]" />
            <span className="h-2.5 w-[2px] animate-pulse rounded-full bg-cosmic-blush [animation-delay:300ms]" />
          </span>
        ) : (
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              isPaused ? 'bg-cosmic-blush/80' : 'bg-cosmic-lilac/40'
            }`}
          />
        )}
      </button>
    </div>
  );
}
