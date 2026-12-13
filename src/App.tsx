import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { ForestScene } from './components/ForestScene';
import { EnvelopeIntro } from './components/EnvelopeIntro';
import { BunnyCharacter, BunnyMood } from './components/BunnyCharacter';
import { PawButton } from './components/PawButton';
import { Fireflies } from './components/Fireflies';
import { LetterModal } from './components/LetterModal';
import { MusicDock } from './components/MusicDock';
import { HELLOS, QUESTIONS, REASONS } from './data/content';
import { MusicProvider } from './context/MusicContext';
import { forestAudio } from './utils/forestAudio';

interface HeartParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  duration: number;
}

interface FlyingCarrot {
  id: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export default function App() {
  const [phase, setPhase] = useState<'intro' | 'play'>('intro');
  const [mode, setMode] = useState<'ask' | 'home'>('ask');
  const [qIndex, setQIndex] = useState(0);
  const [nosCount, setNosCount] = useState(0);
  const [busy, setBusy] = useState(false);

  const [mood, setMood] = useState<BunnyMood>('neutral');
  const [isHopping, setIsHopping] = useState(false);
  const [speech, setSpeech] = useState('Tap a paw to answer.');
  const [speechKey, setSpeechKey] = useState(0);

  const [caughtFireflies, setCaughtFireflies] = useState<Record<number, number>>({});
  const [foundCount, setFoundCount] = useState(0);
  const [letterOpen, setLetterOpen] = useState(false);

  const [hearts, setHearts] = useState<HeartParticle[]>([]);
  const [carrots, setCarrots] = useState<FlyingCarrot[]>([]);
  const [autoStartMusic, setAutoStartMusic] = useState(0);

  const bunnyRef = useRef<HTMLButtonElement | null>(null);
  const carrotPawRef = useRef<HTMLButtonElement | null>(null);
  const helloIdxRef = useRef(0);
  const nextIdRef = useRef(1);
  const hopTimerRef = useRef<number | null>(null);
  const moodTimerRef = useRef<number | null>(null);
  const stepTransitionRef = useRef<number | null>(null);

  const say = useCallback((text: string) => {
    setSpeech(text);
    setSpeechKey((k) => k + 1);
  }, []);

  const triggerHop = useCallback(() => {
    if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
    setIsHopping(false);
    requestAnimationFrame(() => {
      setIsHopping(true);
    });
    hopTimerRef.current = window.setTimeout(() => setIsHopping(false), 740);
  }, []);

  const getBunnyPoint = useCallback((sx: number, sy: number): [number, number] => {
    const svg = bunnyRef.current?.querySelector('svg');
    if (!svg) return [window.innerWidth / 2, window.innerHeight / 2];
    const rect = svg.getBoundingClientRect();
    return [rect.left + (rect.width * sx) / 300, rect.top + (rect.height * sy) / 360];
  }, []);

  const spawnHeart = useCallback((x: number, y: number) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = nextIdRef.current++;
    const duration = rand(1.0, 1.55);
    const particle: HeartParticle = {
      id,
      x,
      y,
      dx: rand(-58, 58),
      dy: -rand(80, 168),
      size: rand(15, 28),
      duration,
    };
    setHearts((prev) => [...prev.slice(-36), particle]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((p) => p.id !== id));
    }, duration * 1000 + 80);
  }, []);

  const burstHearts = useCallback(
    (count: number) => {
      for (let i = 0; i < count; i++) {
        const [hx, hy] = getBunnyPoint(rand(55, 245), rand(80, 220));
        window.setTimeout(() => spawnHeart(hx, hy), i * 32);
      }
    },
    [getBunnyPoint, spawnHeart]
  );

  useEffect(() => {
    return () => {
      if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
      if (stepTransitionRef.current) window.clearTimeout(stepTransitionRef.current);
    };
  }, []);

  // Intro completed -> move into questions
  const handleIntroComplete = () => {
    setPhase('play');
    setMode('ask');
    setQIndex(0);
    setNosCount(0);
    setBusy(false);
    setMood('neutral');
    say('Tap a paw to answer.');
  };

  const currentQuestion = QUESTIONS[qIndex] ?? QUESTIONS[0];
  const noConvertedToYes = nosCount >= currentQuestion.no.length;

  const handleYes = () => {
    if (busy) return;
    if (stepTransitionRef.current) window.clearTimeout(stepTransitionRef.current);
    setBusy(true);
    setMood('happy');
    triggerHop();
    forestAudio.playHopPop();
    burstHearts(14);
    say(currentQuestion.yes);

    const isLastQuestion = qIndex + 1 >= QUESTIONS.length;
    const delayMs = isLastQuestion ? 3600 : 2000;

    stepTransitionRef.current = window.setTimeout(() => {
      stepTransitionRef.current = null;
      if (!isLastQuestion) {
        setQIndex((prev) => prev + 1);
        setNosCount(0);
        setBusy(false);
        setMood('neutral');
        say('Tap a paw to answer.');
      } else {
        setMode('home');
        setBusy(false);
        setMood('happy');
        // Keep the last question's sweet answer in the speech bubble so she can finish reading it
        triggerHop();
        forestAudio.playFireflyChime();
        burstHearts(24);
      }
    }, delayMs);
  };

  const handleBack = () => {
    if (stepTransitionRef.current) {
      window.clearTimeout(stepTransitionRef.current);
      stepTransitionRef.current = null;
    }
    setBusy(false);
    setMood('neutral');
    if (mode === 'home') {
      setMode('ask');
      setQIndex(QUESTIONS.length - 1);
      setNosCount(0);
      say('Tap a paw to answer.');
    } else if (qIndex > 0) {
      setQIndex((prev) => prev - 1);
      setNosCount(0);
      say('Tap a paw to answer.');
    } else {
      setPhase('intro');
    }
  };

  const handleNo = () => {
    if (busy) return;
    if (noConvertedToYes) {
      handleYes();
      return;
    }
    const pleas = currentQuestion.no;
    setMood('sad');
    say(pleas[nosCount]);
    setNosCount((n) => n + 1);
  };

  const handleTapBunny = () => {
    triggerHop();
    forestAudio.playHopPop();
    const [hx, hy] = getBunnyPoint(150, 108);
    spawnHeart(hx, hy);
    if (mode === 'home') {
      say(HELLOS[helloIdxRef.current++ % HELLOS.length]);
    }
  };

  const handlePetProgress = (cx: number, cy: number) => {
    setMood('happy');
    spawnHeart(cx, cy);
  };

  const handlePetEnd = () => {
    if (mode === 'home') {
      say("Mmm, that's nice.");
    }
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      setMood((prev) => (prev === 'happy' ? 'neutral' : prev));
    }, 950);
  };

  const handleOpenLetter = () => {
    triggerHop();
    say('Here it is. Read it slowly.');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      setLetterOpen(true);
    }, calm ? 0 : 420);
  };

  const handleCatchFirefly = (index: number, x: number, y: number) => {
    let assignedNumber = caughtFireflies[index];
    let isFresh = false;
    let nextTotal = foundCount;

    if (assignedNumber === undefined) {
      isFresh = true;
      nextTotal = foundCount + 1;
      assignedNumber = nextTotal;
      setCaughtFireflies((prev) => ({ ...prev, [index]: assignedNumber }));
      setFoundCount(nextTotal);
    }

    forestAudio.playFireflyChime();
    say(`Reason ${assignedNumber}: ${REASONS[assignedNumber - 1]}`);
    spawnHeart(x, y);

    if (isFresh && nextTotal === REASONS.length) {
      window.setTimeout(() => {
        say('You found all seven! Now open your letter.');
      }, 3400);
    }
  };

  const startMunch = useCallback(() => {
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    setMood('munch');
    say('Nom nom. Thank you!');
    moodTimerRef.current = window.setTimeout(() => {
      setMood('neutral');
      const [hx, hy] = getBunnyPoint(150, 108);
      spawnHeart(hx, hy);
    }, 1400);
  }, [getBunnyPoint, say, spawnHeart]);

  const handleFeedCarrot = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fromRect = carrotPawRef.current?.getBoundingClientRect();
    const [toX, toY] = getBunnyPoint(150, 200);

    if (calm || !fromRect) {
      triggerHop();
      startMunch();
      return;
    }

    const id = nextIdRef.current++;
    const carrot: FlyingCarrot = {
      id,
      fromX: fromRect.left + fromRect.width / 2 - 16,
      fromY: fromRect.top - 16,
      toX: toX - 16,
      toY: toY - 8,
    };
    setCarrots((prev) => [...prev, carrot]);

    window.setTimeout(() => {
      setCarrots((prev) => prev.filter((c) => c.id !== id));
      triggerHop();
      forestAudio.playHopPop();
      startMunch();
    }, 640);
  };

  const handleHugBurst = (left: number, right: number, top: number) => {
    forestAudio.playHugChord();
    for (let i = 0; i < 24; i++) {
      window.setTimeout(() => {
        spawnHeart(rand(left, right), top);
      }, i * 28);
    }
  };

  const yesScale = mode === 'ask' ? 1 + nosCount * 0.14 : 1;
  const noScale = mode === 'ask' && !noConvertedToYes ? 1 - nosCount * 0.09 : 1;

  return (
    <MusicProvider>
      <div className="relative min-h-dvh w-full flex flex-col">
        <ForestScene />
        {phase === 'play' && (
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className="fixed top-3.5 left-3.5 sm:top-5 sm:left-5 z-30 flex items-center gap-1.5 h-[52px] pl-3.5 pr-4 rounded-full bg-[#0a2216]/88 border border-[#3e7152]/55 backdrop-blur-md text-[#f6f0e1] text-[13px] font-semibold shadow-[0_10px_28px_rgba(3,10,6,0.5)] hover:bg-[#133824] active:scale-95 transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-[#f8dc86] shrink-0" />
            <span>Back</span>
          </button>
        )}
        <MusicDock autoStartSignal={autoStartMusic} />

      <main className="relative z-10 flex-1 w-full max-w-[680px] mx-auto flex flex-col px-4 pt-20 pb-6 sm:pt-20 sm:pb-8">
        <AnimatePresence mode="wait">
          {phase === 'intro' ? (
            <EnvelopeIntro
              key="intro"
              onFirstInteract={() => setAutoStartMusic((s) => s + 1)}
              onComplete={handleIntroComplete}
            />
          ) : (
            <motion.div
              key="play"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="flex-1 flex flex-col justify-between"
            >
              {/* Header */}
              <header className="text-center px-4 pt-1">
                <h1 className="m-0 font-display italic font-semibold text-[clamp(28px,7.5vw,44px)] leading-[1.12] text-[#f6f0e1] text-balance drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]">
                  {mode === 'ask' ? currentQuestion.ask : 'I love you too'}
                </h1>
                <p className="mt-1.5 mb-0 text-[15px] text-[#bcd3c2]">
                  {mode === 'ask'
                    ? `Question ${qIndex + 1} of ${QUESTIONS.length}`
                    : 'Your letter is waiting. Tap a paw.'}
                </p>
              </header>

              {/* Moonlit Clearing Stage */}
              <section className="relative flex-1 flex flex-col items-center justify-center py-3 min-h-[340px]">
                {mode === 'home' && (
                  <Fireflies
                    caughtMap={caughtFireflies}
                    onCatch={handleCatchFirefly}
                  />
                )}

                <BunnyCharacter
                  bunnyRef={bunnyRef}
                  mood={mood}
                  isHopping={isHopping}
                  speech={speech}
                  speechKey={speechKey}
                  mode={mode}
                  onTapBunny={handleTapBunny}
                  onTapEnvelope={handleOpenLetter}
                  onPetProgress={handlePetProgress}
                  onPetEnd={handlePetEnd}
                />
              </section>

              {/* Footer Paws */}
              <footer className="text-center pt-1">
                {mode === 'ask' ? (
                  <div className="flex justify-center items-end gap-9 min-h-[132px]">
                    <PawButton
                      label="Yes"
                      variant="yes"
                      scale={yesScale}
                      onClick={handleYes}
                    />
                    <PawButton
                      label={noConvertedToYes ? 'Yes' : 'No'}
                      variant={noConvertedToYes ? 'yes' : 'neutral'}
                      scale={noScale}
                      onClick={handleNo}
                    />
                  </div>
                ) : (
                  <div>
                    <p className="mt-0 mb-3 text-[14px] text-[#bcd3c2] tabular-nums">
                      Catch the fireflies bab, they have something for you.{' '}
                      <b className="text-[#f8dc86] font-extrabold">{foundCount}</b> of{' '}
                      {REASONS.length} reasons found
                    </p>
                    <div className="flex justify-center items-end gap-9 min-h-[126px]">
                      <PawButton
                        label="Letter"
                        variant="yes"
                        onClick={handleOpenLetter}
                      />
                      <PawButton
                        buttonRef={carrotPawRef}
                        label="Carrot"
                        variant="neutral"
                        onClick={handleFeedCarrot}
                      />
                    </div>
                  </div>
                )}
              </footer>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Flying Carrots Layer */}
      {carrots.map((c) => (
        <motion.div
          key={c.id}
          aria-hidden="true"
          initial={{ x: c.fromX, y: c.fromY, rotate: 0, scale: 1 }}
          animate={{ x: c.toX, y: c.toY, rotate: 210, scale: 0.85 }}
          transition={{ duration: 0.64, ease: 'easeInOut' }}
          className="fixed top-0 left-0 w-8 pointer-events-none z-30"
        >
          <svg viewBox="0 0 30 56" className="w-full h-auto">
            <path
              d="M15 16c-2-8-8-12-12-12 1 8 5 12 12 12zm0 0c0-9 3-14 8-15 1 8-2 14-8 15z"
              fill="#7fb685"
            />
            <path d="M5 20c0-7 20-7 20 0L15 55z" fill="#ef8f45" />
            <path d="M9 26h6M16 35h5" stroke="#b9612a" strokeWidth="2" />
          </svg>
        </motion.div>
      ))}

      {/* Floating Hearts Layer */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden" aria-hidden="true">
        {hearts.map((h) => (
          <motion.span
            key={h.id}
            initial={{
              x: h.x,
              y: h.y,
              scale: 0.35,
              opacity: 1,
            }}
            animate={{
              x: h.x + h.dx,
              y: h.y + h.dy,
              scale: 1,
              opacity: 0,
            }}
            transition={{ duration: h.duration, ease: 'easeOut' }}
            style={{ width: h.size }}
            className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 leading-none"
          >
            <svg viewBox="0 0 24 22" className="w-full fill-[#f3a9b8]">
              <path d="M12 21C5 15 1 11.5 1 7a6 6 0 0 1 11-3.3A6 6 0 0 1 23 7c0 4.5-4 8-11 14z" />
            </svg>
          </motion.span>
        ))}
      </div>

      {/* The Love Letter Modal */}
      <LetterModal
        open={letterOpen}
        onClose={() => setLetterOpen(false)}
        onHugBurst={handleHugBurst}
      />
      </div>
    </MusicProvider>
  );
}
