'use client';

import React from 'react';
import {
  TasterRankInfo,
  getVisibleRankTitle,
  isRankUnlockedByViewer,
} from '@/lib/gamification';

export function RedCrownIcon({
  className = 'w-4 h-4',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`inline-block shrink-0 ${className}`}
      aria-label="Corona Roja Top 3 Oficial"
    >
      <path
        d="M3 18.5H21V20.5H3V18.5ZM3.8 16.5L2.2 6.8L8.1 11.2L12 4.2L15.9 11.2L21.8 6.8L20.2 16.5H3.8Z"
        fill="#FF2E5B"
        stroke="#FF6B8B"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MeltingIceIcon({
  className = 'w-4 h-4',
  active = false,
}: {
  className?: string;
  active?: boolean;
}) {
  const stroke = active ? '#00D1FF' : 'currentColor';
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect
        x="4.5"
        y="3.5"
        width="13"
        height="12"
        rx="3"
        stroke={stroke}
        strokeWidth="1.7"
        fill={active ? 'rgba(0,209,255,0.18)' : 'none'}
      />
      <path
        d="M8 7.2H11.5"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8.5 15.8V18.5"
        stroke={stroke}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="8.5" cy="20.6" r="1.15" fill={stroke} />
      <path
        d="M14.5 15.8V17.2"
        stroke={stroke}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="14.5" cy="19.6" r="1.25" fill={stroke} />
      <path
        d="M18.2 13.5C19.5 14.8 19.8 16.4 18.5 17.5"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TasterRankPill({
  rank,
  viewerRank = null,
  compact = false,
}: {
  rank: TasterRankInfo;
  viewerRank?: Pick<TasterRankInfo, 'unlockedOrder' | 'isIceGod'> | null;
  compact?: boolean;
}) {
  const revealed = isRankUnlockedByViewer(rank, viewerRank);
  const visibleTitle = getVisibleRankTitle(rank, viewerRank);
  const dotColor = revealed
    ? rank.accentHex
    : rank.isIceGod
      ? '#FF2E5B'
      : '#86868B';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium tracking-tight ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${
        rank.isIceGod
          ? 'bg-[#FF2E5B]/15 border-[#FF2E5B]/50 text-[#FF6B8B]'
          : 'bg-[#15151B] border-[#262630] text-[#C8C8D0]'
      }`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: dotColor }}
      />
      <span>{visibleTitle}</span>
    </span>
  );
}
