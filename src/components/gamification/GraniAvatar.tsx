'use client';

import React, { useId } from 'react';
import {
  AvatarBranch,
  GraniColorSwatch,
  MAX_AVATAR_COLORS,
  getFlavorSwatch,
} from '@/lib/gamification';

interface GraniAvatarProps {
  totalReviews: number;
  branch: AvatarBranch;
  /** Up to 4 simultaneous equipped palette color IDs. */
  colorIds?: string[];
  /** Optional single color fallback for legacy callers. */
  colorId?: string | null;
  unlockedColorIds?: string[];
  isIceGod?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<GraniAvatarProps['size']>, number> = {
  xs: 30,
  sm: 40,
  md: 56,
  lg: 112,
  xl: 168,
};

export function GraniAvatar({
  totalReviews,
  branch,
  colorIds,
  colorId,
  unlockedColorIds,
  isIceGod = false,
  size = 'md',
  interactive = false,
  className = '',
}: GraniAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const px = SIZE_MAP[size];

  const tier: 0 | 1 | 5 | 10 | 20 =
    totalReviews >= 20
      ? 20
      : totalReviews >= 10
        ? 10
        : totalReviews >= 5
          ? 5
          : totalReviews >= 1
            ? 1
            : 0;

  const isDulce = branch === 'DULCE';

  const candidateIds: string[] =
    colorIds !== undefined
      ? colorIds
      : colorId
        ? [colorId]
        : unlockedColorIds
          ? unlockedColorIds.slice(0, 1)
          : [];

  const activeSwatches: GraniColorSwatch[] = [];
  for (const id of candidateIds) {
    const swatch = getFlavorSwatch(id);
    if (swatch && !activeSwatches.some((s) => s.id === swatch.id)) {
      activeSwatches.push(swatch);
    }
    if (activeSwatches.length >= MAX_AVATAR_COLORS) break;
  }

  const count = activeSwatches.length;
  const hasUnlockedColor = count > 0;
  const primarySwatch = activeSwatches[0] ?? null;
  const secondarySwatch = activeSwatches[1] ?? primarySwatch;

  const baseGradId = `slush-base-${uid}`;
  const moundGradId = `slush-mound-${uid}`;
  const clipId = `cup-clip-${uid}`;
  const glowId = `god-glow-${uid}`;

  const bandGradId = (idx: number) => `slush-band-${idx}-${uid}`;

  // Layer vertical spans for 1, 2, 3, or 4 colors inside y=[44..108]
  const bandRanges: Array<[number, number]> =
    count === 4
      ? [
          [44, 61],
          [58, 76],
          [74, 92],
          [89, 108],
        ]
      : count === 3
        ? [
            [44, 67],
            [63, 88],
            [85, 108],
          ]
        : count === 2
          ? [
              [44, 77],
              [73, 108],
            ]
          : [[36, 106]];

  return (
    <div
      style={{ width: px, height: px }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        interactive
          ? 'transition-transform duration-300 hover:scale-105 active:scale-95'
          : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        width={px}
        height={px}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={
          hasUnlockedColor
            ? `Avatar de granizado (${count} ${count === 1 ? 'color' : 'colores'})`
            : 'Avatar de granizado cristal'
        }
      >
        <defs>
          {/* Base crystal gradient when 0 colors are equipped */}
          <linearGradient
            id={baseGradId}
            x1="60"
            y1="36"
            x2="60"
            y2="106"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#1E2530" />
            <stop offset="52%" stopColor="#151A22" />
            <stop offset="100%" stopColor="#0F131A" />
          </linearGradient>

          {/* Dome slush mound gradient */}
          <linearGradient
            id={moundGradId}
            x1="37"
            y1="39"
            x2="83"
            y2="39"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0%"
              stopColor={primarySwatch ? primarySwatch.topHex : '#1E2530'}
            />
            <stop
              offset="100%"
              stopColor={
                count >= 2 && secondarySwatch
                  ? secondarySwatch.topHex
                  : primarySwatch
                    ? primarySwatch.midHex
                    : '#151A22'
              }
            />
          </linearGradient>

          {/* Individual gradients for 1..4 equipped color bands */}
          {activeSwatches.map((swatch, idx) => {
            const [y1, y2] = bandRanges[idx] ?? [44, 108];
            const isBottomBand = idx === count - 1;
            return (
              <linearGradient
                key={swatch.id}
                id={bandGradId(idx)}
                x1="60"
                y1={y1}
                x2="60"
                y2={y2}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={swatch.topHex} />
                <stop
                  offset={isBottomBand ? '55%' : '100%'}
                  stopColor={swatch.midHex}
                />
                {isBottomBand && (
                  <stop offset="100%" stopColor={swatch.bottomHex} />
                )}
              </linearGradient>
            );
          })}

          <clipPath id={clipId}>
            <path d="M34 45 L86 45 L79 101 C78.5 104.5 75.5 107 72 107 L48 107 C44.5 107 41.5 104.5 41 101 Z" />
          </clipPath>

          <radialGradient id={glowId} cx="50%" cy="52%" r="48%">
            <stop
              offset="0%"
              stopColor={
                isIceGod
                  ? '#FF2E5B'
                  : primarySwatch
                    ? primarySwatch.topHex
                    : '#86868B'
              }
              stopOpacity={isIceGod ? '0.34' : hasUnlockedColor ? '0.26' : '0.12'}
            />
            <stop offset="100%" stopColor="#050507" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Background subtle aura */}
        <circle cx="60" cy="62" r="54" fill={`url(#${glowId})`} />

        {/* Circular badge plate */}
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="#0B0B0F"
          stroke={
            isIceGod
              ? '#FF2E5B'
              : hasUnlockedColor || tier > 0
                ? '#262630'
                : '#1C1C22'
          }
          strokeWidth={isIceGod ? '2.2' : '1.5'}
        />

        {/* ACCESSORY 20+ DULCE: Cocktail Umbrella */}
        {isDulce && tier >= 20 && (
          <g>
            <line
              x1="46"
              y1="44"
              x2="28"
              y2="18"
              stroke="#F5E6D3"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M17 26 C21 13, 36 10, 46 20 Z"
              fill={primarySwatch?.topHex ?? '#FF2E5B'}
              stroke="#050507"
              strokeWidth="1"
            />
            <path
              d="M25 23.5 C27 14, 33 13, 38 21 Z"
              fill={
                count >= 2 && secondarySwatch
                  ? secondarySwatch.topHex
                  : '#00D1FF'
              }
            />
            <circle cx="27" cy="16.5" r="1.6" fill="#F5F5F7" />
          </g>
        )}

        {/* ACCESSORY 5+ MICHELADO: Fresh Lime Wheel on right rim */}
        {!isDulce && tier >= 5 && (
          <g transform="translate(83, 39)">
            <circle
              cx="0"
              cy="0"
              r="11.5"
              fill="#2E8B3C"
              stroke="#0B0B0F"
              strokeWidth="1.2"
            />
            <circle cx="0" cy="0" r="9.2" fill="#C9FA4B" />
            <line x1="-8" y1="0" x2="8" y2="0" stroke="#E8FFD1" strokeWidth="1.1" />
            <line x1="0" y1="-8" x2="0" y2="8" stroke="#E8FFD1" strokeWidth="1.1" />
            <line x1="-5.6" y1="-5.6" x2="5.6" y2="5.6" stroke="#E8FFD1" strokeWidth="1" />
            <line x1="-5.6" y1="5.6" x2="5.6" y2="-5.6" stroke="#E8FFD1" strokeWidth="1" />
            <circle cx="0" cy="0" r="1.8" fill="#E8FFD1" />
          </g>
        )}

        {/* STRAW */}
        {!isDulce && tier >= 20 ? (
          <g transform="rotate(14 68 38)">
            <rect
              x="66"
              y="12"
              width="7"
              height="46"
              rx="3.5"
              fill="#7A2414"
              stroke="#B83B20"
              strokeWidth="1.2"
            />
            <circle cx="69" cy="19" r="1" fill="#FFB703" />
            <circle cx="71" cy="25" r="0.9" fill="#FF3B1F" />
            <circle cx="68.5" cy="31" r="1.1" fill="#FFB703" />
            <circle cx="70.5" cy="37" r="0.9" fill="#FF3B1F" />
          </g>
        ) : isDulce && tier >= 5 ? (
          <g transform="rotate(14 68 38)">
            <rect
              x="66.5"
              y="12"
              width="5.5"
              height="46"
              rx="2.75"
              fill="#00D1FF"
            />
            <path
              d="M66.5 18 L72 22 M66.5 26 L72 30 M66.5 34 L72 38"
              stroke={primarySwatch?.topHex ?? '#FF2E5B'}
              strokeWidth="2.2"
            />
          </g>
        ) : (
          <g transform="rotate(14 68 38)">
            <rect
              x="67"
              y="15"
              width="4.8"
              height="42"
              rx="2.4"
              fill="#2B2B35"
            />
            <rect x="67" y="18" width="4.8" height="2.4" fill="#00D1FF" />
          </g>
        )}

        {/* Dome Lid */}
        <path
          d="M35 44 C35 28, 85 28, 85 44"
          fill="rgba(245,245,247,0.06)"
          stroke="rgba(245,245,247,0.28)"
          strokeWidth="1.5"
        />

        {/* Slush Mound Peak inside Dome */}
        <path
          d="M37 45 C42 33, 78 33, 83 45 Z"
          fill={`url(#${moundGradId})`}
          opacity={hasUnlockedColor ? 0.95 : 0.55}
        />

        {/* Ice Cubes on Mound */}
        <rect
          x="46"
          y="35"
          width="8"
          height="7"
          rx="2"
          transform="rotate(-12 46 35)"
          fill="rgba(234,251,255,0.78)"
        />
        <rect
          x="58"
          y="33.5"
          width="8.5"
          height="7.5"
          rx="2"
          transform="rotate(9 58 33.5)"
          fill="rgba(234,251,255,0.84)"
        />

        {/* ACCESSORY 10+ DULCE: Gummy Candies on Top */}
        {isDulce && tier >= 10 && (
          <g>
            <circle
              cx="51"
              cy="40"
              r="3.8"
              fill="none"
              stroke="#FFB800"
              strokeWidth="2.4"
            />
            <circle
              cx="69"
              cy="40.5"
              r="3.6"
              fill="none"
              stroke="#00FF9D"
              strokeWidth="2.3"
            />
          </g>
        )}

        {/* Cup Interior Clipped Content (supports 0, 1, 2, 3, or 4 color bands) */}
        <g clipPath={`url(#${clipId})`}>
          {count === 0 && (
            <rect
              x="30"
              y="44"
              width="60"
              height="66"
              fill={`url(#${baseGradId})`}
            />
          )}

          {count >= 1 && (
            <rect
              x="30"
              y="44"
              width="60"
              height="66"
              fill={`url(#${bandGradId(0)})`}
            />
          )}

          {count === 2 && (
            <path
              d="M30 75.5 Q45 72, 60 75.5 T90 75.5 L90 110 L30 110 Z"
              fill={`url(#${bandGradId(1)})`}
            />
          )}

          {count === 3 && (
            <>
              <path
                d="M30 65 Q45 62, 60 65 T90 65 L90 110 L30 110 Z"
                fill={`url(#${bandGradId(1)})`}
              />
              <path
                d="M30 86 Q45 89, 60 86 T90 86 L90 110 L30 110 Z"
                fill={`url(#${bandGradId(2)})`}
              />
            </>
          )}

          {count === 4 && (
            <>
              <path
                d="M30 59.5 Q45 57, 60 59.5 T90 59.5 L90 110 L30 110 Z"
                fill={`url(#${bandGradId(1)})`}
              />
              <path
                d="M30 75 Q45 77.5, 60 75 T90 75 L90 110 L30 110 Z"
                fill={`url(#${bandGradId(2)})`}
              />
              <path
                d="M30 90.5 Q45 88, 60 90.5 T90 90.5 L90 110 L30 110 Z"
                fill={`url(#${bandGradId(3)})`}
              />
            </>
          )}

          {/* Subtle crystalline frost wave */}
          {hasUnlockedColor && (
            <path
              d="M30 72 Q46 65, 60 72 T90 72 L90 84 Q74 90, 60 83 T30 84 Z"
              fill="rgba(255,255,255,0.13)"
            />
          )}

          {/* ACCESSORY 10+ MICHELADO: Chamoy Drips down inner wall */}
          {!isDulce && tier >= 10 && (
            <path
              d="M34 45 L86 45 L86 50 C82 50, 81 60, 78 60 C75 60, 75 51, 71 51 C67 51, 67 65, 63 65 C59 65, 59 50, 54 50 C50 50, 49 58, 45 58 C42 58, 41 50, 34 50 Z"
              fill="#9E140C"
              opacity="0.88"
            />
          )}

          {/* Internal Ice Shards */}
          <rect
            x="45"
            y="60"
            width="7"
            height="6"
            rx="1.8"
            transform="rotate(18 45 60)"
            fill="rgba(255,255,255,0.26)"
          />
          <rect
            x="67"
            y="82"
            width="7"
            height="6"
            rx="1.8"
            transform="rotate(-15 67 82)"
            fill="rgba(255,255,255,0.24)"
          />

          {/* Left Glass Specular Highlight */}
          <path
            d="M38 46 L42 46 L49 105 L45.5 105 Z"
            fill="rgba(255,255,255,0.22)"
          />
        </g>

        {/* Cup Outer Outline */}
        <path
          d="M34 45 L86 45 L79 101 C78.5 104.5 75.5 107 72 107 L48 107 C44.5 107 41.5 104.5 41 101 Z"
          stroke="rgba(245,245,247,0.42)"
          strokeWidth="1.6"
        />

        {/* Cup Rim Bar */}
        <rect
          x="31"
          y="42.5"
          width="58"
          height="4.8"
          rx="2.4"
          fill="#1B1E26"
          stroke="rgba(245,245,247,0.45)"
          strokeWidth="1.2"
        />

        {/* ACCESSORY 1+ DULCE: Sweet Sugar Frost Rim */}
        {isDulce && tier >= 1 && (
          <g>
            {[35, 41, 47, 53, 59, 65, 71, 77, 83].map((xPos, idx) => {
              const rimSwatch =
                count > 0 ? activeSwatches[idx % count] : null;
              return (
                <circle
                  key={xPos}
                  cx={xPos}
                  cy={idx % 2 === 0 ? 44.3 : 45.5}
                  r="1.5"
                  fill={
                    idx % 2 === 0
                      ? '#FFE3EC'
                      : (rimSwatch?.topHex ?? '#FF709B')
                  }
                />
              );
            })}
          </g>
        )}

        {/* ACCESSORY 1+ MICHELADO: Tajín & Sea Salt Crusted Rim */}
        {!isDulce && tier >= 1 && (
          <g>
            {[34, 39, 44, 49, 54, 59, 64, 69, 74, 79, 84].map((xPos, idx) => (
              <circle
                key={xPos}
                cx={xPos}
                cy={idx % 2 === 0 ? 44.2 : 45.6}
                r="1.55"
                fill={idx % 3 === 0 ? '#F5E6D3' : '#D9381E'}
              />
            ))}
          </g>
        )}

        {/* Center `0°` Brand Emblem on Cup */}
        <circle
          cx="60"
          cy="75"
          r="11.5"
          fill="#070C12"
          stroke="#00D1FF"
          strokeWidth="1.6"
        />
        <text
          x="59"
          y="79"
          textAnchor="middle"
          fill="#F5F5F7"
          fontSize="12"
          fontWeight="800"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          0°
        </text>
      </svg>
    </div>
  );
}
