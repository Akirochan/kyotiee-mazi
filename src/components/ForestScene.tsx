import { useMemo } from 'react';

interface Star {
  cx: number;
  cy: number;
  r: number;
  opacity: number;
  delay: number;
  duration: number;
}

interface TreeData {
  x: number;
  y: number;
  base: number;
  h: number;
  w: number;
}

interface AmbientLight {
  cx: number;
  cy: number;
  r: number;
  delay: number;
  duration: number;
}

function createRng(initialSeed: number) {
  let seed = initialSeed;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function ForestScene() {
  const { stars, layers, ambientLights } = useMemo(() => {
    const r = createRng(19);
    const starList: Star[] = [];
    for (let i = 0; i < 120; i++) {
      starList.push({
        cx: r() * 1440,
        cy: r() * 440,
        r: r() * 1.6 + 0.45,
        opacity: r() * 0.55 + 0.2,
        delay: r() * 5,
        duration: 3 + r() * 3.5,
      });
    }

    const layerConfigs = [
      { base: 635, h: 210, fill: '#123624', step: 54 },
      { base: 705, h: 225, fill: '#0d2b1c', step: 52 },
      { base: 785, h: 205, fill: '#092014', step: 58 },
      { base: 865, h: 195, fill: '#06160e', step: 72 },
    ];

    const builtLayers = layerConfigs.map((cfg) => {
      const trees: TreeData[] = [];
      for (let x = -40; x < 1490; x += cfg.step + r() * 28) {
        const t = cfg.h * (0.68 + r() * 0.68);
        const w = t * 0.25;
        trees.push({
          x,
          y: cfg.base - t,
          base: cfg.base,
          h: t,
          w,
        });
      }
      return { fill: cfg.fill, trees };
    });

    const lights: AmbientLight[] = [];
    for (let i = 0; i < 24; i++) {
      lights.push({
        cx: 40 + r() * 1360,
        cy: 340 + r() * 480,
        r: 1.8 + r() * 2.4,
        delay: r() * 6,
        duration: 4.5 + r() * 4,
      });
    }

    return { stars: starList, layers: builtLayers, ambientLights: lights };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <svg
        className="w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="forestSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#04120c" />
            <stop offset="45%" stopColor="#0a2418" />
            <stop offset="82%" stopColor="#15402b" />
            <stop offset="100%" stopColor="#1b4d34" />
          </linearGradient>

          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f8dc86" stopOpacity="0.28" />
            <stop offset="40%" stopColor="#f8dc86" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#f8dc86" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="clearingGlow" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stopColor="#2d6346" stopOpacity="0.34" />
            <stop offset="60%" stopColor="#163c28" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#071a11" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="lightBokeh" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f8dc86" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#f8dc86" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#f8dc86" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="mistGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#84b898" stopOpacity="0" />
            <stop offset="50%" stopColor="#84b898" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#0a2418" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Deep Forest Sky */}
        <rect width="1440" height="900" fill="url(#forestSky)" />
        <rect width="1440" height="900" fill="url(#clearingGlow)" />

        {/* Twinkling Stars */}
        <g>
          {stars.map((s, idx) => (
            <circle
              key={idx}
              cx={s.cx}
              cy={s.cy}
              r={s.r}
              fill="#f6f0e1"
              opacity={s.opacity}
              className="anim-twinkle"
              style={{
                animationDelay: `${s.delay}s`,
                animationDuration: `${s.duration}s`,
              }}
            />
          ))}
        </g>

        {/* Crescent Moon & Halo */}
        <g transform="translate(1060, 118)">
          <circle cx="0" cy="0" r="118" fill="url(#moonGlow)" />
          <circle cx="0" cy="0" r="44" fill="#f8dc86" opacity="0.12" />
          <path
            d="M-6 -26a26 26 0 1 0 24 37a21 21 0 0 1-24-37z"
            fill="#f8dc86"
          />
        </g>

        {/* Far Pine Layer */}
        <g opacity="0.92">
          {layers[0].trees.map((t, i) => (
            <path
              key={`l0-${i}`}
              fill={layers[0].fill}
              d={`M${t.x} ${t.y}l${t.w * 0.6} ${t.h * 0.34}h${-t.w * 0.25}l${t.w * 0.85} ${t.h * 0.33}h${-t.w * 0.3}l${t.w} ${t.h * 0.33}V900H${t.x - t.w * 1.9}V${t.base}l${t.w} ${-t.h * 0.33}h${-t.w * 0.3}l${t.w * 0.85} ${-t.h * 0.33}h${-t.w * 0.25}z`}
            />
          ))}
        </g>

        {/* Mid Pine Layer with subtle sway */}
        <g className="anim-tree-sway">
          {layers[1].trees.map((t, i) => (
            <path
              key={`l1-${i}`}
              fill={layers[1].fill}
              d={`M${t.x} ${t.y}l${t.w * 0.62} ${t.h * 0.34}h${-t.w * 0.26}l${t.w * 0.86} ${t.h * 0.33}h${-t.w * 0.31}l${t.w} ${t.h * 0.33}V900H${t.x - t.w * 1.92}V${t.base}l${t.w} ${-t.h * 0.33}h${-t.w * 0.31}l${t.w * 0.86} ${-t.h * 0.33}h${-t.w * 0.26}z`}
            />
          ))}
        </g>

        {/* Soft Drifting Forest Mist */}
        <ellipse
          cx="720"
          cy="685"
          rx="820"
          ry="95"
          fill="url(#mistGrad)"
          className="anim-mist"
        />

        {/* Ambient Little Forest Lights */}
        <g>
          {ambientLights.map((l, idx) => (
            <g
              key={`al-${idx}`}
              className="anim-ambient-light"
              style={{
                animationDelay: `${l.delay}s`,
                animationDuration: `${l.duration}s`,
              }}
            >
              <circle cx={l.cx} cy={l.cy} r={l.r * 5} fill="url(#lightBokeh)" />
              <circle cx={l.cx} cy={l.cy} r={l.r * 0.75} fill="#fff7d6" opacity="0.9" />
            </g>
          ))}
        </g>

        {/* Near Pine Layer */}
        <g>
          {layers[2].trees.map((t, i) => (
            <path
              key={`l2-${i}`}
              fill={layers[2].fill}
              d={`M${t.x} ${t.y}l${t.w * 0.6} ${t.h * 0.34}h${-t.w * 0.25}l${t.w * 0.85} ${t.h * 0.33}h${-t.w * 0.3}l${t.w} ${t.h * 0.33}V900H${t.x - t.w * 1.9}V${t.base}l${t.w} ${-t.h * 0.33}h${-t.w * 0.3}l${t.w * 0.85} ${-t.h * 0.33}h${-t.w * 0.25}z`}
            />
          ))}
        </g>

        {/* Foreground Deep Forest Silhouette */}
        <g>
          {layers[3].trees.map((t, i) => (
            <path
              key={`l3-${i}`}
              fill={layers[3].fill}
              d={`M${t.x} ${t.y}l${t.w * 0.6} ${t.h * 0.35}h${-t.w * 0.25}l${t.w * 0.85} ${t.h * 0.33}h${-t.w * 0.3}l${t.w} ${t.h * 0.32}V900H${t.x - t.w * 1.9}V${t.base}l${t.w} ${-t.h * 0.32}h${-t.w * 0.3}l${t.w * 0.85} ${-t.h * 0.33}h${-t.w * 0.25}z`}
            />
          ))}
        </g>

        {/* Distant Forest Floor */}
        <ellipse cx="720" cy="892" rx="900" ry="70" fill="#081d13" />
      </svg>
    </div>
  );
}
