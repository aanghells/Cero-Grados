'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  Camera,
  Cherry,
  Citrus,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  GraniCategory,
  GraniLocation,
  computeRankedLocations,
} from '@/data/locations';

gsap.registerPlugin(ScrollTrigger);

interface ScrollySectionsProps {
  spotsSource: GraniLocation[];
  onOpenRateModal: () => void;
  onExploreCategory: (category: 'all' | GraniCategory) => void;
}

export function ScrollySections({
  spotsSource,
  onOpenRateModal,
  onExploreCategory,
}: ScrollySectionsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasScrolled, setHasScrolled] = useState(false);

  const dulceTopFive = useMemo(() => {
    const ranked = computeRankedLocations(spotsSource, 'dulce').filter(
      (s) => s.categoryStats.dulceVotes > 0
    );
    return [1, 2, 3, 4, 5].map((slot, idx) => ({
      rankLabel: String(slot).padStart(2, '0'),
      winner: ranked[idx] ?? null,
    }));
  }, [spotsSource]);

  const micheladoTopFive = useMemo(() => {
    const ranked = computeRankedLocations(spotsSource, 'michelado').filter(
      (s) => s.categoryStats.micheladoVotes > 0
    );
    return [1, 2, 3, 4, 5].map((slot, idx) => ({
      rankLabel: String(slot).padStart(2, '0'),
      winner: ranked[idx] ?? null,
    }));
  }, [spotsSource]);

  const hasAnyVotes = useMemo(
    () => spotsSource.some((s) => s.votes > 0),
    [spotsSource]
  );

  // Smoothly auto-hide the bottom Hero scroll pill as soon as the user begins scrolling down
  useEffect(() => {
    const onScroll = () => {
      setHasScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>('.scrolly-reveal');
      blocks.forEach((block) => {
        gsap.fromTo(
          block,
          { autoAlpha: 0, y: 26 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: block,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const scrollToDirectory = (category: 'all' | GraniCategory = 'all') => {
    onExploreCategory(category);
    const el = document.getElementById('directorio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div ref={containerRef} className="relative z-10 select-none">
      {/* SECTION 1: HERO (CENTER) */}
      <section
        id="scrolly-hero"
        className="min-h-[100svh] w-full max-w-6xl mx-auto px-4 sm:px-6 pt-28 md:pt-24 pb-10 flex flex-col justify-between items-center text-center"
      >
        <div className="mt-2 sm:mt-6 flex flex-col items-center max-w-4xl">
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[7.25rem] font-bold tracking-tight leading-[0.94] text-[#F5F5F7] drop-shadow-[0_4px_24px_rgba(5,5,7,0.92)]">
            CERO GRADOS
          </h1>

          <p className="mt-4 sm:mt-5 text-base sm:text-xl text-[#D2D2D7] max-w-2xl font-normal leading-relaxed drop-shadow-[0_2px_14px_rgba(5,5,7,0.98)] [text-shadow:0_2px_16px_rgba(5,5,7,0.98),0_1px_3px_rgba(5,5,7,1)]">
            El Ranking Más Chimba De Los Mejores Granizados Del Valle De Aburrá
          </p>
        </div>

        <div
          className="flex-1 min-h-[260px] sm:min-h-[310px]"
          aria-hidden="true"
        />

        {/* Auto-hiding bottom scroll pill */}
        <div
          className={`flex flex-col items-center gap-2 transition-all duration-300 ${
            hasScrolled
              ? 'opacity-0 translate-y-3 pointer-events-none'
              : 'opacity-100 translate-y-0 pointer-events-auto'
          }`}
        >
          <button
            type="button"
            onClick={() => scrollToDirectory('all')}
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0B0B0E]/85 backdrop-blur-md border border-[#222227] text-xs font-medium text-[#A8A8B0] md:text-[#86868B] hover:text-[#F5F5F7] transition-colors"
          >
            <span>Baja para ver el ranking</span>
            <ArrowDown
              className="w-3.5 h-3.5 text-[#00D1FF] transition-transform duration-300 group-hover:translate-y-0.5"
              strokeWidth={1.6}
            />
          </button>
        </div>
      </section>

      {/* SECTION 2: CADA VOTO VERIFICADO (CUP ON RIGHT, TEXT ON LEFT) */}
      <section
        id="scrolly-value"
        className="min-h-[100svh] w-full max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-56 md:py-20 flex items-start md:items-center"
      >
        <div className="scrolly-reveal w-full md:w-[50%] lg:w-[46%] pointer-events-auto">
          <div className="max-md:rounded-3xl max-md:bg-[#050507]/55 max-md:backdrop-blur-sm max-md:p-4 max-md:-mx-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#00D1FF] mb-4">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
              <span>Sin rosca ni pauta</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] text-[#F5F5F7] drop-shadow-[0_2px_16px_rgba(5,5,7,0.95)]">
              Cada voto verificado lleva una foto 100% real.
            </h2>

            <p className="mt-4 text-sm sm:text-base text-[#A8A8B0] md:text-[#86868B] leading-relaxed max-w-md drop-shadow-[0_2px_12px_rgba(5,5,7,0.95)]">
              Acá ningún local paga por quedar arriba. Todos arrancan en cero y
              el puesto se gana en la calle, voto a voto, desde Caldas hasta
              Copacabana.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
            <div className="p-4 rounded-2xl bg-[#0B0B0E]/85 backdrop-blur-md border border-[#222227]">
              <Camera
                className="w-4 h-4 text-[#00D1FF] mb-2.5"
                strokeWidth={1.5}
              />
              <p className="text-xs font-semibold text-[#F5F5F7] tracking-tight">
                Foto instantánea
              </p>
              <p className="mt-1 text-xs text-[#A8A8B0] md:text-[#86868B] leading-relaxed">
                Le tomas foto a tu grani apenas te lo sirven para que se vea tal
                cual es.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#0B0B0E]/85 backdrop-blur-md border border-[#222227]">
              <SlidersHorizontal
                className="w-4 h-4 text-[#FF2E5B] mb-2.5"
                strokeWidth={1.5}
              />
              <p className="text-xs font-semibold text-[#F5F5F7] tracking-tight">
                5 puntos clave
              </p>
              <p className="mt-1 text-xs text-[#A8A8B0] md:text-[#86868B] leading-relaxed">
                Calificas presentación, sabor, licor, precio y qué tan bien te
                atendieron.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: LA RUTA TOP 5 DIVIDIDA EN DULCE Y MICHELADO */}
      <section
        id="scrolly-route"
        className="min-h-[100svh] w-full max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-56 md:py-20 flex items-start md:items-center justify-end"
      >
        <div className="scrolly-reveal w-full md:w-[54%] lg:w-[52%] md:ml-auto pointer-events-auto">
          <div className="max-md:rounded-3xl max-md:bg-[#050507]/55 max-md:backdrop-blur-sm max-md:p-4 max-md:-mx-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#00D1FF] mb-3.5">
              <MapPin className="w-4 h-4" strokeWidth={1.5} />
              <span>La Ruta del Valle</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.08] text-[#F5F5F7] drop-shadow-[0_2px_16px_rgba(5,5,7,0.95)]">
              Top 1 al 5: Dulce &amp; Michelado
            </h2>

            <p className="mt-3 text-sm text-[#A8A8B0] md:text-[#86868B] leading-relaxed drop-shadow-[0_2px_12px_rgba(5,5,7,0.95)]">
              {hasAnyVotes
                ? 'Los cinco locales que van punteando en cada categoría según la gente.'
                : 'Los dos podios arrancan en cero. Los primeros votos con foto abren el Top 5.'}
            </p>
          </div>

          {/* Split Podiums: Top 5 Dulce vs Top 5 Michelado */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* PODIO 1: TOP 5 DULCE */}
            <div className="rounded-2xl bg-[#0B0B0E]/85 backdrop-blur-md border border-[#222227] overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={() => scrollToDirectory('dulce')}
                className="w-full px-4 py-3 bg-[#141419]/90 border-b border-[#222227] flex items-center justify-between text-left hover:bg-[#1B1B22] transition-colors"
              >
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5F5F7] tracking-tight">
                  <Cherry
                    className="w-3.5 h-3.5 text-[#FF2E5B]"
                    strokeWidth={1.75}
                  />
                  <span>Top 5 Dulce</span>
                </span>
                <span className="text-[11px] text-[#FF2E5B] font-medium">
                  Ver todos
                </span>
              </button>

              <div className="divide-y divide-[#1D1D23]">
                {dulceTopFive.map(({ rankLabel, winner }) => (
                  <div
                    key={`dulce-${rankLabel}`}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-[11px] text-[#FF2E5B] font-semibold shrink-0">
                        #{rankLabel}
                      </span>
                      {winner ? (
                        <span className="text-[#F5F5F7] font-medium truncate">
                          {winner.name}
                        </span>
                      ) : (
                        <span className="text-[#A8A8B0] md:text-[#86868B] truncate">
                          Sin dueño aún
                        </span>
                      )}
                    </div>

                    <span
                      className={`font-mono text-[11px] shrink-0 tabular-nums ${
                        winner
                          ? 'text-[#F5F5F7] font-semibold'
                          : 'text-[#A8A8B0]/80 md:text-[#86868B]/60'
                      }`}
                    >
                      {winner
                        ? winner.categoryStats.dulceRating.toFixed(1)
                        : '0.0'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* PODIO 2: TOP 5 MICHELADO */}
            <div className="rounded-2xl bg-[#0B0B0E]/85 backdrop-blur-md border border-[#222227] overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={() => scrollToDirectory('michelado')}
                className="w-full px-4 py-3 bg-[#141419]/90 border-b border-[#222227] flex items-center justify-between text-left hover:bg-[#1B1B22] transition-colors"
              >
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5F5F7] tracking-tight">
                  <Citrus
                    className="w-3.5 h-3.5 text-[#00D1FF]"
                    strokeWidth={1.75}
                  />
                  <span>Top 5 Michelado</span>
                </span>
                <span className="text-[11px] text-[#00D1FF] font-medium">
                  Ver todos
                </span>
              </button>

              <div className="divide-y divide-[#1D1D23]">
                {micheladoTopFive.map(({ rankLabel, winner }) => (
                  <div
                    key={`michelado-${rankLabel}`}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-[11px] text-[#00D1FF] font-semibold shrink-0">
                        #{rankLabel}
                      </span>
                      {winner ? (
                        <span className="text-[#F5F5F7] font-medium truncate">
                          {winner.name}
                        </span>
                      ) : (
                        <span className="text-[#A8A8B0] md:text-[#86868B] truncate">
                          Sin dueño aún
                        </span>
                      )}
                    </div>

                    <span
                      className={`font-mono text-[11px] shrink-0 tabular-nums ${
                        winner
                          ? 'text-[#F5F5F7] font-semibold'
                          : 'text-[#A8A8B0]/80 md:text-[#86868B]/60'
                      }`}
                    >
                      {winner
                        ? winner.categoryStats.micheladoRating.toFixed(1)
                        : '0.0'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CTAs */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToDirectory('all')}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#00D1FF] hover:bg-[#1AD6FF] active:scale-[0.98] text-[#050507] text-sm font-bold tracking-tight transition-all"
            >
              <span>Ver el Ranking</span>
              <ArrowDown className="w-4 h-4" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onOpenRateModal}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0B0B0E]/90 backdrop-blur-md hover:border-[#00D1FF]/60 border border-[#222227] text-xs font-bold text-[#F5F5F7] transition-colors"
            >
              <Camera className="w-3.5 h-3.5 text-[#00D1FF]" strokeWidth={1.75} />
              <span>VOTA YA!</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
