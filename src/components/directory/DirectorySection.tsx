'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Camera,
  Filter,
  LayoutGrid,
  Map as MapIcon,
  ShieldCheck,
} from 'lucide-react';
import { GRANIZADO_LOCATIONS, MUNICIPALITIES } from '@/data/locations';
import { Municipality } from '@/types/granizado';
import { SpotCard } from './SpotCard';

// Client-only Leaflet Map to prevent SSR window reference errors
const GranizadosMap = dynamic(
  () => import('./GranizadosMap').then((mod) => mod.GranizadosMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[540px] sm:h-[620px] rounded-3xl bg-[#111114] border border-[#222227] flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-xs text-[#86868B]">
          <span className="w-2 h-2 rounded-full bg-[#00D1FF] animate-pulse" />
          <span>Cargando cartografía oscura del Valle de Aburrá...</span>
        </div>
      </div>
    ),
  }
);

type DirectoryViewMode = 'list' | 'map';

interface DirectorySectionProps {
  onOpenRateModal: (preselectedSpotId?: string) => void;
}

export function DirectorySection({ onOpenRateModal }: DirectorySectionProps) {
  const [selectedMunicipality, setSelectedMunicipality] =
    useState<Municipality>('Todos');
  const [viewMode, setViewMode] = useState<DirectoryViewMode>('list');

  const filteredSpots = useMemo(() => {
    const sorted = [...GRANIZADO_LOCATIONS].sort((a, b) => a.rank - b.rank);
    if (selectedMunicipality === 'Todos') {
      return sorted;
    }
    return sorted.filter((spot) => spot.municipality === selectedMunicipality);
  }, [selectedMunicipality]);

  const totalVerifiedPhotos = useMemo(
    () =>
      GRANIZADO_LOCATIONS.reduce(
        (acc, item) => acc + item.verifiedPhotosCount,
        0
      ),
    []
  );

  return (
    <section
      id="directorio"
      className="relative z-30 bg-[#050507] border-t border-[#222227] pt-20 pb-28"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Directory Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#222227]">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#00D1FF] mb-3">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
              <span>Directorio Verificado · Valle de Aburrá</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F7]">
              Ranking Oficial Grani Grani
            </h2>

            <p className="mt-3 text-sm sm:text-base text-[#86868B] max-w-2xl">
              Clasificación ponderada a partir de{' '}
              <span className="text-[#F5F5F7] font-medium">
                {totalVerifiedPhotos.toLocaleString('es-CO')} fotografías reales
              </span>{' '}
              georreferenciadas en Medellín y el área metropolitana.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Segmented Toggle: Lista / Mapa */}
            <div
              role="group"
              aria-label="Cambiar vista entre Lista y Mapa"
              className="inline-flex items-center p-1 rounded-full bg-[#111114] border border-[#222227]"
            >
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  viewMode === 'list'
                    ? 'bg-[#F5F5F7] text-[#050507] font-semibold'
                    : 'text-[#86868B] hover:text-[#F5F5F7]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Lista</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  viewMode === 'map'
                    ? 'bg-[#F5F5F7] text-[#050507] font-semibold'
                    : 'text-[#86868B] hover:text-[#F5F5F7]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Mapa</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenRateModal()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00D1FF] hover:bg-[#1AD6FF] text-[#050507] text-xs sm:text-sm font-semibold tracking-tight transition-colors"
            >
              <Camera className="w-4 h-4" strokeWidth={1.75} />
              <span>Calificar Grani</span>
            </button>
          </div>
        </div>

        {/* Horizontal Filter Pills (Mobile-First Scrollable) */}
        <div className="mt-7 flex items-center gap-3">
          <div className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#86868B] pr-1 shrink-0">
            <Filter className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Municipio:</span>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar locales por municipio"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            {MUNICIPALITIES.map((municipality) => {
              const isActive = selectedMunicipality === municipality;
              const count =
                municipality === 'Todos'
                  ? GRANIZADO_LOCATIONS.length
                  : GRANIZADO_LOCATIONS.filter(
                      (s) => s.municipality === municipality
                    ).length;

              return (
                <button
                  key={municipality}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedMunicipality(municipality)}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all border ${
                    isActive
                      ? 'bg-[#F5F5F7] text-[#050507] border-[#F5F5F7] font-semibold'
                      : 'bg-[#111114] text-[#86868B] border-[#222227] hover:text-[#F5F5F7] hover:border-[#32323A]'
                  }`}
                >
                  <span>{municipality}</span>
                  <span
                    className={`font-mono text-[11px] ${
                      isActive ? 'text-[#050507]/70' : 'text-[#86868B]/70'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active View: List Grid OR Interactive Dark Map */}
        <div className="mt-8">
          {viewMode === 'map' ? (
            <GranizadosMap
              spots={filteredSpots}
              onRateSpot={(spotId) => onOpenRateModal(spotId)}
            />
          ) : filteredSpots.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSpots.map((spot) => (
                <SpotCard
                  key={spot.id}
                  spot={spot}
                  onRateSpot={(spotId) => onOpenRateModal(spotId)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-[#111114] border border-[#222227] p-12 text-center">
              <p className="text-base font-medium text-[#F5F5F7]">
                Aún no hay locales verificados en {selectedMunicipality}.
              </p>
              <p className="mt-1.5 text-xs text-[#86868B]">
                Sé el primero en registrar un Grani grani con evidencia
                fotográfica.
              </p>
              <button
                type="button"
                onClick={() => onOpenRateModal()}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#00D1FF] text-[#050507] text-xs font-semibold"
              >
                <Camera className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Calificar Grani</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
