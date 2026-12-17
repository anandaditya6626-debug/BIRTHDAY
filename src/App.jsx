import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ParticleBackground from './components/ParticleBackground';
import MusicController from './components/MusicController';
import ProgressConstellation from './components/ProgressConstellation';
import CosmicIntro from './components/CosmicIntro';
import GiftReveal from './components/GiftReveal';
import HerUniverse from './components/HerUniverse';
import MemoryGalaxy from './components/MemoryGalaxy';
import BirthdayLetter from './components/BirthdayLetter';
import BirthdayCake from './components/BirthdayCake';
import GrandFinale from './components/GrandFinale';
import SecretSurprise, { SecretStarTrigger } from './components/SecretSurprise';
import { birthdayContent } from './data/birthdayContent';

export default function App() {
  const [enteredUniverse, setEnteredUniverse] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [secretDiscovered, setSecretDiscovered] = useState(false);

  const handleOpenSecret = () => {
    setSecretDiscovered(true);
    setSecretOpen(true);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-cosmic-deep text-cosmic-champagne">
      {/* Persistent cosmic starfield, aurora, floating petals, and particle bursts */}
      <ParticleBackground galaxyMode={secretOpen} celebrated={giftOpened} />

      {/* Optional background music controller */}
      <MusicController />

      <AnimatePresence mode="wait">
        {!enteredUniverse ? (
          <CosmicIntro key="cosmic-intro" onEnter={() => setEnteredUniverse(true)} />
        ) : (
          <motion.main
            key="universe-journey"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="relative z-10"
          >
            <ProgressConstellation />

            <GiftReveal isOpened={giftOpened} onOpen={() => setGiftOpened(true)} />

            <HerUniverse
              secretStarSlot={
                <SecretStarTrigger
                  discovered={secretDiscovered}
                  onDiscover={handleOpenSecret}
                />
              }
            />

            <MemoryGalaxy />

            <BirthdayLetter />

            <BirthdayCake />

            <GrandFinale />

            {/* Subtle closing whisper & discoverable hint */}
            <footer className="relative z-10 px-6 pt-6 pb-20 text-center md:pb-14">
              <p className="font-serif text-sm italic tracking-wide text-cosmic-lilac/60">
                {birthdayContent.secretSurprise.hintText}
              </p>
              <p className="mt-3 text-[11px] uppercase tracking-[0.26em] text-cosmic-lilac/40">
                Made with love for {birthdayContent.recipientName}
              </p>
            </footer>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Secret Constellation Modal */}
      <SecretSurprise isOpen={secretOpen} onClose={() => setSecretOpen(false)} />
    </div>
  );
}
