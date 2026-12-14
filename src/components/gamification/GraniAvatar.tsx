'use client';

import React, { useId } from 'react';
import { AvatarBranch } from '@/lib/gamification';

interface GraniAvatarProps {
  totalReviews: number;
  branch: AvatarBranch;
  isIceGod?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Optional preview override on /perfil (only allowed up to unlocked tier or preview) */
  previewTier?: 0 | 1 | 5 | 10 | 20;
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
  isIceGod = false,
  size = 'md',
  previewTier,
  interactive = false,
  className = '',
}: GraniAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const px = SIZE_MAP[size];

  const naturalTier: 0 | 1 | 5 | 10 | 20 =
    totalReviews >= 20
      ? 20
      : totalReviews >= 10
        ? 10
        : totalReviews >= 5
          ? 5
          : totalReviews >= 1
            ? 1
            : 0;

  const tier = previewTier !== undefined ? previewTier : naturalTier;
  const isDulce = branch === 'DULCE';

  // Flavor color stops evolving by milestone
  let topColor = '#1E2530';
  let midColor = '#151A22';
  let bottomColor = '#0F131A';

  if (tier > 0) {
    if (isDulce) {
      if (tier === 1) {
        topColor = '#FF5D8F';
        midColor = '#FF3E78';
        bottomColor = '#C9184A';
      } else if (tier === 5) {
        topColor = '#FFC300';
        midColor = '#FF5D8F';
        bottomColor = '#D91E5B';
      } else if (tier === 10) {
        topColor = '#FF5CA8';
        midColor = '#8A5CF6';
        bottomColor = '#00D1FF';
      } else {
        // 20+ Cereza Imperial
        topColor = '#FF2E5B';
        midColor = '#C80E3B';
        bottomColor = '#00B4E5';
      }
    } else {
      // MICHELADO
      if (tier === 1) {
        topColor = '#8CE93A';
        midColor = '#38B000';
        bottomColor = '#008B8B';
      } else if (tier === 5) {
        topColor = '#C5F82A';
        midColor = '#70E000';
        bottomColor = '#1E7E34';
      } else if (tier === 10) {
        topColor = '#FFB703';
        midColor = '#FB8500';
        bottomColor = '#70E000';
      } else {
        // 20+ Reserva Michelada
        topColor = '#FFB703';
        midColor = '#D9381E';
        bottomColor = '#6FD62B';
      }
    }
  }

  const gradId = `slush-${uid}`;
  const clipId = `cup-clip-${uid}`;
  const glowId = `god-glow-${uid}`;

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
        aria-label={`Avatar de granizado ${branch.toLowerCase()} nivel ${tier}`}
      >
        <defs>
          <linearGradient id={gradId} x1="60" y1="36" x2="60" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={topColor} />
            <stop offset="52%" stopColor={midColor} />
            <stop offset="100%" stopColor={bottomColor} />
          </linearGradient>

          <clipPath id={clipId}>
            <path d="M34 45 L86 45 L79 101 C78.5 104.5 75.5 107 72 107 L48 107 C44.5 107 41.5 104.5 41 101 Z" />
          </clipPath>

          <radialGradient id={glowId} cx="50%" cy="52%" r="48%">
            <stop
              offset="0%"
              stopColor={
                isIceGod
                  ? 'rgba(255,46,91,0.34)'
                  : tier === 0
                    ? 'rgba(134,134,139,0.12)'
                    : isDulce
                      ? 'rgba(255,46,91,0.22)'
                      : 'rgba(169,240,40,0.2)'
              }
            />
            <stop offset="100%" stopColor="rgba(5,5,7,0)" />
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
          stroke={isIceGod ? '#FF2E5B' : tier > 0 ? '#262630' : '#1C1C22'}
          strokeWidth={isIceGod ? '2.2' : '1.5'}
        />

        {/* ACCESSORY 20+ DULCE: Cocktail Umbrella (behind dome/straw on left) */}
        {isDulce && tier >= 20 && (
          <g>
            {/* Stick */}
            <line
              x1="46"
              y1="44"
              x2="28"
              y2="18"
              stroke="#F5E6D3"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Canopy */}
            <path
              d="M17 26 C21 13, 36 10, 46 20 Z"
              fill="#FF2E5B"
              stroke="#050507"
              strokeWidth="1"
            />
            <path
              d="M25 23.5 C27 14, 33 13, 38 21 Z"
              fill="#00D1FF"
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

        {/* STRAW (evolves by branch & milestone) */}
        {!isDulce && tier >= 20 ? (
          /* 20+ MICHELADO: Tamarind & Chili Thick Straw */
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
          /* 5+ DULCE: Neon Striped Straw */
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
              stroke="#FF2E5B"
              strokeWidth="2.2"
            />
          </g>
        ) : (
          /* Base Graphite Straw */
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
          fill={tier > 0 ? topColor : '#1E2530'}
          opacity={tier > 0 ? 0.95 : 0.55}
        />

        {/* Ice Cubes on Mound */}
        <rect
          x="46"
          y="35"
          width="8"
          height="7"
          rx="2"
          transform="rotate(-12 46 35)"
          fill="rgba(234,251,255,0.75)"
        />
        <rect
          x="58"
          y="33.5"
          width="8.5"
          height="7.5"
          rx="2"
          transform="rotate(9 58 33.5)"
          fill="rgba(234,251,255,0.82)"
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

        {/* Cup Interior Clipped Content */}
        <g clipPath={`url(#${clipId})`}>
          {/* Main Granizado Fill */}
          <rect x="32" y="44" width="56" height="66" fill={`url(#${gradId})`} />

          {/* Chicle / Dual Swirl Wave at tier >= 10 */}
          {tier >= 10 && (
            <path
              d="M30 72 Q46 65, 60 72 T90 72 L90 84 Q74 90, 60 83 T30 84 Z"
              fill={isDulce ? '#00D1FF' : '#D9381E'}
              opacity="0.42"
            />
          )}

          {/* ACCESSORY 10+ MICHELADO: Chamoy Drips down inner wall */}
          {!isDulce && tier >= 10 && (
            <path
              d="M34 45 L86 45 L86 50 C82 50, 81 60, 78 60 C75 60, 75 51, 71 51 C67 51, 67 65, 63 65 C59 65, 59 50, 54 50 C50 50, 49 58, 45 58 C42 58, 41 50, 34 50 Z"
              fill="#9E140C"
              opacity="0.9"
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
            {[35, 41, 47, 53, 59, 65, 71, 77, 83].map((xPos, idx) => (
              <circle
                key={xPos}
                cx={xPos}
                cy={idx % 2 === 0 ? 44.3 : 45.5}
                r="1.5"
                fill={idx % 2 === 0 ? '#FFE3EC' : '#FF709B'}
              />
            ))}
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
