/**
 * Central configuration for "A Little Universe for Agni".
 * Edit any text, letter paragraphs, captions, image paths, or audio here.
 */

export const birthdayContent = {
  recipientName: 'Agni',
  senderName: 'Aditya',

  chapters: [
    { id: 'gift-reveal', label: 'The Gift' },
    { id: 'her-universe', label: 'Her Universe' },
    { id: 'memory-galaxy', label: 'Memory Galaxy' },
    { id: 'birthday-letter', label: 'The Letter' },
    { id: 'make-a-wish', label: 'Make a Wish' },
    { id: 'grand-finale', label: 'Grand Finale' },
  ],

  intro: {
    prelude: 'Somewhere in this universe,\nsomeone extraordinary was born...',
    reveal: 'AND THAT SOMEONE IS AGNI.',
    cta: 'Enter Your Little Universe ✨',
  },

  giftReveal: {
    prompt: 'A little celestial keepsake awaits you',
    hint: 'Tap the glowing gift box to open',
    headline: 'HAPPY BIRTHDAY, AGNI!',
    subheadline: 'Today, the universe celebrates you.',
    continueHint: 'Scroll gently to wander through your universe',
  },

  herUniverse: {
    eyebrow: 'In Honor of You',
    lines: [
      'A little universe of its own.',
      'A heart that makes ordinary moments special.',
      'A person who deserves all the happiness in the world.',
    ],
    // Editable celestial orbiting constellations (kept timeless and warm)
    constellations: [
      { title: 'Warmth', subtitle: 'Light that reaches everyone near you' },
      { title: 'Kindness', subtitle: 'Quiet grace in every ordinary day' },
      { title: 'Joy', subtitle: 'Laughter that lingers like starlight' },
    ],
  },

  memoryGalaxy: {
    eyebrow: 'The Memory Galaxy',
    title: 'Four Worlds, One Bond',
    subtitle:
      'Explore the floating planets, trace the glowing stars into a constellation, or discover a quiet star hidden in the dark.',
    returnLabel: 'Return to Galaxy',
    planets: [
      {
        id: 'laugh',
        name: 'The Laugh Planet',
        theme: 'Fun, laughter and silly moments',
        reveal: "Life is simply more fun when you're around.",
        note: 'Orbiting on endless inside jokes and effortless joy.',
        colors: {
          primary: '#F8EACB',
          secondary: '#D9B8F0',
          ring: '#F5C9DD',
          glow: 'rgba(248, 234, 203, 0.32)',
        },
        position3D: [-3.1, 1.05, -0.4],
        mobilePos: { x: 24, y: 26 },
        size3D: 0.72,
      },
      {
        id: 'chaos',
        name: 'The Chaos Planet',
        theme: 'Best-friend energy',
        reveal:
          'A little madness, a lot of laughter, and a bond that never gets boring.',
        note: 'Where spontaneous ideas turn into the best stories.',
        colors: {
          primary: '#F5C9DD',
          secondary: '#8064B8',
          ring: '#D9B8F0',
          glow: 'rgba(245, 201, 221, 0.34)',
        },
        position3D: [2.95, 1.25, -0.9],
        mobilePos: { x: 74, y: 24 },
        size3D: 0.78,
      },
      {
        id: 'forever',
        name: 'The Forever Planet',
        theme: 'Friendship that feels like family',
        reveal: "Some friendships become family. You're my forever sister.",
        note: 'Anchored by trust, care, and a bond time cannot dim.',
        colors: {
          primary: '#8064B8',
          secondary: '#D9B8F0',
          ring: '#F8EACB',
          glow: 'rgba(128, 100, 184, 0.42)',
        },
        position3D: [-2.4, -1.25, 0.45],
        mobilePos: { x: 28, y: 68 },
        size3D: 0.84,
      },
      {
        id: 'wish',
        name: 'The Wish Planet',
        theme: 'Her birthday and future',
        reveal:
          'May your future be filled with beautiful surprises, endless happiness and dreams coming true.',
        note: 'Shining ahead with everything wonderful waiting for you.',
        colors: {
          primary: '#D9B8F0',
          secondary: '#F8EACB',
          ring: '#F5C9DD',
          glow: 'rgba(217, 184, 240, 0.38)',
        },
        position3D: [2.55, -1.1, 0.35],
        mobilePos: { x: 74, y: 70 },
        size3D: 0.76,
      },
    ],
    constellation: {
      prompt: 'Tap the scattered stars to weave our constellation',
      completedMessage:
        "Different stars, one beautiful universe.\nAnd I'm glad our paths crossed.",
      stars: [
        { id: 'c1', x: 16, y: 46 },
        { id: 'c2', x: 35, y: 36 },
        { id: 'c3', x: 50, y: 49 },
        { id: 'c4', x: 65, y: 37 },
        { id: 'c5', x: 84, y: 48 },
      ],
    },
    hiddenStar: {
      badge: 'Hidden Star Discovered',
      title: 'A Quiet Little Secret',
      message:
        'Even in a sky full of a billion galaxies, having you as my best friend and sister is my favorite miracle. Never stop shining, Agni.',
      closeLabel: 'Back to the Stars',
    },
  },

  letter: {
    eyebrow: 'A Letter from the Heart',
    introText: "There's something I want you to know...",
    buttonLabel: 'Open My Letter',
    replayLabel: 'Read Again',
    salutation: 'Dear Agni,',
    opening: 'Happy Birthday!',
    paragraphs: [
      "I honestly don't know how to put everything into words, but I want you to know how special you are to me.",
      "Some people become friends, but some become family without even realizing it. You're both my best friend and my sister, and that's something I'll always be grateful for.",
      'Thank you for being part of my life, for all the little moments, the laughter, the memories, and everything that makes our bond special.',
      'I hope this new year of your life brings you endless happiness, success, beautiful surprises, and everything your heart wishes for.',
      'Never forget how special you are.',
      'No matter how much life changes, I hope you always keep that beautiful smile.',
      'Happy Birthday once again, Agni.',
    ],
    signOff: 'With lots of love,\nAditya ❤️',
  },

  cake: {
    eyebrow: 'Make a Wish',
    title: 'Close Your Eyes & Wish',
    subtitle:
      'Tap each glowing candle to make a wish, or gently blow toward your microphone.',
    candleCount: 5,
    wishFulfilledText: 'May every little wish find its way to you.',
    relightLabel: 'Relight Candles',
    micPromptLabel: 'Blow Using Mic',
  },

  secretFinalMessage: {
    eyebrow: 'Unlocked After Exploring',
    unlockHint: 'A secret star waits at the edge of the celebration…',
    buttonLabel: 'Unlock Secret Final Message 💌',
    badge: 'Secret Final Message',
    message:
      "If I could choose my family and friends all over again, I'd still choose you.\n\nYou're not just my best friend. You're family to me.\n\nThank you for being a part of my life, Agni. No matter where life takes us, you'll always have a special place in my universe.\n\nHappy Birthday, my favourite person. ❤️",
    replayLabel: 'Read Again',
  },

  grandFinale: {
    eyebrow: 'Grand Birthday Finale',
    headline: 'HAPPY BIRTHDAY AGNI',
    subtitle: "The universe is brighter because you're in it.",
    signOff: 'With love, Aditya ❤️',
    celebrateLabel: 'Launch Fireworks Again ✨',
  },

  secretSurprise: {
    hintText: 'Look closely among the constellations… one quiet star holds a secret.',
    badge: 'Secret Constellation Found',
    message: [
      "Among billions of stars, I'm lucky to have found someone like you.",
      "You're not just a friend.\nYou're family.",
      "And I'm always going to be grateful for that.",
      'Happy Birthday, Agni. ❤️',
    ],
    closeLabel: 'Return to Your Universe',
  },

  music: {
    /**
     * Replace public/audio/universe-theme.wav with your own .mp3 or .wav file
     * and update `src` below if using a different filename.
     */
    src: '/audio/universe-theme.wav',
    title: 'Starlight Lullaby',
    maxVolume: 0.35,
  },
};
