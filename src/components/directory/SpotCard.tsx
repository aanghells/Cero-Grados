'use client';

import React from 'react';
import {
  BadgeCheck,
  Camera,
  ExternalLink,
  MapPin,
  Star,
} from 'lucide-react';
import { GranizadoLocation } from '@/types/granizado';

interface SpotCardProps {
  spot: GranizadoLocation;
  onRateSpot: (spotId: string) => void;
}

interface MetricBarProps {
  label: string;
  value: number;
  tone: 'cherry' | 'cyan' | 'light';
}

function MetricBar({ label, value, tone }: MetricBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / 5) * 100));
  const barColor =
    tone === 'cherry'
      ? 'bg-[#FF2E5B]'
      : tone === 'cyan'
        ? 'bg-[#00D1FF]'
        : 'bg-[#F5F5F7]';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#86868B]">{label}</span>
        <span className="font-mono text-[#F5F5F7] font-medium tabular-nums">
          {value.toFixed(1)}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[#1B1B20] overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function SpotCard({ spot, onRateSpot }: SpotCardProps) {
  const isTopThree = spot.rank <= 3;

  return (
    <article className="group rounded-3xl bg-[#111114] border border-[#222227] hover:border-[#32323A] transition-colors overflow-hidden flex flex-col">
      {/* Real Granizado Photo Container (aspect-[4/5] with dual top & bottom legibility gradients) */}
      <div className="relative aspect-[4/5] w-full bg-[#0A0A0D] overflow-hidden border-b border-[#222227]">
        <img
          src={spot.photoUrl}
          alt={`Granizado ${spot.signatureDrink} en ${spot.name}`}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        {/* Top dark gradient overlay guaranteeing #Rank and Score legibility over bright user backgrounds */}
        <div
          className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#111114]/90 via-[#111114]/35 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Bottom dark gradient overlay guaranteeing Verified Photo badge legibility */}
        <div
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#111114] via-[#111114]/35 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Top Row: Ranking Badge + Overall Score */}
        <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between z-10">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-bold tracking-tight backdrop-blur-md border ${
              isTopThree
                ? 'bg-[#050507]/90 text-[#FF2E5B] border-[#FF2E5B]/45'
                : 'bg-[#050507]/85 text-[#F5F5F7] border-[#222227]'
            }`}
          >
            #{spot.rank}
          </span>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#050507]/90 backdrop-blur-md border border-[#222227]">
            <Star
              className="w-3.5 h-3.5 text-[#FF2E5B] fill-[#FF2E5B]"
              strokeWidth={1.5}
            />
            <span className="text-xs font-mono font-semibold text-[#F5F5F7] tabular-nums">
              {spot.overallScore.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Bottom Overlay: Verified Photo Badge in #00D1FF */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#050507]/90 backdrop-blur-md border border-[#00D1FF]/40 text-[#00D1FF]">
            <BadgeCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span className="text-[11px] font-medium tracking-tight">
              Reseñas Verificadas con Foto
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
          {/* Municipality & Price Range Row */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#86868B] mb-1.5">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin
                className="w-3.5 h-3.5 text-[#86868B] shrink-0"
                strokeWidth={1.5}
              />
              <span className="truncate">
                {spot.municipality} · {spot.neighborhood}
              </span>
            </span>
            <span className="font-mono text-[11px] text-[#F5F5F7]/90 shrink-0">
              {spot.priceRange.replace(' COP', '')}
            </span>
          </div>

          {/* Spot Name */}
          <h3 className="text-lg font-semibold tracking-tight text-[#F5F5F7] leading-snug">
            {spot.name}
          </h3>

          {/* Address */}
          <p className="mt-0.5 text-[11px] text-[#86868B] truncate">
            {spot.address}
          </p>

          {/* Signature Granizado */}
          <p className="mt-1.5 text-xs text-[#86868B] line-clamp-1">
            Especialidad:{' '}
            <span className="text-[#F5F5F7]/90">{spot.signatureDrink}</span>
          </p>

          {/* 3 Precision Metric Bars */}
          <div className="mt-4 pt-4 border-t border-[#222227] space-y-3">
            <MetricBar
              label="Nivel de Licor"
              value={spot.metrics.liquorLevel}
              tone="cherry"
            />
            <MetricBar
              label="Textura del Hielo"
              value={spot.metrics.iceTexture}
              tone="cyan"
            />
            <MetricBar
              label="Precio/Calidad"
              value={spot.metrics.valueForMoney}
              tone="light"
            />
          </div>
        </div>

        {/* Action Buttons: Google Maps + Quick Rate */}
        <div className="pt-2 flex items-center gap-2.5">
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
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#050507] hover:border-[#00D1FF]/60 border border-[#222227] text-xs font-medium text-[#00D1FF] transition-colors"
            aria-label={`Calificar ${spot.name}`}
          >
            <Camera className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Calificar</span>
          </button>
        </div>
      </div>
    </article>
  );
}
