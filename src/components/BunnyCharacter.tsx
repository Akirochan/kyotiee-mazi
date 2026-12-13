import { useEffect, useRef, useState } from 'react';

export type BunnyMood = 'neutral' | 'happy' | 'sad' | 'munch';

interface BunnyCharacterProps {
  mood: BunnyMood;
  isHopping: boolean;
  speech: string;
  speechKey: number;
  mode: 'ask' | 'home';
  onTapBunny: () => void;
  onTapEnvelope: () => void;
  onPetProgress: (clientX: number, clientY: number) => void;
  onPetEnd: () => void;
  bunnyRef: React.RefObject<HTMLButtonElement | null>;
}

const OUTLINE = '#463028';
const FUR = '#fffaf2';
const FUR_SHADE = '#efe3d3';
const EAR_PINK = '#f9c2cf';
const BLUSH = '#f6a8ba';
const PAD_PINK = '#f8bfb0';
const PAD_STROKE = '#e49b8d';

export function BunnyCharacter({
  mood,
  isHopping,
  speech,
  speechKey,
  mode,
  onTapBunny,
  onTapEnvelope,
  onPetProgress,
  onPetEnd,
  bunnyRef,
}: BunnyCharacterProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const dragState = useRef({
    down: false,
    petted: false,
    onMail: false,
    lastX: 0,
    lastY: 0,
    dist: 0,
    lastHeartDist: 0,
  });

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const cx = rect.left + (rect.width * 150) / 300;
      const cy = rect.top + (rect.height * 170) / 360;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const d = Math.hypot(dx, dy) || 1;
      const mag = Math.min(4.8, d / 30);
      setEyeOffset({
        x: (dx / d) * mag,
        y: (dy / d) * mag,
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const target = e.target as HTMLElement | null;
    dragState.current = {
      down: true,
      petted: false,
      onMail: Boolean(target?.closest('#bunny-held-envelope')),
      lastX: e.clientX,
      lastY: e.clientY,
      dist: 0,
      lastHeartDist: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = dragState.current;
    if (!s.down) return;
    s.dist += Math.hypot(e.clientX - s.lastX, e.clientY - s.lastY);
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    if (s.dist < 36) return;
    s.petted = true;
    if (s.dist - s.lastHeartDist > 52) {
      s.lastHeartDist = s.dist;
      onPetProgress(e.clientX, e.clientY - 18);
    }
  };

  const handleRelease = () => {
    if (!dragState.current.down) return;
    dragState.current.down = false;
    if (dragState.current.petted) {
      onPetEnd();
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (e.detail && dragState.current.petted) return;
    if (mode === 'home' && e.detail && dragState.current.onMail) {
      onTapEnvelope();
      return;
    }
    onTapBunny();
  };

  const isHappy = mood === 'happy' || mood === 'munch';
  const isSad = mood === 'sad';
  const isMunch = mood === 'munch';

  const moodClasses = [
    isHopping ? 'bunny-hop' : '',
    isHappy ? 'bunny-happy' : '',
    isSad ? 'bunny-sad' : '',
    isMunch ? 'bunny-munch' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      {/* Speech Bubble */}
      <div className="min-h-[80px] flex items-end justify-center mb-2 w-full px-4">
        <p
          key={speechKey}
          aria-live="polite"
          className="anim-bubble-pop relative max-w-[300px] m-0 px-5 py-2.5 bg-[#fffaf2] text-[#17382a] rounded-[22px] font-hand font-semibold text-[18px] sm:text-[19px] leading-[1.28] text-center shadow-[0_8px_24px_rgba(3,12,8,0.45)]"
        >
          {speech}
          <span
            aria-hidden="true"
            className="absolute left-1/2 -bottom-2 -ml-2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-[#fffaf2]"
          />
        </p>
      </div>

      {/* Interactive Kawaii Bunny */}
      <button
        ref={bunnyRef}
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handleRelease}
        onPointerCancel={handleRelease}
        onClick={handleClick}
        aria-label="Bunny holding your letter. Tap to say hi, stroke to pet, or tap the pink envelope to open."
        className={`group relative w-[min(292px,68vw,38vh)] min-w-[204px] p-0 border-0 bg-transparent touch-none select-none rounded-[44px] focus-visible:outline-3 focus-visible:outline-[#f8dc86] ${moodClasses}`}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 300 360"
          className="block w-full h-auto overflow-visible drop-shadow-[0_18px_28px_rgba(3,12,8,0.5)]"
          aria-hidden="true"
        >
          {/* Mossy Clearing Base & Tiny Forest Mushrooms */}
          <ellipse cx="150" cy="336" rx="146" ry="23" fill="#234d35" />
          <ellipse cx="150" cy="332" rx="112" ry="13" fill="#346847" />
          <ellipse cx="150" cy="330" rx="72" ry="8.5" fill="#173825" opacity="0.58" />

          {/* Tiny forest mushrooms */}
          <g fill="#f6f0e1">
            <path d="M25 314h8v20h-8zM267 319h7v16h-7z" />
          </g>
          <path d="M11 317q18-27 36 0zM256 322q15-22 30 0z" fill="#d9728b" />
          <g fill="#fffaf2">
            <circle cx="24" cy="310" r="2.6" />
            <circle cx="37" cy="312" r="2.2" />
            <circle cx="270" cy="315" r="2.2" />
          </g>
          {/* Tiny glowing fern sprouts */}
          <path
            d="M52 333q-8-14-15-10M54 333q3-16 11-14M246 334q6-12 13-9"
            fill="none"
            stroke="#59916d"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Bunny Whole Body Group */}
          <g className="bunny-all">
            {/* Fluffy Pom-Pom Tail */}
            <g className="bunny-tail">
              <circle
                cx="218"
                cy="296"
                r="20"
                fill={FUR}
                stroke={OUTLINE}
                strokeWidth="3.2"
              />
              <path
                d="M210 307a14 14 0 0 0 18-8"
                fill="none"
                stroke={FUR_SHADE}
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>

            {/* Left Plush Ear */}
            <g className="bunny-ear-l">
              <g transform="rotate(-12 114 106)">
                <path
                  d="M114 22c-22 0-29 36-22 86 2 12 42 12 44 0 7-50 0-86-22-86z"
                  fill={FUR}
                  stroke={OUTLINE}
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M114 34c-11 0-15 26-10 62 2 7 18 7 20 0 5-36 1-62-10-62z"
                  fill={EAR_PINK}
                />
              </g>
            </g>

            {/* Right Plush Ear */}
            <g className="bunny-ear-r">
              <g transform="rotate(12 186 106)">
                <path
                  d="M186 22c-22 0-29 36-22 86 2 12 42 12 44 0 7-50 0-86-22-86z"
                  fill={FUR}
                  stroke={OUTLINE}
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M186 34c-11 0-15 26-10 62 2 7 18 7 20 0 5-36 1-62-10-62z"
                  fill={EAR_PINK}
                />
              </g>
            </g>

            {/* Plump Chubby Sitting Torso */}
            <path
              d="M150 220c46 0 72 34 70 76-2 31-30 41-70 41s-68-10-70-41c-2-42 24-76 70-76z"
              fill={FUR}
              stroke={OUTLINE}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Warm subtle belly/bottom shading */}
            <path
              d="M90 302c12 22 36 30 60 30s48-8 60-30c-16 14-38 20-60 20s-44-6-60-20z"
              fill={FUR_SHADE}
            />

            {/* Plump Sitting Feet with 3-Toe Pink Paw Pads */}
            <g transform="translate(94 316) rotate(-18)">
              <ellipse
                cx="0"
                cy="0"
                rx="26"
                ry="19"
                fill={FUR}
                stroke={OUTLINE}
                strokeWidth="3.2"
              />
              <g fill={PAD_PINK} stroke={PAD_STROKE} strokeWidth="1.4">
                <ellipse cx="-9.5" cy="-7" rx="3.4" ry="4.5" transform="rotate(-18 -9.5 -7)" />
                <ellipse cx="0" cy="-10" rx="3.6" ry="4.8" />
                <ellipse cx="9.5" cy="-7" rx="3.4" ry="4.5" transform="rotate(18 9.5 -7)" />
                <ellipse cx="0" cy="4" rx="10" ry="7.2" />
              </g>
            </g>

            <g transform="translate(206 316) rotate(18)">
              <ellipse
                cx="0"
                cy="0"
                rx="26"
                ry="19"
                fill={FUR}
                stroke={OUTLINE}
                strokeWidth="3.2"
              />
              <g fill={PAD_PINK} stroke={PAD_STROKE} strokeWidth="1.4">
                <ellipse cx="-9.5" cy="-7" rx="3.4" ry="4.5" transform="rotate(-18 -9.5 -7)" />
                <ellipse cx="0" cy="-10" rx="3.6" ry="4.8" />
                <ellipse cx="9.5" cy="-7" rx="3.4" ry="4.5" transform="rotate(18 9.5 -7)" />
                <ellipse cx="0" cy="4" rx="10" ry="7.2" />
              </g>
            </g>

            {/* Squishy Wide-Cheeked Kawaii Head */}
            <path
              d="M150 96c45 0 80 26 86 62 6 34-10 71-52 78-16 3-52 3-68 0-42-7-58-44-52-78 6-36 41-62 86-62z"
              fill={FUR}
              stroke={OUTLINE}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />

            {/* Soft cheek-chin shadow arc */}
            <path
              d="M84 206c14 19 39 27 66 27s52-8 66-27c-18 14-42 20-66 20s-48-6-66-20z"
              fill={FUR_SHADE}
              opacity="0.85"
            />

            {/* Delicate head highlight */}
            <path
              d="M108 111a54 34 0 0 1 32-8"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.7"
            />

            {/* Dainty Pink Satin Bow + Blossom Hair Clip */}
            <g transform="translate(194 106) rotate(22)">
              {/* Ribbon tails */}
              <path
                d="M-3 4l-9 14 7-2 5-10zM3 4l9 14-7-2-5-10z"
                fill="#f292a8"
                stroke={OUTLINE}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Left & right satin bow loops */}
              <path
                d="M-2 0c-12-10-24-4-20 6 4 8 15 5 20-2z"
                fill="#f8b7c6"
                stroke={OUTLINE}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M2 0c12-10 24-4 20 6-4 8-15 5-20-2z"
                fill="#f8b7c6"
                stroke={OUTLINE}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Center knot */}
              <ellipse
                cx="0"
                cy="1"
                rx="5"
                ry="4.5"
                fill="#f292a8"
                stroke={OUTLINE}
                strokeWidth="2.2"
              />
            </g>

            {/* Tiny Flower Accent on Left Ear */}
            <g transform="translate(106 108) rotate(-14)">
              <g fill="#f8b7c6" stroke={OUTLINE} strokeWidth="2">
                <circle cy="-7" r="5" />
                <circle cx="6.5" cy="-2" r="5" />
                <circle cx="4" cy="5.5" r="5" />
                <circle cx="-4" cy="5.5" r="5" />
                <circle cx="-6.5" cy="-2" r="5" />
              </g>
              <circle r="3.8" fill="#fff3b8" stroke={OUTLINE} strokeWidth="1.5" />
            </g>

            {/* Shiny Round Button Eyes (tracking pointer + blinking) */}
            {!isHappy && (
              <g
                id="eyes"
                transform={`translate(${eyeOffset.x.toFixed(2)} ${eyeOffset.y.toFixed(2)})`}
              >
                <g className="bunny-blink">
                  <g fill="#2b1914">
                    <circle cx="115" cy="172" r="10.2" />
                    <circle cx="185" cy="172" r="10.2" />
                  </g>
                  <g fill="#ffffff">
                    <circle cx="118.5" cy="168.2" r="3.6" />
                    <circle cx="188.5" cy="168.2" r="3.6" />
                    <circle cx="111.5" cy="175.8" r="1.6" />
                    <circle cx="181.5" cy="175.8" r="1.6" />
                  </g>
                </g>
              </g>
            )}

            {/* Happy Squint Eyes */}
            {isHappy && (
              <path
                d="M103 175q12-14 24 0M173 175q12-14 24 0"
                fill="none"
                stroke={OUTLINE}
                strokeWidth="4.4"
                strokeLinecap="round"
              />
            )}

            {/* Soft Rosy Elliptical Cheeks */}
            <g fill={BLUSH} opacity={isHappy ? 0.95 : 0.72}>
              <ellipse className="bunny-cheek" cx="89" cy="192" rx="16.5" ry="9.8" />
              <ellipse className="bunny-cheek" cx="211" cy="192" rx="16.5" ry="9.8" />
            </g>

            {/* Dainty Whiskers */}
            <path
              d="M72 184l-18-3M72 195l-17 4M228 184l18-3M228 195l17 4"
              stroke="#ccb7a1"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Tiny Kawaii Pink Nose */}
            <path
              d="M150 189c-6.5-4.5-6.5-8.5-2.8-8.5 1.8 0 2.8 1.6 2.8 1.6s1-1.6 2.8-1.6c3.7 0 3.7 4-2.8 8.5z"
              fill="#e47e95"
              stroke={OUTLINE}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Cute :3 Mouth / Sad Frown / Munch */}
            {!isSad && !isMunch && (
              <path
                d="M150 189v4.5q-6.5 8.5-13.5 1M150 193.5q6.5 8.5 13.5 1"
                fill="none"
                stroke={OUTLINE}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {isSad && (
              <>
                <path
                  d="M150 189v5.5M138 202q12-10 24 0"
                  fill="none"
                  stroke={OUTLINE}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                {/* Cute teardrop */}
                <path
                  d="M105 182q-9 14 0 17q9-3 0-17z"
                  fill="#9be0f4"
                  stroke="#5ea6be"
                  strokeWidth="1.4"
                />
              </>
            )}

            {isMunch && (
              <ellipse
                cx="150"
                cy="201"
                rx="7.5"
                ry="6"
                fill="#b84f69"
                stroke={OUTLINE}
                strokeWidth="2"
                className="bunny-chew"
              />
            )}

            {/* Held Blush-Pink Heart Letter */}
            <g
              id="bunny-held-envelope"
              className={mode === 'home' ? 'cursor-pointer' : ''}
            >
              <rect
                x="108"
                y="249"
                width="84"
                height="56"
                rx="10"
                fill="#f8b7c6"
                stroke="#c9657f"
                strokeWidth="2.8"
              />
              <path
                d="M111 253l39 28 39-28"
                fill="none"
                stroke="#c9657f"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path
                d="M150 295c-8.5-6.5-13-10.5-13-16 0-7.5 9.5-8.5 13-2.8 3.5-5.7 13-4.7 13 2.8 0 5.5-4.5 9.5-13 16z"
                fill="#b54964"
              />
            </g>

            {/* Cute Stubby Front Paws Holding the Envelope */}
            <g fill={FUR} stroke={OUTLINE} strokeWidth="3.2" strokeLinejoin="round">
              <path d="M90 264c-9 10-7 28 10 31 11 2 20-5 20-16 0-9-11-22-30-15z" />
              <path d="M210 264c9 10 7 28-10 31-11 2-20-5-20-16 0-9 11-22 30-15z" />
            </g>
            {/* Tiny delicate paw finger lines */}
            <path
              d="M112 276l-5 4M114 283l-5 2M188 276l5 4M186 283l5 2"
              fill="none"
              stroke={OUTLINE}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </button>
    </div>
  );
}
