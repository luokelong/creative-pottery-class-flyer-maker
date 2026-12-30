import React from 'react';
import type { HostTier, PaperConfig, ThemeId, ThemeOption } from '../types/print';
import {
  VesselBottom1WavyJar,
  VesselBottom2SquatCauldron,
  VesselBottom3DoubleLoopJug,
  VesselBottom4FloralPitcher,
  VesselBottom5FestoonUrn,
  VesselLeft1FootedEwer,
  VesselLeft2LoopAmphora,
  VesselRight1TallWaveVase,
  VesselRight2StripedJar,
  VesselTop1Amphora,
  VesselTop2FloralJar,
  VesselTop3RuffledVase,
  VesselTop4ScrollPot,
  VesselTop5FlutedAmphora,
  type VesselStyleTokens,
} from './PotteryVessels';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp monochrome line-art vessels for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1C1917]', 'bg-[#71717A]'],
  },
  {
    id: 'terracotta-clay',
    name: 'Terracotta Clay',
    description: 'Warm blush-clay ground with burnt sienna & ochre pottery',
    isPro: true,
    swatchClasses: ['bg-[#E7C4B4]', 'bg-[#9F4614]', 'bg-[#D97D42]'],
  },
  {
    id: 'sage-kiln',
    name: 'Sage Kiln',
    description: 'Mineral sage ground with deep forest & eucalyptus ceramics',
    isPro: true,
    swatchClasses: ['bg-[#DCE4D7]', 'bg-[#2C4435]', 'bg-[#6D8E75]'],
  },
  {
    id: 'cobalt-ceramic',
    name: 'Cobalt Ceramic',
    description: 'Porcelain tint ground with Delft cobalt & classic serif type',
    isPro: true,
    swatchClasses: ['bg-[#EAF0F8]', 'bg-[#1C3F7A]', 'bg-[#5B84BF]'],
  },
];

interface FlyerPalette {
  pageFill: string;
  headlineFill: string;
  bodyFill: string;
  accentTextFill: string;
  dividerStroke: string;
  watermarkFill: string;
  displayFont: string;
  bodyFont: string;
  vessels: VesselStyleTokens;
}

const FLYER_PALETTES: Record<ThemeId, FlyerPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    headlineFill: '#18181B',
    bodyFill: '#27272A',
    accentTextFill: '#3F3F46',
    dividerStroke: '#A1A1AA',
    watermarkFill: '#9CA3AF',
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    vessels: {
      isLineArt: true,
      pageBg: '#FFFFFF',
      primary: '#18181B',
      secondary: '#FFFFFF',
      accentOnPrimary: '#52525B',
      accentOnSecondary: '#52525B',
      outline: '#18181B',
      detailLine: '#52525B',
    },
  },
  'terracotta-clay': {
    pageFill: '#E7C4B4',
    headlineFill: '#9F4614',
    bodyFill: '#9F4614',
    accentTextFill: '#7D350D',
    dividerStroke: '#C67B52',
    watermarkFill: '#B37B60',
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    vessels: {
      isLineArt: false,
      pageBg: '#E7C4B4',
      primary: '#9F4614',
      secondary: '#D97D42',
      accentOnPrimary: '#D97D42',
      accentOnSecondary: '#9F4614',
      outline: '#9F4614',
      detailLine: '#9F4614',
    },
  },
  'sage-kiln': {
    pageFill: '#DCE4D7',
    headlineFill: '#2C4435',
    bodyFill: '#2C4435',
    accentTextFill: '#3F5D4A',
    dividerStroke: '#8CA792',
    watermarkFill: '#7A917E',
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    vessels: {
      isLineArt: false,
      pageBg: '#DCE4D7',
      primary: '#2C4435',
      secondary: '#6D8E75',
      accentOnPrimary: '#A9C2AD',
      accentOnSecondary: '#2C4435',
      outline: '#2C4435',
      detailLine: '#2C4435',
    },
  },
  'cobalt-ceramic': {
    pageFill: '#EAF0F8',
    headlineFill: '#1C3F7A',
    bodyFill: '#1F4482',
    accentTextFill: '#345D9D',
    dividerStroke: '#8BAAD6',
    watermarkFill: '#7D97BE',
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    vessels: {
      isLineArt: false,
      pageBg: '#EAF0F8',
      primary: '#1C3F7A',
      secondary: '#5B84BF',
      accentOnPrimary: '#C2D5EE',
      accentOnSecondary: '#1C3F7A',
      outline: '#1C3F7A',
      detailLine: '#1C3F7A',
    },
  },
};

