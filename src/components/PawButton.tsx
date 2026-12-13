import { motion } from 'motion/react';

interface PawButtonProps {
  label: string;
  variant?: 'yes' | 'neutral';
  scale?: number;
  onClick: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

const PAW_OUTLINE_PATH =
  'M45.5 32C46 16 52 11 60 11C68 11 74 16 74.5 32C85 24 102 31 101 49C100.5 58 96 63 95 67C97 86 84 106 60 106C36 106 23 86 25 67C24 63 19.5 58 19 49C18 31 35 24 45.5 32Z';

const MAIN_BEAN_PATH =
  'M60 57C75 57 86 69 84.5 83C83.5 92 74 96.5 66 93.5C62 92 58 92 54 93.5C46 96.5 36.5 92 35.5 83C34 69 45 57 60 57Z';

export function PawButton({
  label,
  variant = 'neutral',
  scale = 1,
  onClick,
  buttonRef,
}: PawButtonProps) {
  const isYes = variant === 'yes';

  // Neutral matches the creamy scalloped 3-toe paw with soft peach-pink pads;
  // Yes uses a sister blush-cream palette so choices stay distinct & clear.
  const furFill = isYes ? '#fdf0f3' : '#f7f3e3';
  const furStroke = isYes ? '#d899a8' : '#cbb893';
  const padFill = isYes ? '#f6a8ba' : '#f8bfb0';
  const padStroke = isYes ? '#df7f96' : '#e49b8d';
  const clampedScale = Math.max(0.55, Math.min(1.65, scale));

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      animate={{ width: 96 * clampedScale }}
      whileHover={{ y: -5, scale: 1.05 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      className="group flex flex-col items-center p-0 border-0 bg-transparent rounded-3xl font-bold text-[17px] text-[#f6f0e1] select-none min-w-[54px] min-h-[54px] focus-visible:outline-3 focus-visible:outline-[#f8dc86]"
    >
      <svg
        viewBox="0 0 120 116"
        className="block w-full h-auto mb-1 drop-shadow-[0_10px_18px_rgba(3,12,8,0.48)]"
        aria-hidden="true"
      >
        {/* Subtle plush shadow rim underneath */}
        <path
          d={PAW_OUTLINE_PATH}
          transform="translate(0 3)"
          fill={furStroke}
          opacity="0.45"
        />

        {/* Scalloped 3-lobe paw base */}
        <path
          d={PAW_OUTLINE_PATH}
          fill={furFill}
          stroke={furStroke}
          strokeWidth="3.6"
          strokeLinejoin="round"
        />

        {/* 3 oval toe beans + rounded bottom bean pad */}
        <g fill={padFill} stroke={padStroke} strokeWidth="2.4" strokeLinejoin="round">
          <ellipse cx="34" cy="46" rx="9.2" ry="13" transform="rotate(-22 34 46)" />
          <ellipse cx="60" cy="30" rx="10" ry="14.2" />
          <ellipse cx="86" cy="46" rx="9.2" ry="13" transform="rotate(22 86 46)" />
          <path d={MAIN_BEAN_PATH} />
        </g>

        {/* Soft specular catchlights on pads */}
        <g fill="#ffffff" opacity="0.42">
          <ellipse cx="31.5" cy="40" rx="2.6" ry="3.6" transform="rotate(-22 31.5 40)" />
          <ellipse cx="57" cy="23.5" rx="2.8" ry="3.8" />
          <ellipse cx="83.5" cy="40" rx="2.6" ry="3.6" transform="rotate(22 83.5 40)" />
          <ellipse cx="51" cy="69" rx="5.5" ry="2.5" transform="rotate(-14 51 69)" />
        </g>
      </svg>
      <span className="whitespace-nowrap tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
        {label}
      </span>
    </motion.button>
  );
}
