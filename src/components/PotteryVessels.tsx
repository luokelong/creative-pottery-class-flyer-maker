import React from 'react';

export interface VesselStyleTokens {
  isLineArt: boolean;
  pageBg: string;
  primary: string;
  secondary: string;
  accentOnPrimary: string;
  accentOnSecondary: string;
  outline: string;
  detailLine: string;
}

interface VesselProps {
  tokens: VesselStyleTokens;
  x: number;
  y: number;
  scale?: number;
}

function getFill(tokens: VesselStyleTokens, tone: 'primary' | 'secondary'): string {
  if (tokens.isLineArt) {
    return '#FFFFFF';
  }
  return tone === 'primary' ? tokens.primary : tokens.secondary;
}

function getStroke(tokens: VesselStyleTokens): string {
  return tokens.isLineArt ? tokens.outline : 'none';
}

function getStrokeWidth(tokens: VesselStyleTokens, weight = 1.65): number | undefined {
  return tokens.isLineArt ? weight : undefined;
}

function getDetailColor(tokens: VesselStyleTokens, onTone: 'primary' | 'secondary'): string {
  if (tokens.isLineArt) {
    return tokens.detailLine;
  }
  return onTone === 'primary' ? tokens.accentOnPrimary : tokens.accentOnSecondary;
}

/**
 * Renders a hollow outlined handle in Ink Saver line-art mode or a solid flat ceramic
 * handle in Pro color themes—using 100% pure SVG strokes safe for svg2pdf.js.
 */
