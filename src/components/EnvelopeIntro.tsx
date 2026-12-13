import { useState } from 'react';
import { motion } from 'motion/react';

interface EnvelopeIntroProps {
  onComplete: () => void;
  onFirstInteract: () => void;
}

const OUTLINE = '#463028';

export function EnvelopeIntro({ onComplete, onFirstInteract }: EnvelopeIntroProps) {
  const [opening, setOpening] = useState(false);
  const [flapBehind, setFlapBehind] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    onFirstInteract();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setTimeout(() => setFlapBehind(true), 460);
    setTimeout(onComplete, prefersReduced ? 220 : 1650);
  };

  const peekGroup = (
    <g
      style={{
        transform: opening ? 'translateY(-60px)' : 'translateY(0px)',
        transition: 'transform 0.65s 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Cute Peeking Kawaii Bunny Ears & Head */}
      <g fill="#fffaf2" stroke={OUTLINE} strokeWidth="2.8" strokeLinejoin="round">
        <ellipse cx="137" cy="98" rx="14.5" ry="44" transform="rotate(-10 137 98)" />
        <ellipse cx="183" cy="98" rx="14.5" ry="44" transform="rotate(10 183 98)" />
        <path d="M160 120c32 0 54 18 57 42 3 22-8 44-34 49-12 2-34 2-46 0-26-5-37-27-34-49 3-24 25-42 57-42z" />
      </g>
      {/* Inner ears & blush */}
      <g fill="#f9c2cf">
        <ellipse cx="137" cy="97" rx="6.8" ry="30" transform="rotate(-10 137 97)" />
        <ellipse cx="183" cy="97" rx="6.8" ry="30" transform="rotate(10 183 97)" />
      </g>
      <g fill="#f6a8ba" opacity="0.8">
        <ellipse cx="122" cy="179" rx="10.5" ry="6.2" />
        <ellipse cx="198" cy="179" rx="10.5" ry="6.2" />
      </g>
      {/* Tiny Pink Bow Accent */}
      <g transform="translate(187 127) rotate(18)">
        <path
          d="M-1 0c-8-7-16-2-13 5 3 5 10 3 13-2zM1 0c8-7 16-2 13 5-3 5-10 3-13-2z"
          fill="#f8b7c6"
          stroke={OUTLINE}
          strokeWidth="2"
        />
        <circle r="3.2" fill="#f292a8" stroke={OUTLINE} strokeWidth="1.8" />
      </g>
      {/* Shiny button eyes */}
      <g fill="#2b1914">
        <circle cx="140" cy="166" r="6.5" />
        <circle cx="180" cy="166" r="6.5" />
      </g>
      <g fill="#ffffff">
        <circle cx="142.2" cy="163.8" r="2.2" />
        <circle cx="182.2" cy="163.8" r="2.2" />
      </g>
      {/* Nose & :3 smile */}
      <path
        d="M160 179c-5-3.5-5-6.5-2-6.5 1.3 0 2 1.2 2 1.2s.7-1.2 2-1.2c3 0 3 3-2 6.5z"
        fill="#e47e95"
      />
      <path
        d="M160 180q-4.5 7-10 1.5M160 180q4.5 7 10 1.5"
        fill="none"
        stroke={OUTLINE}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </g>
  );

  const flapElement = (
    <path
      d="M30 124q0-14 14-14h232q14 0 14 14L160 210z"
      fill="#f8c0cc"
      stroke="#d9728b"
      strokeWidth="3"
      strokeLinejoin="round"
      style={{
        transformBox: 'view-box',
        transformOrigin: '160px 112px',
        transform: opening ? 'scaleY(-0.78)' : 'scaleY(1)',
        transition: 'transform 0.45s ease-in',
      }}
    />
  );

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.5 }}
      className="flex-1 flex flex-col items-center justify-center gap-8 text-center px-4"
    >
      <h1 className="m-0 font-display italic font-semibold text-[clamp(36px,10vw,56px)] leading-[1.08] text-[#f6f0e1] max-w-lg text-balance drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
        I got something for you, bab
      </h1>

      <button
        type="button"
        onClick={handleOpen}
        aria-label="Open the envelope"
        className={`w-[min(340px,88vw)] p-0 border-0 bg-transparent rounded-[24px] focus-visible:outline-3 focus-visible:outline-[#f8dc86] ${
          opening ? '' : 'anim-env-bob'
        }`}
      >
        <svg
          viewBox="0 0 320 300"
          className="block w-full h-auto overflow-visible drop-shadow-[0_22px_36px_rgba(3,12,8,0.55)]"
          aria-hidden="true"
        >
          {/* Envelope Back */}
          <rect x="30" y="110" width="260" height="170" rx="14" fill="#b95a73" />

          {/* Tuck open flap behind bunny once opened */}
          {flapBehind ? (
            <>
              {flapElement}
              {peekGroup}
            </>
          ) : (
            <>
              {peekGroup}
              {/* Envelope Front Pocket */}
              <path
                d="M30 118l130 82 130-82v148q0 14-14 14H44q-14 0-14-14z"
                fill="#f3a9b8"
              />
              {flapElement}
            </>
          )}

          {flapBehind && (
            <path
              d="M30 118l130 82 130-82v148q0 14-14 14H44q-14 0-14-14z"
              fill="#f3a9b8"
            />
          )}

          {/* Wax Seal with Matching 3-Toe Scalloped Paw */}
          <g
            style={{
              opacity: opening ? 0 : 1,
              transform: opening ? 'scale(0.7)' : 'scale(1)',
              transformOrigin: '160px 205px',
              transition: 'opacity 0.22s ease, transform 0.25s ease',
            }}
          >
            <circle cx="160" cy="205" r="29" fill="#a5475f" />
            <circle
              cx="160"
              cy="205"
              r="24"
              fill="none"
              stroke="#c86b82"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <g fill="#f7f3e3">
              <ellipse cx="147.5" cy="199" rx="4.2" ry="5.8" transform="rotate(-22 147.5 199)" />
              <ellipse cx="160" cy="192.5" rx="4.5" ry="6.2" />
              <ellipse cx="172.5" cy="199" rx="4.2" ry="5.8" transform="rotate(22 172.5 199)" />
              <path d="M160 204c7.2 0 12.2 5.4 11.4 11.4-.6 4-4.8 5.8-8.2 4.4-2-.8-4.4-.8-6.4 0-3.4 1.4-7.6-.4-8.2-4.4-.8-6 4.2-11.4 11.4-11.4z" />
            </g>
          </g>
        </svg>
      </button>

      <p className="m-0 font-hand font-semibold text-[23px] text-[#f8dc86] drop-shadow-[0_2px_10px_rgba(248,220,134,0.28)]">
        Click it please🥹
      </p>
    </motion.section>
  );
}
