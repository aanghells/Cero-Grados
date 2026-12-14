'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Camera,
  Cherry,
  Citrus,
  LayoutGrid,
  Map as MapIcon,
} from 'lucide-react';
import {
  GraniCategory,
  GraniLocation,
  MUNICIPALITIES,
  MunicipalityFilter,
  computeRankedLocations,
} from '@/data/locations';
import { SpotCard } from './SpotCard';

const GranizadosMap = dynamic(() => import('./GranizadosMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[540px] sm:h-[640px] rounded-3xl bg-[#050507] border border-[#222227] flex items-center justify-center">
      <div className="flex items-center gap-2.5 text-xs text-[#86868B]">
        <span className="w-2 h-2 rounded-full bg-[#00D1FF] animate-pulse" />
        <span>Cargando mapa del Valle de Aburrá...</span>
      </div>
    </div>
  ),
});

type DirectoryViewMode = 'list' | 'map';
export type CategoryFilter = 'all' | GraniCategory;

interface DirectorySectionProps {
  spotsSource: GraniLocation[];
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  onOpenRateModal: (preselectedSpotId?: string) => void;
}

export function DirectorySection({
  spotsSource,
  selectedCategory,
  onSelectCategory,
  onOpenRateModal,
}: DirectorySectionProps) {
  const [selectedMunicipality, setSelectedMunicipality] =
    useState<MunicipalityFilter>('Todos');
  const [viewMode, setViewMode] = useState<DirectoryViewMode>('list');

  const rankedSpots = useMemo(
    () => computeRankedLocations(spotsSource, selectedCategory),
    [spotsSource, selectedCategory]
  );

  const filteredSpots = useMemo(() => {
    if (selectedMunicipality === 'Todos') {
      return rankedSpots;
    }
    return rankedSpots.filter(
      (spot) => spot.municipality === selectedMunicipality
    );
  }, [selectedMunicipality, rankedSpots]);

  const totalVotes = useMemo(
    () => spotsSource.reduce((acc, item) => acc + item.votes, 0),
    [spotsSource]
  );

  return (
    <section
      id="directorio"
      className="relative z-10 bg-[#050507] border-t border-[#222227] pt-20 pb-28"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Directory Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#222227]">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#00D1FF] mb-2.5">
              Valle de Aburrá · {spotsSource.length} locales
            </p>

            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F7]">
              Ranking Oficial
            </h2>

            <p className="mt-2.5 text-sm sm:text-base text-[#86868B] max-w-xl">
              {totalVotes === 0
                ? 'Marcador en cero. Monta tu foto y estrena el ranking en Dulce o Michelado.'
                : `${totalVotes.toLocaleString('es-CO')} votos reales con foto en todo el Valle de Aburrá.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Segmented Toggle: Lista / Mapa */}
            <div
              role="group"
              aria-label="Vista Lista o Mapa"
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00D1FF] hover:bg-[#1AD6FF] text-[#050507] text-xs sm:text-sm font-extrabold tracking-tight shadow-[0_0_18px_rgba(0,209,255,0.28)] transition-all"
            >
              <Camera className="w-4 h-4" strokeWidth={1.9} />
              <span>VOTA YA!</span>
            </button>
          </div>
        </div>

        {/* Category Selector (Todos / Dulce / Michelado) + Municipality Pills */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Category Switch */}
          <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-[#111114] border border-[#222227] self-start">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#22222A] text-[#F5F5F7]'
                  : 'text-[#86868B] hover:text-[#F5F5F7]'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('dulce')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedCategory === 'dulce'
                  ? 'bg-[#FF2E5B]/15 text-[#F5F5F7] border border-[#FF2E5B]/40'
                  : 'text-[#86868B] hover:text-[#F5F5F7]'
              }`}
            >
              <Cherry className="w-3.5 h-3.5 text-[#FF2E5B]" strokeWidth={1.6} />
              <span>Dulce</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('michelado')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedCategory === 'michelado'
                  ? 'bg-[#00D1FF]/15 text-[#F5F5F7] border border-[#00D1FF]/40'
                  : 'text-[#86868B] hover:text-[#F5F5F7]'
              }`}
            >
              <Citrus className="w-3.5 h-3.5 text-[#00D1FF]" strokeWidth={1.6} />
              <span>Michelado</span>
            </button>
          </div>

          {/* Municipality Horizontal Pills */}
          <div
            role="tablist"
            aria-label="Filtrar por municipio"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            {MUNICIPALITIES.map((municipality) => {
              const isActive = selectedMunicipality === municipality;
              const count =
                municipality === 'Todos'
                  ? rankedSpots.length
                  : rankedSpots.filter((s) => s.municipality === municipality)
                      .length;

              return (
                <button
                  key={municipality}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedMunicipality(municipality)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border ${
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
                  activeCategory={selectedCategory}
                  onRateSpot={(spotId) => onOpenRateModal(spotId)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-[#111114] border border-[#222227] p-12 text-center">
              <p className="text-base font-medium text-[#F5F5F7]">
                No hay locales registrados en {selectedMunicipality}.
              </p>
              <button
                type="button"
                onClick={() => onOpenRateModal()}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#00D1FF] text-[#050507] text-xs font-extrabold"
              >
                <Camera className="w-3.5 h-3.5" strokeWidth={1.9} />
                <span>VOTA YA!</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
