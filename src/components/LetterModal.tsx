import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pause, Play, X } from 'lucide-react';
import { LETTER_PARAGRAPHS } from '../data/content';
import { useMusic } from '../context/MusicContext';

interface LetterModalProps {
  open: boolean;
  onClose: () => void;
  onHugBurst: (left: number, right: number, top: number) => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function LetterModal({ open, onClose, onHugBurst }: LetterModalProps) {
  const {
    isPlaying,
    togglePlay,
    trackTitle,
    trackSubtitle,
    activeAudioSrc,
    currentTime,
    duration,
  } = useMusic();

  const [holding, setHolding] = useState(false);
  const [huggedOnce, setHuggedOnce] = useState(false);
  const [hugNote, setHugNote] = useState('');
  const hugTimerRef = useRef<number | null>(null);
  const hugBtnRef = useRef<HTMLButtonElement | null>(null);
  const noteRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (!open) {
      stopHold();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const stopHold = () => {
    if (hugTimerRef.current !== null) {
      window.clearTimeout(hugTimerRef.current);
      hugTimerRef.current = null;
    }
    setHolding(false);
  };

  const startHold = () => {
    if (hugTimerRef.current !== null) return;
    setHolding(true);
    hugTimerRef.current = window.setTimeout(() => {
      stopHold();
      const rect = hugBtnRef.current?.getBoundingClientRect();
      if (rect) {
        onHugBurst(rect.left, rect.right, rect.top);
      }
      setHuggedOnce(true);
      setHugNote('bunny felt that hug. so as your baby arce, HAHAHAHAHA');
      setTimeout(() => {
        noteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }, 1500);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Your love letter"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#030e09]/82 backdrop-blur-sm"
        >
          <motion.article
            initial={{ opacity: 0, y: 36, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="letter-scroll relative w-full max-w-[540px] max-h-[calc(100dvh-32px)] overflow-y-auto rounded-[16px] bg-[#f7f2e4] text-[#17382a] shadow-[0_28px_70px_rgba(0,0,0,0.65)] p-2"
          >
            <div className="rounded-[12px] border-2 border-dashed border-[#4f8060] px-5 pt-5 pb-7 sm:px-7 sm:pt-6 sm:pb-8 font-hand text-[16.5px] sm:text-[17.5px] leading-[1.68]">
              {/* Top Stamp & Close Button */}
              <div className="flex items-start justify-between mb-4">
                <svg
                  className="w-[54px] h-[64px] -rotate-6 shrink-0"
                  viewBox="0 0 54 64"
                  aria-label="Bunny post stamp"
                  role="img"
                >
                  <rect
                    x="2"
                    y="2"
                    width="50"
                    height="60"
                    rx="3"
                    fill="#2c5a3f"
                    stroke="#17382a"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                  <g fill="#fffaf2" stroke="#463028" strokeWidth="1.2">
                    <ellipse cx="20" cy="20" rx="4.6" ry="12" transform="rotate(-8 20 20)" />
                    <ellipse cx="34" cy="20" rx="4.6" ry="12" transform="rotate(8 34 20)" />
                    <ellipse cx="27" cy="40" rx="14.5" ry="12.5" />
                  </g>
                  <g fill="#f6a8ba">
                    <ellipse cx="19" cy="42" rx="3" ry="1.8" />
                    <ellipse cx="35" cy="42" rx="3" ry="1.8" />
                  </g>
                  <g fill="#2b1914">
                    <circle cx="21.5" cy="39" r="1.9" />
                    <circle cx="32.5" cy="39" r="1.9" />
                  </g>
                  <path d="M27 42v2q-2 2.2-4 0M27 44q2 2.2 4 0" fill="none" stroke="#463028" strokeWidth="1.1" strokeLinecap="round" />
                  <circle cx="27" cy="41.5" r="1.3" fill="#e47e95" />
                </svg>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close letter"
                  className="w-11 h-11 rounded-full border-2 border-[#17382a] bg-transparent text-[#17382a] flex items-center justify-center hover:bg-[#17382a]/10 active:scale-90 transition-transform"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Spinning Vinyl Disc Music Player */}
              <div className="mb-5 rounded-2xl bg-[#ede4cf] border border-[#4f8060]/40 px-3.5 py-2.5 flex items-center justify-between gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Spinning Vinyl + Tonearm */}
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="anim-disc-spin w-full h-full rounded-full relative shadow-[0_6px_14px_rgba(23,56,42,0.32)] border border-[#17382a]/40 flex items-center justify-center"
                      style={{
                        animationPlayState: isPlaying ? 'running' : 'paused',
                        background:
                          'radial-gradient(circle at center, #1b2720 0%, #111a15 36%, #2a3930 37%, #121c16 49%, #27362d 50%, #101914 63%, #25332a 64%, #111914 100%)',
                      }}
                    >
                      {/* Vinyl specular light reflection */}
                      <div
                        className="absolute inset-0 rounded-full opacity-30 pointer-events-none"
                        style={{
                          background:
                            'conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.55) 28deg, transparent 62deg, transparent 180deg, rgba(255,255,255,0.45) 210deg, transparent 245deg)',
                        }}
                      />
                      {/* Rose-pink vinyl center label */}
                      <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#f3a9b8] border-2 border-[#fffaf2]/80 flex items-center justify-center relative z-10 shadow-inner">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#17382a]" />
                      </div>
                    </div>

                    {/* Miniature Tonearm Pin */}
                    <div
                      aria-hidden="true"
                      className="absolute -top-0.5 -right-1 w-6 h-8 pointer-events-none origin-[78%_16%] transition-transform duration-500 ease-out"
                      style={{
                        transform: isPlaying ? 'rotate(16deg)' : 'rotate(-14deg)',
                      }}
                    >
                      <svg viewBox="0 0 24 32" className="w-full h-full drop-shadow-sm">
                        <circle cx="18" cy="5" r="3.5" fill="#463028" />
                        <circle cx="18" cy="5" r="1.5" fill="#f7f2e4" />
                        <path
                          d="M18 5L14 19L9 24"
                          fill="none"
                          stroke="#463028"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <rect
                          x="6.5"
                          y="22.5"
                          width="4.5"
                          height="3.2"
                          rx="0.8"
                          transform="rotate(42 8.5 24)"
                          fill="#d9728b"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Song Info */}
                  <div className="min-w-0">
                    <p className="m-0 font-bold text-[15px] sm:text-[16px] leading-tight text-[#17382a] truncate">
                      {trackTitle}
                    </p>
                    <p className="m-0 mt-0.5 text-[12px] sm:text-[13px] font-medium leading-tight text-[#3d684f] truncate">
                      {trackSubtitle}
                    </p>
                    {activeAudioSrc && duration > 0 && (
                      <p className="m-0 mt-1 text-[11px] font-semibold text-[#547b63] tabular-nums leading-none">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Play / Pause Button */}
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause song' : 'Play song'}
                  className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-90 shadow-sm ${
                    isPlaying
                      ? 'bg-[#d9728b] text-[#fffaf2] hover:bg-[#c8617a]'
                      : 'bg-[#17382a] text-[#f7f2e4] hover:bg-[#23523e]'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>
              </div>

              {/* Greeting */}
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.55 }}
                className="font-display italic font-bold text-[34px] sm:text-[38px] leading-tight mt-1 mb-4 text-[#17382a]"
              >
                my bab,
              </motion.p>

              {/* Letter Paragraphs */}
              <div className="space-y-4 font-normal">
                {LETTER_PARAGRAPHS.map((paragraph, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.22 + idx * 0.12, duration: 0.55 }}
                    className="m-0"
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>

              {/* Sign-off */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.22 + LETTER_PARAGRAPHS.length * 0.12,
                  duration: 0.55,
                }}
                className="text-right font-display italic font-bold text-[26px] sm:text-[28px] leading-snug mt-6 mb-6 text-[#17382a]"
              >
                <p className="m-0">yours always,</p>
                <p className="m-0">your kaasaran.</p>
                <p className="m-0">—arce</p>
              </motion.div>

              {/* Hold to Hug Interaction */}
              <button
                ref={hugBtnRef}
                type="button"
                onPointerDown={startHold}
                onPointerUp={stopHold}
                onPointerLeave={stopHold}
                onPointerCancel={stopHold}
                onBlur={stopHold}
                onKeyDown={(e) => {
                  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                    startHold();
                  }
                }}
                onKeyUp={stopHold}
                onContextMenu={(e) => e.preventDefault()}
                className="relative block w-full overflow-hidden py-3.5 px-5 rounded-full border-2 border-[#17382a] bg-transparent text-[#17382a] font-bold text-[15.5px] touch-none select-none min-h-[48px] transition-transform active:scale-[0.99]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#f3a9b8] origin-left"
                  style={{
                    transform: holding ? 'scaleX(1)' : 'scaleX(0)',
                    transition: holding ? 'transform 1.5s linear' : 'transform 0.2s ease-out',
                  }}
                />
                <span className="relative z-10">
                  {huggedOnce ? 'hold to hug again' : 'Hold to hug me back'}
                </span>
              </button>

              <p
                ref={noteRef}
                aria-live="polite"
                className="mt-3 mb-0 text-center font-bold min-h-[1.4em] text-[#17382a]"
              >
                {hugNote}
              </p>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