export interface FlyerContentData {
  introLine: string;
  headlineLine1: string;
  headlineLine2: string;
  scheduleDays: string;
  scheduleTime: string;
  addressLine1: string;
  addressLine2: string;
  feeNote: string;
  rsvpContact: string;
  ctaText: string;
}

export interface PotteryFlyerCanvasProps {
  content: FlyerContentData;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

interface TextBlockLine {
  key: string;
  text: string;
  fontSize: number;
  fontWeight: number;
  fontFamily: string;
  fill: string;
  letterSpacing: number;
  gapBefore: number;
}

/**
 * Dynamically scales text size down when user copy is wider than the safe center corridor
 * between the left and right ceramic columns.
 */
function fitFontSize(
  text: string,
  preferredSize: number,
  minSize: number,
  maxWidthPt: number,
  widthFactor: number
): number {
  const len = Math.max(1, text.length);
  const estimatedWidth = len * preferredSize * widthFactor;
  if (estimatedWidth <= maxWidthPt) {
    return preferredSize;
  }
  const scaled = (maxWidthPt / (len * widthFactor));
  return Math.max(minSize, Math.round(scaled * 10) / 10);
}

export function PotteryFlyerCanvas({
  content,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: PotteryFlyerCanvasProps) {
  const palette = FLYER_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const isA4 = paper.id === 'a4';
  const rowScale = isA4 ? 0.91 : 0.95;
  const sideScale = isA4 ? 0.96 : 0.95;
  const vesselDrawW = 100 * rowScale;
  const slotW = innerW / 5;

  const topColX = (colIndex: number) =>
    innerX + slotW * (colIndex + 0.5) - vesselDrawW / 2;

  // Bottom baseline sits cleanly inside the 36pt safe margin, leaving room for the free watermark
  const bottomBaselineY = innerY + innerH - 8;
  const bottomBaseY = bottomBaselineY - 114 * rowScale;

  // Middle left/right column anchor math
  const midTopY = innerY + 150;
  const midBottomY = bottomBaseY - 18;
  const midSpanH = midBottomY - midTopY;
  const sideVesselH = 115 * sideScale;
  const sideUpperY = midTopY + midSpanH * 0.27 - sideVesselH / 2;
  const sideLowerY = midTopY + midSpanH * 0.74 - sideVesselH / 2;
  const leftColX = innerX - 6;
  const rightColX = widthPt - innerX - 100 * sideScale + 6;

  // Safe centered typography arena between the 14 vessels
  const safeCenterWidth = innerW - 184;
  const arenaTopY = innerY + 152;
  const arenaBottomY = bottomBaseY - 14;
  const arenaHeight = arenaBottomY - arenaTopY;

  const intro = content.introLine.trim();
  const h1 = content.headlineLine1.trim();
  const h2 = content.headlineLine2.trim();
  const days = content.scheduleDays.trim();
  const time = content.scheduleTime.trim();
  const addr1 = content.addressLine1.trim();
  const addr2 = content.addressLine2.trim();
  const fee = content.feeNote.trim();
  const rsvp = content.rsvpContact.trim();
  const cta = content.ctaText.trim();

  const hasOptionalBlock = Boolean(fee || rsvp);
  const compactMode = hasOptionalBlock && !isA4;

  // Shared display size across Line 1 & Line 2 so stacked title lines feel optically cohesive
  const longestHeadline = h1.length >= h2.length ? h1 : h2;
  const baseHeadlineMax = compactMode ? 48 : 54;
  const headlineSize = longestHeadline
    ? fitFontSize(
        longestHeadline,
        baseHeadlineMax,
        24,
        safeCenterWidth,
        themeId === 'cobalt-ceramic' ? 0.68 : 0.72
      )
    : baseHeadlineMax;

  const detailsFontSize = compactMode ? 17.5 : 19;
  const introFontSize = intro
    ? fitFontSize(intro, compactMode ? 19 : 21, 13, safeCenterWidth, 0.54)
    : 20;
  const ctaFontSize = cta
    ? fitFontSize(cta, compactMode ? 23 : 25.5, 15, safeCenterWidth, 0.68)
    : 24;

  const lines: TextBlockLine[] = [];

  if (intro) {
    lines.push({
      key: 'intro',
      text: intro,
      fontSize: introFontSize,
      fontWeight: 400,
      fontFamily: palette.bodyFont,
      fill: palette.bodyFill,
      letterSpacing: 0.2,
      gapBefore: 0,
    });
  }

  if (h1) {
    lines.push({
      key: 'h1',
      text: h1,
      fontSize: headlineSize,
      fontWeight: 700,
      fontFamily: palette.displayFont,
      fill: palette.headlineFill,
      letterSpacing: themeId === 'cobalt-ceramic' ? 2.2 : 1.6,
      gapBefore: lines.length > 0 ? (compactMode ? 12 : 14) : 0,
    });
  }

  if (h2) {
    lines.push({
      key: 'h2',
      text: h2,
      fontSize: headlineSize,
      fontWeight: 700,
      fontFamily: palette.displayFont,
      fill: palette.headlineFill,
      letterSpacing: themeId === 'cobalt-ceramic' ? 2.2 : 1.6,
      gapBefore: lines.length > 0 ? 5 : 0,
    });
  }

  const scheduleAndAddress = [
    { key: 'days', value: days },
    { key: 'time', value: time },
    { key: 'addr1', value: addr1 },
    { key: 'addr2', value: addr2 },
  ].filter((item) => Boolean(item.value));

  scheduleAndAddress.forEach((item, idx) => {
    lines.push({
      key: item.key,
      text: item.value,
      fontSize: fitFontSize(item.value, detailsFontSize, 12.5, safeCenterWidth, 0.54),
      fontWeight: 400,
      fontFamily: palette.bodyFont,
      fill: palette.bodyFill,
      letterSpacing: 0.15,
      gapBefore: idx === 0 && lines.length > 0 ? (compactMode ? 16 : 22) : compactMode ? 6 : 8,
    });
  });

  // Track where to draw subtle optional divider above fee/RSVP
  let dividerYOffset: number | null = null;

  if (fee) {
    const gap = lines.length > 0 ? (compactMode ? 18 : 22) : 0;
    if (lines.length > 0) {
      dividerYOffset = gap / 2;
    }
    lines.push({
      key: 'fee',
      text: fee,
      fontSize: fitFontSize(fee, 13.5, 10.5, safeCenterWidth, 0.53),
      fontWeight: 700,
      fontFamily: palette.bodyFont,
      fill: palette.accentTextFill,
      letterSpacing: 0.25,
      gapBefore: gap,
    });
  }

  if (rsvp) {
    const isFirstOptional = !fee;
    const gap = isFirstOptional
      ? lines.length > 0
        ? compactMode
          ? 18
          : 22
        : 0
      : 6;
    if (isFirstOptional && lines.length > 0) {
      dividerYOffset = gap / 2;
    }
    lines.push({
      key: 'rsvp',
      text: rsvp,
      fontSize: fitFontSize(rsvp, 12.5, 10, safeCenterWidth, 0.52),
      fontWeight: 400,
      fontFamily: palette.bodyFont,
      fill: palette.accentTextFill,
      letterSpacing: 0.2,
      gapBefore: gap,
    });
  }

  if (cta) {
    lines.push({
      key: 'cta',
      text: cta,
      fontSize: ctaFontSize,
      fontWeight: 700,
      fontFamily: palette.displayFont,
      fill: palette.headlineFill,
      letterSpacing: 1.1,
      gapBefore: lines.length > 0 ? (compactMode ? 18 : 24) : 0,
    });
  }

  // Compute total height & baselines for balanced vertical centering
  let cursor = 0;
  let dividerYRel: number | null = null;
  const placedLines = lines.map((line) => {
    const prevBottom = cursor;
    cursor += line.gapBefore;
    if (
      dividerYOffset !== null &&
      ((line.key === 'fee') || (line.key === 'rsvp' && !fee))
    ) {
      dividerYRel = prevBottom + dividerYOffset;
    }
    // Cap height is ~0.76 of fontSize for Helvetica/Times
    const capH = line.fontSize * 0.78;
    const baselineY = cursor + capH;
    cursor = baselineY + line.fontSize * 0.16;
    return { ...line, baselineY };
  });

  const totalTextHeight = cursor;
  const stackStartY = arenaTopY + Math.max(8, (arenaHeight - totalTextHeight) / 2);

  const aspectClass = isA4 ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';
  const ariaTitle = [h1, h2].filter(Boolean).join(' ') || 'Creative Pottery Class Flyer';

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${ariaTitle} printable vector flyer`}
      >
        {/* Full-bleed flat poster background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* TOP ROW: 5 Illustrated Ceramic Vessels */}
        <g aria-hidden="true">
          <VesselTop1Amphora
            tokens={palette.vessels}
            x={topColX(0)}
            y={innerY + 20}
            scale={rowScale}
          />
          <VesselTop2FloralJar
            tokens={palette.vessels}
            x={topColX(1)}
            y={innerY + 2}
            scale={rowScale}
          />
          <VesselTop3RuffledVase
            tokens={palette.vessels}
            x={topColX(2)}
            y={innerY + 20}
            scale={rowScale}
          />
          <VesselTop4ScrollPot
            tokens={palette.vessels}
            x={topColX(3)}
            y={innerY + 10}
            scale={rowScale}
          />
          <VesselTop5FlutedAmphora
            tokens={palette.vessels}
            x={topColX(4)}
            y={innerY + 20}
            scale={rowScale}
          />

          {/* LEFT COLUMN: 2 Illustrated Ceramic Vessels */}
          <VesselLeft1FootedEwer
            tokens={palette.vessels}
            x={leftColX}
            y={sideUpperY}
            scale={sideScale}
          />
          <VesselLeft2LoopAmphora
            tokens={palette.vessels}
            x={leftColX}
            y={sideLowerY}
            scale={sideScale}
          />

          {/* RIGHT COLUMN: 2 Illustrated Ceramic Vessels */}
          <VesselRight1TallWaveVase
            tokens={palette.vessels}
            x={rightColX}
            y={sideUpperY}
            scale={sideScale}
          />
          <VesselRight2StripedJar
            tokens={palette.vessels}
            x={rightColX}
            y={sideLowerY}
            scale={sideScale}
          />

          {/* BOTTOM ROW: 5 Illustrated Ceramic Vessels */}
          <VesselBottom1WavyJar
            tokens={palette.vessels}
            x={topColX(0)}
            y={bottomBaseY - 14}
            scale={rowScale}
          />
          <VesselBottom2SquatCauldron
            tokens={palette.vessels}
            x={topColX(1)}
            y={bottomBaseY + 2}
            scale={rowScale}
          />
          <VesselBottom3DoubleLoopJug
            tokens={palette.vessels}
            x={topColX(2)}
            y={bottomBaseY - 26}
            scale={rowScale}
          />
          <VesselBottom4FloralPitcher
            tokens={palette.vessels}
            x={topColX(3)}
            y={bottomBaseY + 2}
            scale={rowScale}
          />
          <VesselBottom5FestoonUrn
            tokens={palette.vessels}
            x={topColX(4)}
            y={bottomBaseY - 14}
            scale={rowScale}
          />
        </g>

        {/* CENTERED FLYER TYPOGRAPHY */}
        <g>
          {dividerYRel !== null ? (
            <line
              x1={centerX - 34}
              y1={stackStartY + dividerYRel}
              x2={centerX + 34}
              y2={stackStartY + dividerYRel}
              stroke={palette.dividerStroke}
              strokeWidth={1}
              strokeLinecap="round"
            />
          ) : null}

          {placedLines.map((line) => (
            <text
              key={line.key}
              x={centerX}
              y={stackStartY + line.baselineY}
              fill={line.fill}
              fontFamily={line.fontFamily}
              fontSize={line.fontSize}
              fontWeight={line.fontWeight}
              letterSpacing={line.letterSpacing}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {line.text}
            </text>
          ))}
        </g>

        {/* CONDITIONAL FREE-TIER WATERMARK (Free Ink Saver theme only; never on Pro themes or Pro tier) */}
        {showFreeWatermark ? (
          <text
            x={centerX}
            y={heightPt - 14}
            fill={palette.watermarkFill}
            fontFamily={palette.bodyFont}
            fontSize={8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