function CeramicHandle({
  d,
  tokens,
  tone,
  width = 6.2,
}: {
  d: string;
  tokens: VesselStyleTokens;
  tone: 'primary' | 'secondary';
  width?: number;
}) {
  if (tokens.isLineArt) {
    return (
      <g>
        <path
          d={d}
          fill="none"
          stroke={tokens.outline}
          strokeWidth={width + 1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={d}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={Math.max(1.8, width - 2.1)}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  return (
    <path
      d={d}
      fill="none"
      stroke={tone === 'primary' ? tokens.primary : tokens.secondary}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/**
 * Small 6-petal ceramic rosette blossom used on the lidded ginger jar and floral pitcher.
 */
function CeramicBlossom({
  cx,
  cy,
  r,
  tokens,
  tone,
}: {
  cx: number;
  cy: number;
  r: number;
  tokens: VesselStyleTokens;
  tone: 'primary' | 'secondary';
}) {
  const petalFill = tokens.isLineArt ? '#FFFFFF' : tone === 'primary' ? tokens.primary : tokens.secondary;
  const petalStroke = tokens.isLineArt ? tokens.outline : 'none';
  const centerFill = tokens.isLineArt ? '#FFFFFF' : tokens.secondary;
  const centerStroke = tokens.isLineArt ? tokens.outline : 'none';
  const offsets = [0, 60, 120, 180, 240, 300];

  return (
    <g>
      {offsets.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const px = cx + Math.cos(rad) * (r * 0.62);
        const py = cy + Math.sin(rad) * (r * 0.62);
        return (
          <circle
            key={deg}
            cx={px}
            cy={py}
            r={r * 0.44}
            fill={petalFill}
            stroke={petalStroke}
            strokeWidth={tokens.isLineArt ? 1.1 : undefined}
          />
        );
      })}
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.32}
        fill={centerFill}
        stroke={centerStroke}
        strokeWidth={tokens.isLineArt ? 1.1 : undefined}
      />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/* TOP ROW (5 VESSELS)                                                        */
/* -------------------------------------------------------------------------- */

/** Top-1: Two-handled amphora with dual horizontal chevron zigzag bands */
export function VesselTop1Amphora({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);
  const det = getDetailColor(tokens, 'primary');

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <CeramicHandle d="M 33 31 C 14 30, 14 51, 23 61" tokens={tokens} tone="secondary" width={6} />
      <CeramicHandle d="M 67 31 C 86 30, 86 51, 77 61" tokens={tokens} tone="secondary" width={6} />
      <path
        d="M 35 23 L 65 23 L 65 34 C 65 42, 87 52, 86 74 C 85 93, 72 103, 63 111 L 37 111 C 28 103, 15 93, 14 74 C 13 52, 35 42, 35 34 Z"
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={25}
        y={17}
        width={50}
        height={7}
        rx={3.5}
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
      />
      <rect
        x={34}
        y={109}
        width={32}
        height={6}
        rx={3}
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
      />
      <polyline
        points="16,74 26,67 38,75 50,67 62,75 74,67 84,74"
        fill="none"
        stroke={det}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="19,87 30,80 41,88 50,80 59,88 70,80 81,87"
        fill="none"
        stroke={det}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** Top-2: Lidded bulbous ginger jar with floral swirl motif */
export function VesselTop2FloralJar({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);
  const swirlStroke = tokens.isLineArt ? tokens.outline : tokens.primary;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <circle
        cx={50}
        cy={11}
        r={6.2}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      <path
        d="M 33 32 C 34 20, 42 16, 50 16 C 58 16, 66 20, 67 32 Z"
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 33 37 C 16 44, 10 61, 15 79 C 19 92, 27 98, 32 103 L 68 103 C 73 98, 81 92, 85 79 C 90 61, 84 44, 67 37 Z"
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={29}
        y={31}
        width={42}
        height={6}
        rx={3}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      <rect
        x={28}
        y={101}
        width={44}
        height={6.5}
        rx={3.25}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      {/* Ceramic vine scroll & blossom */}
      <path
        d="M 48 67 C 37 64, 24 67, 22 76 C 20 84, 30 92, 41 90 C 50 88, 53 79, 46 75 C 40 72, 34 77, 36 82"
        fill="none"
        stroke={swirlStroke}
        strokeWidth={tokens.isLineArt ? 1.8 : 4.2}
        strokeLinecap="round"
      />
      <CeramicBlossom cx={52} cy={63} r={10.5} tokens={tokens} tone="primary" />
    </g>
  );
}

/** Top-3: Ruffled-rim classical vase with twin handles, collar wave & base arches */
export function VesselTop3RuffledVase({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);
  const det = getDetailColor(tokens, 'primary');

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <CeramicHandle d="M 32 39 C 18 37, 18 55, 29 59" tokens={tokens} tone="secondary" width={5.6} />
      <CeramicHandle d="M 68 39 C 82 37, 82 55, 71 59" tokens={tokens} tone="secondary" width={5.6} />
      <path
        d="M 27 23 Q 34 18, 42 23 Q 50 27, 58 23 Q 66 18, 73 23 L 66 42 C 74 51, 80 65, 77 82 C 74 96, 67 104, 63 111 L 37 111 C 33 104, 26 96, 23 82 C 20 65, 26 51, 34 42 Z"
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={35}
        y={109}
        width={30}
        height={7}
        rx={3.5}
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
      />
      <path
        d="M 34 40 Q 42 50, 50 40 Q 58 50, 66 40"
        fill="none"
        stroke={det}
        strokeWidth={1.65}
        strokeLinecap="round"
      />
      <path
        d="M 27 92 Q 35 81, 42 93 Q 50 80, 58 93 Q 65 81, 73 92"
        fill="none"
        stroke={det}
        strokeWidth={1.65}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Top-4: Lidded honey/storage pot with scroll handles & tall vertical arches */
export function VesselTop4ScrollPot({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);
  const det = getDetailColor(tokens, 'secondary');

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <CeramicHandle
        d="M 26 32 C 15 26, 13 40, 22 48"
        tokens={tokens}
        tone="primary"
        width={4.6}
      />
      <CeramicHandle
        d="M 74 32 C 85 26, 87 40, 78 48"
        tokens={tokens}
        tone="primary"
        width={4.6}
      />
      <rect
        x={44}
        y={16}
        width={12}
        height={5}
        rx={2.5}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      <path
        d="M 29 31 C 33 22, 42 20, 50 20 C 58 20, 67 22, 71 31 Z"
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 24 34 C 20 51, 22 76, 29 101 L 71 101 C 78 76, 80 51, 76 34 Z"
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={23}
        y={29}
        width={54}
        height={5.5}
        rx={2.75}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      <rect
        x={26}
        y={99}
        width={48}
        height={5.5}
        rx={2.75}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      {/* Tall triple incised arches */}
      <path
        d="M 26 84 C 26 56, 40 56, 40 84 M 42 84 C 42 56, 58 56, 58 84 M 60 84 C 60 56, 74 56, 74 84"
        fill="none"
        stroke={det}
        strokeWidth={1.65}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Top-5: Plump amphora with twin top handles & radiating fluted base lines */
export function VesselTop5FlutedAmphora({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);
  const det = getDetailColor(tokens, 'primary');

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <CeramicHandle d="M 35 28 C 20 26, 20 44, 30 47" tokens={tokens} tone="secondary" width={5.8} />
      <CeramicHandle d="M 65 28 C 80 26, 80 44, 70 47" tokens={tokens} tone="secondary" width={5.8} />
      <path
        d="M 35 24 L 65 24 L 65 37 C 81 44, 89 60, 86 78 C 83 94, 71 106, 60 115 L 40 115 C 29 106, 17 94, 14 78 C 11 60, 19 44, 35 37 Z"
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={30}
        y={18}
        width={40}
        height={6.5}
        rx={3.25}
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
      />
      <line x1={16} y1={85} x2={84} y2={85} stroke={det} strokeWidth={1.7} />
      <line x1={23} y1={85} x2={42} y2={114} stroke={det} strokeWidth={1.55} />
      <line x1={41} y1={85} x2={47} y2={114} stroke={det} strokeWidth={1.55} />
      <line x1={59} y1={85} x2={53} y2={114} stroke={det} strokeWidth={1.55} />
      <line x1={77} y1={85} x2={58} y2={114} stroke={det} strokeWidth={1.55} />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/* LEFT COLUMN (2 VESSELS)                                                    */
/* -------------------------------------------------------------------------- */

/** Left-Upper: Tall slender footed ewer with S-scroll spout handle & slip bands */
export function VesselLeft1FootedEwer({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);
  const bandStroke = tokens.isLineArt ? tokens.outline : tokens.primary;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <CeramicHandle
        d="M 48 18 C 51 8, 66 9, 64 21 C 62 31, 56 38, 66 43 C 73 46, 77 39, 73 34"
        tokens={tokens}
        tone="primary"
        width={5.4}
      />
      <path
        d="M 30 22 L 58 22 L 54 34 C 66 42, 73 56, 70 72 C 67 87, 59 96, 55 103 L 41 103 C 37 96, 29 87, 26 72 C 23 56, 30 42, 42 34 Z"
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Pedestal foot */}
      <path
        d="M 40 103 L 56 103 L 66 115 L 30 115 Z"
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <line x1={38} y1={34} x2={58} y2={34} stroke={bandStroke} strokeWidth={2.4} strokeLinecap="round" />
      <line x1={27} y1={52} x2={69} y2={52} stroke={bandStroke} strokeWidth={1.8} />
      <line x1={26} y1={57} x2={70} y2={57} stroke={bandStroke} strokeWidth={1.4} />
      <line x1={26} y1={62} x2={70} y2={62} stroke={bandStroke} strokeWidth={2.2} />
      <line x1={34} y1={91} x2={62} y2={91} stroke={bandStroke} strokeWidth={1.6} />
      <line x1={37} y1={96} x2={59} y2={96} stroke={bandStroke} strokeWidth={1.6} />
    </g>
  );
}

/** Left-Lower: Broad tear-drop amphora with wide arched loop handles */
export function VesselLeft2LoopAmphora({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <CeramicHandle
        d="M 42 31 C 18 28, 15 48, 22 68"
        tokens={tokens}
        tone="primary"
        width={5.6}
      />
      <CeramicHandle
        d="M 58 31 C 82 28, 85 48, 78 68"
        tokens={tokens}
        tone="primary"
        width={5.6}
      />
      <path
        d="M 42 20 L 58 20 L 57 34 C 66 44, 83 62, 83 82 C 83 96, 75 104, 67 110 L 33 110 C 25 104, 17 96, 17 82 C 17 62, 34 44, 43 34 Z"
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={41}
        y={16}
        width={18}
        height={5}
        rx={2.5}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      <rect
        x={30}
        y={108}
        width={40}
        height={5.5}
        rx={2.75}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/* RIGHT COLUMN (2 VESSELS)                                                   */
/* -------------------------------------------------------------------------- */

/** Right-Upper: Tall waisted cylindrical vase with lug handles & triple wave bands */
export function VesselRight1TallWaveVase({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);
  const det = getDetailColor(tokens, 'secondary');

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect
        x={23}
        y={34}
        width={8}
        height={24}
        rx={3}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      <rect
        x={69}
        y={34}
        width={8}
        height={24}
        rx={3}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      <path
        d="M 27 21 L 73 21 L 67 35 C 67 45, 76 56, 76 68 C 76 84, 71 98, 67 111 L 33 111 C 29 98, 24 84, 24 68 C 24 56, 33 45, 33 35 Z"
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={22}
        y={16}
        width={56}
        height={6.5}
        rx={3.25}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      <rect
        x={30}
        y={109}
        width={40}
        height={6}
        rx={3}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      {/* Triple scalloped U-wave rows */}
      <path
        d="M 26 67 Q 32 74, 38 67 Q 44 74, 50 67 Q 56 74, 62 67 Q 68 74, 74 67"
        fill="none"
        stroke={det}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <path
        d="M 26 79 Q 32 86, 38 79 Q 44 86, 50 79 Q 56 86, 62 79 Q 68 86, 74 79"
        fill="none"
        stroke={det}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <path
        d="M 28 91 Q 33.5 97, 39 91 Q 44.5 97, 50 91 Q 55.5 97, 61 91 Q 66.5 97, 72 91"
        fill="none"
        stroke={det}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Right-Lower: Tapered stoneware jar with triple horizontal shoulder bands */
export function VesselRight2StripedJar({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);
  const bandStroke = tokens.isLineArt ? tokens.outline : tokens.primary;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path
        d="M 31 24 C 31 32, 19 41, 19 56 C 19 77, 29 98, 37 112 L 63 112 C 71 98, 81 77, 81 56 C 81 41, 69 32, 69 24 Z"
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={26}
        y={17}
        width={48}
        height={6.5}
        rx={3.25}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
      <line x1={23} y1={42} x2={77} y2={42} stroke={bandStroke} strokeWidth={1.7} />
      <line x1={20} y1={47} x2={80} y2={47} stroke={bandStroke} strokeWidth={2.5} />
      <line x1={20} y1={52} x2={80} y2={52} stroke={bandStroke} strokeWidth={1.5} />
      <line x1={32} y1={99} x2={68} y2={99} stroke={bandStroke} strokeWidth={1.6} />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/* BOTTOM ROW (5 VESSELS)                                                     */
/* -------------------------------------------------------------------------- */

/** Bottom-1: Wide rounded belly jar with alternating scalloped wave bands */
export function VesselBottom1WavyJar({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);
  const det = getDetailColor(tokens, 'primary');

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path
        d="M 27 30 C 17 40, 12 56, 15 74 C 18 92, 28 104, 35 112 L 65 112 C 72 104, 82 92, 85 74 C 88 56, 83 40, 73 30 Z"
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={23}
        y={24}
        width={54}
        height={6.5}
        rx={3.25}
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
      />
      {/* Three decorative scalloped bands */}
      {tokens.isLineArt ? (
        <g fill="none" stroke={det} strokeWidth={1.5} strokeLinecap="round">
          <path d="M 16 54 Q 25 46, 33 54 Q 41 46, 50 54 Q 59 46, 67 54 Q 75 46, 84 54" />
          <line x1={15} y1={58} x2={85} y2={58} />
          <path d="M 15 75 Q 24 67, 33 75 Q 41 67, 50 75 Q 59 67, 67 75 Q 76 67, 85 75" />
          <line x1={17} y1={79} x2={83} y2={79} />
          <path d="M 22 95 Q 30 88, 38 95 Q 44 88, 50 95 Q 56 88, 62 95 Q 70 88, 78 95" />
          <line x1={25} y1={99} x2={75} y2={99} />
        </g>
      ) : (
        <g fill={tokens.secondary}>
          <path d="M 16 55 Q 24 46, 33 55 Q 41 46, 50 55 Q 59 46, 67 55 Q 76 46, 84 55 L 85 59 L 15 59 Z" />
          <path d="M 15 75 Q 24 66, 33 75 Q 41 66, 50 75 Q 59 66, 67 75 Q 76 66, 85 75 L 83 79 L 17 79 Z" />
          <path d="M 22 95 Q 30 87, 38 95 Q 44 87, 50 95 Q 56 87, 62 95 Q 70 87, 78 95 L 75 99 L 25 99 Z" />
        </g>
      )}
    </g>
  );
}

/** Bottom-2: Low squat cauldron pot with tiny ears & dipped wavy glaze base */
export function VesselBottom2SquatCauldron({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <CeramicHandle d="M 24 59 C 14 57, 14 68, 21 71" tokens={tokens} tone="primary" width={4.4} />
      <CeramicHandle d="M 76 59 C 86 57, 86 68, 79 71" tokens={tokens} tone="primary" width={4.4} />
      <path
        d="M 25 58 C 16 66, 14 83, 18 96 C 22 108, 30 113, 40 114 L 60 114 C 70 113, 78 108, 82 96 C 86 83, 84 66, 75 58 Z"
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Organic dipped-glaze wave along the lower third */}
      {tokens.isLineArt ? (
        <path
          d="M 18 95 C 28 84, 38 102, 50 98 C 62 94, 72 86, 82 95"
          fill="none"
          stroke={tokens.detailLine}
          strokeWidth={1.7}
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M 18 95 C 28 84, 38 102, 50 98 C 62 94, 72 86, 82 95 C 79 107, 71 113, 60 114 L 40 114 C 29 113, 21 107, 18 95 Z"
          fill={tokens.primary}
        />
      )}
      <rect
        x={22}
        y={54}
        width={56}
        height={5}
        rx={2.5}
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
      />
    </g>
  );
}

/** Bottom-3: Tall slender pear-shaped jug with double-loop stacked handle */
export function VesselBottom3DoubleLoopJug({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <CeramicHandle
        d="M 58 24 C 74 23, 74 41, 61 42"
        tokens={tokens}
        tone="secondary"
        width={5.6}
      />
      <CeramicHandle
        d="M 61 42 C 78 44, 78 63, 66 64"
        tokens={tokens}
        tone="secondary"
        width={5.6}
      />
      <path
        d="M 39 20 L 61 20 C 61 36, 75 60, 76 80 C 77 96, 70 105, 64 111 L 36 111 C 30 105, 23 96, 24 80 C 25 60, 39 36, 39 20 Z"
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={35}
        y={13}
        width={30}
        height={7}
        rx={3.5}
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
      />
      <rect
        x={34}
        y={109}
        width={32}
        height={7}
        rx={3.5}
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
      />
    </g>
  );
}

/** Bottom-4: Rounded pouring pitcher with arched left handle & 4-flower waist band */
export function VesselBottom4FloralPitcher({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <CeramicHandle
        d="M 36 47 C 13 44, 12 72, 26 78"
        tokens={tokens}
        tone="primary"
        width={5.8}
      />
      <path
        d="M 34 40 C 44 43, 56 32, 67 36 C 69 38, 65 44, 62 48 C 72 56, 86 70, 85 88 C 84 103, 71 114, 52 114 C 33 114, 18 103, 18 87 C 18 72, 29 58, 36 49 Z"
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <CeramicBlossom cx={27} cy={87} r={7.2} tokens={tokens} tone="primary" />
      <CeramicBlossom cx={43.5} cy={87} r={7.2} tokens={tokens} tone="primary" />
      <CeramicBlossom cx={60} cy={87} r={7.2} tokens={tokens} tone="primary" />
      <CeramicBlossom cx={76} cy={87} r={7.2} tokens={tokens} tone="primary" />
    </g>
  );
}

/** Bottom-5: Lidded bulbous urn with draped festoon arches & scalloped base fringe */
export function VesselBottom5FestoonUrn({ tokens, x, y, scale = 1 }: VesselProps) {
  const sw = getStrokeWidth(tokens);
  const st = getStroke(tokens);
  const det = getDetailColor(tokens, 'primary');

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect
        x={44}
        y={23}
        width={12}
        height={4.5}
        rx={2.25}
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
      />
      <path
        d="M 32 38 C 38 30, 44 27, 50 27 C 56 27, 62 30, 68 38 Z"
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 28 38 C 14 45, 11 62, 17 78 C 22 92, 30 102, 35 109 L 65 109 C 70 102, 78 92, 83 78 C 89 62, 86 45, 72 38 Z"
        fill={getFill(tokens, 'primary')}
        stroke={st}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={33}
        y={107}
        width={34}
        height={6}
        rx={3}
        fill={getFill(tokens, 'secondary')}
        stroke={st}
        strokeWidth={sw}
      />
      {/* Draped triple-festoon hanging curves */}
      <path
        d="M 16 66 Q 27 77, 36 52 Q 50 79, 64 52 Q 73 77, 84 66"
        fill="none"
        stroke={det}
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower scalloped fringe band */}
      {tokens.isLineArt ? (
        <g fill="none" stroke={det} strokeWidth={1.5} strokeLinecap="round">
          <line x1={22} y1={87} x2={78} y2={87} />
          <path d="M 24 87 Q 30 95, 36 87 Q 43 95, 50 87 Q 57 95, 64 87 Q 70 95, 76 87" />
        </g>
      ) : (
        <path
          d="M 21 86 L 79 86 L 76 89 Q 70 96, 64 89 Q 57 96, 50 89 Q 43 96, 36 89 Q 30 96, 24 89 Z"
          fill={tokens.secondary}
        />
      )}
    </g>
  );
}
