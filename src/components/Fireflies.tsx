import { motion } from 'motion/react';

const FIREFLY_POSITIONS: Array<[number, number]> = [
  [8, 22],
  [92, 18],
  [6, 47],
  [94, 43],
  [9, 71],
  [91, 67],
  [86, 89],
];

interface FirefliesProps {
  caughtMap: Record<number, number>;
  onCatch: (index: number, x: number, y: number) => void;
}

export function Fireflies({ caughtMap, onCatch }: FirefliesProps) {
  return (
    <>
      {FIREFLY_POSITIONS.map(([x, y], i) => {
        const reasonNumber = caughtMap[i];
        const isCaught = reasonNumber !== undefined;

        return (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onCatch(i, rect.left + rect.width / 2, rect.top + rect.height / 2);
            }}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              animationDelay: `${-i * 1.15}s`,
            }}
            aria-label={isCaught ? `Read reason ${reasonNumber}` : `Catch firefly ${i + 1}`}
            className="anim-firefly absolute z-10 w-12 h-12 p-0 border-0 rounded-full bg-transparent flex items-center justify-center focus-visible:outline-3 focus-visible:outline-[#f8dc86]"
          >
            {isCaught ? (
              <motion.span
                initial={{ scale: 0.4, rotate: -15 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                className="text-[25px] leading-none text-[#f3a9b8] drop-shadow-[0_0_12px_rgba(217,114,139,0.95)] select-none"
                aria-hidden="true"
              >
                ♥
              </motion.span>
            ) : (
              <span
                className="anim-firefly-core relative block w-3.5 h-3.5 rounded-full bg-[#f8dc86] shadow-[0_0_12px_5px_rgba(248,220,134,0.72),0_0_28px_12px_rgba(248,220,134,0.3)]"
                style={{ animationDelay: `${-i * 0.45}s` }}
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </>
  );
}
