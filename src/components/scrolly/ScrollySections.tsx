'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  Camera,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const TOP_FIVE_PREVIEW = [
  { rank: '01', name: 'Bajo Cero Lab · Provenza', area: 'Medellín' },
  { rank: '02', name: 'Grani Club Jardín', area: 'Envigado' },
  { rank: '03', name: 'Ártico Artesanal', area: 'Sabaneta' },
  { rank: '04', name: 'Escarcha 70 Studio', area: 'Medellín' },
  { rank: '05', name: 'Cero Norte Grani Bar', area: 'Bello' },
];

export function ScrollySections() {
  const containerRef = useRef<HTMLDivElement>(null);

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

  const handleScrollToDirectory = () => {
    const el = document.getElementById('directorio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div ref={containerRef} className="relative z-20 select-none">
      {/* SECTION 1: HERO (CENTER) */}
      <section
        id="scrolly-hero"
        className="min-h-[100svh] w-full max-w-6xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-10 flex flex-col justify-between items-center text-center"
      >
        {/* Top Hero Copy elevated slightly so lowered 3D cup breathes cleanly underneath */}
        <div className="mt-1 sm:mt-4 flex flex-col items-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#111114]/90 backdrop-blur-sm border border-[#222227] mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D1FF]" />
            <span className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#86868B]">
              Medellín &amp; Valle de Aburrá · Edición 2026
            </span>
          </div>

          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[7.25rem] font-bold tracking-tight leading-[0.94] text-[#F5F5F7] drop-shadow-[0_4px_24px_rgba(5,5,7,0.92)]">
            CERO GRADOS
          </h1>

          <p className="mt-4 sm:mt-5 text-base sm:text-xl text-[#D2D2D7] max-w-xl font-normal leading-relaxed drop-shadow-[0_2px_14px_rgba(5,5,7,0.98)] [text-shadow:0_2px_16px_rgba(5,5,7,0.98),0_1px_3px_rgba(5,5,7,1)]">
            El ranking real de los mejores Grani grani del Valle de Aburrá.
          </p>
        </div>

        {/* Showcase viewport space reserved for the 3D Granizado Cup */}
        <div className="flex-1 min-h-[260px] sm:min-h-[310px]" aria-hidden="true" />

        {/* Bottom Subtle Scroll Indicator */}
        <div className="flex flex-col items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={handleScrollToDirectory}
            className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#050507]/70 backdrop-blur-sm border border-[#222227]/70 text-xs font-medium text-[#86868B] hover:text-[#F5F5F7] transition-colors"
          >
            <span>Desliza para descubrir o ir al ranking</span>
            <ArrowDown
              className="w-3.5 h-3.5 text-[#00D1FF] transition-transform duration-300 group-hover:translate-y-0.5"
              strokeWidth={1.5}
            />
          </button>
        </div>
      </section>

      {/* SECTION 2: VALUE PROPOSITION (CUP ON RIGHT, TEXT ON LEFT) */}
      <section
        id="scrolly-value"
        className="min-h-[100svh] w-full max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-64 md:py-20 flex items-start md:items-center"
      >
        <div className="scrolly-reveal w-full md:w-[50%] lg:w-[46%] pointer-events-auto">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#00D1FF] mb-4">
            <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
            <span>Protocolo Anti-Hype</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] text-[#F5F5F7] drop-shadow-[0_2px_14px_rgba(5,5,7,0.9)]">
            Cero reseñas falsas. Cada voto verificado exige una foto 100% real.
          </h2>

          <p className="mt-4 text-sm sm:text-base text-[#86868B] leading-relaxed max-w-md drop-shadow-[0_2px_10px_rgba(5,5,7,0.9)]">
            Sin campañas pagadas ni estrellas infladas. Auditamos la textura del
            hielo, la carga real de licor y el precio en calle desde Caldas
            hasta Bello.
          </p>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
            <div className="p-4 rounded-2xl bg-[#111114]/92 backdrop-blur-sm border border-[#222227]">
              <Camera
                className="w-4 h-4 text-[#00D1FF] mb-2.5"
                strokeWidth={1.5}
              />
              <p className="text-xs font-semibold text-[#F5F5F7] tracking-tight">
                Evidencia Fotográfica
              </p>
              <p className="mt-1 text-xs text-[#86868B] leading-relaxed">
                Cada calificación adjunta captura real del vaso servido en barra.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#111114]/92 backdrop-blur-sm border border-[#222227]">
              <SlidersHorizontal
                className="w-4 h-4 text-[#FF2E5B] mb-2.5"
                strokeWidth={1.5}
              />
              <p className="text-xs font-semibold text-[#F5F5F7] tracking-tight">
                Métricas de Precisión
              </p>
              <p className="mt-1 text-xs text-[#86868B] leading-relaxed">
                Evaluación separada de licor, punto de escarcha y costo/calidad.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: LA RUTA DE LOS GRANIZADOS (CUP ON LEFT, CONTENT ON RIGHT) */}
      <section
        id="scrolly-route"
        className="min-h-[100svh] w-full max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-64 md:py-20 flex items-start md:items-center justify-end"
      >
        <div className="scrolly-reveal w-full md:w-[50%] lg:w-[46%] md:ml-auto pointer-events-auto">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#FF2E5B] mb-4">
            <MapPin className="w-4 h-4" strokeWidth={1.5} />
            <span>Circuito Oficial</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] text-[#F5F5F7] drop-shadow-[0_2px_14px_rgba(5,5,7,0.9)]">
            La Ruta: Top 1 al 5 del Valle de Aburrá
          </h2>

          <p className="mt-3.5 text-sm sm:text-base text-[#86868B] leading-relaxed drop-shadow-[0_2px_10px_rgba(5,5,7,0.9)]">
            Los cinco puntos con mayor consistencia verificada por la comunidad
            esta temporada.
          </p>

          <div className="mt-6 rounded-2xl bg-[#111114]/92 backdrop-blur-sm border border-[#222227] divide-y divide-[#222227]">
            {TOP_FIVE_PREVIEW.map((item) => (
              <div
                key={item.rank}
                className="px-4 py-2.5 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[#00D1FF] font-semibold">
                    #{item.rank}
                  </span>
                  <span className="text-[#F5F5F7] font-medium">{item.name}</span>
                </div>
                <span className="text-[#86868B]">{item.area}</span>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleScrollToDirectory}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#00D1FF] hover:bg-[#1AD6FF] active:scale-[0.98] text-[#050507] text-sm font-semibold tracking-tight transition-all"
            >
              <span>Explorar el Ranking</span>
              <ArrowDown className="w-4 h-4" strokeWidth={1.75} />
            </button>

            <span className="inline-flex items-center gap-1.5 text-xs text-[#86868B]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00D1FF]" strokeWidth={1.5} />
              Actualizado en tiempo real
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
