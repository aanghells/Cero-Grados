'use client';

import React from 'react';
import {
  BadgeCheck,
  Camera,
  Cherry,
  Citrus,
  ExternalLink,
  MapPin,
  Star,
} from 'lucide-react';
import { GraniCategory, RankedGraniLocation } from '@/data/locations';

interface SpotCardProps {
  spot: RankedGraniLocation;
  activeCategory: 'all' | GraniCategory;
  onRateSpot: (spotId: string) => void;
}

interface MetricBarProps {
  label: string;
  value: number;
  tone: 'cherry' | 'cyan' | 'light';
  emptyText?: string;
}

function MetricBar({ label, value, tone, emptyText = '0.0' }: MetricBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / 5) * 100));
  const barColor =
    tone === 'cherry'
      ? 'bg-[#FF2E5B]'
      : tone === 'cyan'
        ? 'bg-[#00D1FF]'
        : 'bg-[#F5F5F7]';

  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="w-28 text-[#86868B] shrink-0 truncate">{label}</span>
      <div className="flex-1 h-1 rounded-full bg-[#1B1B20] overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="w-7 text-right font-mono text-[11px] text-[#F5F5F7] tabular-nums shrink-0">
        {value > 0 ? value.toFixed(1) : emptyText}
      </span>
    </div>
  );
}

export function SpotCard({
  spot,
  activeCategory,
  onRateSpot,
}: SpotCardProps) {
  const displayedVotes =
    activeCategory === 'dulce'
      ? spot.categoryStats.dulceVotes
      : activeCategory === 'michelado'
        ? spot.categoryStats.micheladoVotes
        : spot.votes;

  const displayedRating =
    activeCategory === 'dulce'
      ? spot.categoryStats.dulceRating
      : activeCategory === 'michelado'
        ? spot.categoryStats.micheladoRating
        : spot.rating;

  const hasVotes = displayedVotes > 0;
  const isTopThree = hasVotes && spot.rank <= 3;

  return (
    <article className="group rounded-3xl bg-[#111114] border border-[#222227] hover:border-[#32323A] transition-colors overflow-hidden flex flex-col">
      {/* Real Granizado Photo Container (aspect-[4/5] with dual top & bottom legibility gradients) */}
      <div className="relative aspect-[4/5] w-full bg-[#0A0A0D] overflow-hidden border-b border-[#222227]">
        <img
          src={spot.resolvedImage}
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.src.endsWith('/images/grani-default.jpg')) {
              target.src = '/images/grani-default.jpg';
            }
          }}
          alt={`${spot.recommendedFlavor} en ${spot.name}`}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        <div
          className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#111114]/90 via-[#111114]/35 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#111114] via-[#111114]/35 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Top Row: Ranking Badge + Overall Rating & Votes */}
        <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between z-10">
          {hasVotes ? (
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-bold tracking-tight backdrop-blur-md border ${
                isTopThree
                  ? 'bg-[#050507]/90 text-[#FF2E5B] border-[#FF2E5B]/45'
                  : 'bg-[#050507]/85 text-[#F5F5F7] border-[#222227]'
              }`}
            >
              #{spot.rank}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold tracking-tight backdrop-blur-md bg-[#050507]/90 text-[#00D1FF] border border-[#00D1FF]/35">
              <span>0°</span>
              <span className="text-[#86868B] font-sans font-normal">
                Sin votos
              </span>
            </span>
          )}

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#050507]/90 backdrop-blur-md border border-[#222227]">
            <Star
              className={`w-3.5 h-3.5 ${
                hasVotes ? 'text-[#FF2E5B] fill-[#FF2E5B]' : 'text-[#86868B]'
              }`}
              strokeWidth={1.5}
            />
            <span className="text-xs font-mono font-semibold text-[#F5F5F7] tabular-nums">
              {displayedRating.toFixed(1)}
            </span>
            <span className="text-[10px] font-mono text-[#86868B]">
              ({displayedVotes})
            </span>
          </div>
        </div>

        {/* Bottom Overlay: Verified Photo Badge */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#050507]/90 backdrop-blur-md border border-[#00D1FF]/40 text-[#00D1FF]">
            <BadgeCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span className="text-[11px] font-medium tracking-tight">
              Fotos verificadas
            </span>
          </div>

          <span className="text-[11px] font-mono text-[#F5F5F7]/95 bg-[#050507]/85 backdrop-blur-md px-2 py-0.5 rounded-full border border-[#222227]">
            {spot.verifiedPhotosCount}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#86868B] mb-1.5">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin
                className="w-3.5 h-3.5 text-[#86868B] shrink-0"
                strokeWidth={1.5}
              />
              <span className="truncate">
                {spot.municipality} · {spot.zone}
              </span>
            </span>
            <span className="font-mono text-[11px] text-[#F5F5F7]/90 shrink-0">
              {spot.priceRange.replace(' COP', '')}
            </span>
          </div>

          <h3 className="text-lg font-semibold tracking-tight text-[#F5F5F7] leading-snug">
            {spot.name}
          </h3>

          <p className="mt-0.5 text-[11px] text-[#86868B] truncate">
            {spot.address}
          </p>

          {/* Dulce / Michelado Category Tally */}
          <div className="mt-2.5 flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0A0A0D] border border-[#222227] text-[#86868B]">
              <Cherry className="w-3 h-3 text-[#FF2E5B]" strokeWidth={1.6} />
              <span>Dulce</span>
              <span className="font-mono text-[#F5F5F7]">
                {spot.categoryStats.dulceVotes > 0
                  ? spot.categoryStats.dulceRating.toFixed(1)
                  : '0'}
              </span>
            </span>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0A0A0D] border border-[#222227] text-[#86868B]">
              <Citrus className="w-3 h-3 text-[#00D1FF]" strokeWidth={1.6} />
              <span>Michelado</span>
              <span className="font-mono text-[#F5F5F7]">
                {spot.categoryStats.micheladoVotes > 0
                  ? spot.categoryStats.micheladoRating.toFixed(1)
                  : '0'}
              </span>
            </span>
          </div>

          {/* 5 Evaluation Criteria Bars */}
          <div className="mt-4 pt-3.5 border-t border-[#222227] space-y-2">
            <MetricBar
              label="Presentación"
              value={spot.metrics.presentacion}
              tone="cyan"
            />
            <MetricBar
              label="Calidad de Sabor"
              value={spot.metrics.sabor}
              tone="cherry"
            />
            <MetricBar
              label="Licor"
              value={spot.metrics.licor}
              tone="cherry"
              emptyText={hasVotes ? 'N/A' : '0.0'}
            />
            <MetricBar
              label="Precio"
              value={spot.metrics.precio}
              tone="light"
            />
            <MetricBar
              label="Atención"
              value={spot.metrics.atencion}
              tone="cyan"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-1 flex items-center gap-2.5">
          <a
            href={spot.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#18181D] hover:bg-[#202027] border border-[#222227] text-xs font-medium text-[#F5F5F7] transition-colors"
          >
            <span>Cómo llegar</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#86868B]" strokeWidth={1.5} />
          </a>

          <button
            type="button"
            onClick={() => onRateSpot(spot.id)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#050507] hover:border-[#00D1FF]/70 border border-[#222227] text-xs font-bold text-[#00D1FF] transition-colors"
            aria-label={`Votar por ${spot.name}`}
          >
            <Camera className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>VOTA YA!</span>
          </button>
        </div>
      </div>
    </article>
  );
}
