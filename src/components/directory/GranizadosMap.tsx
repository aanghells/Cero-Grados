'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  MapContainer,
  Marker,
  TileLayer,
  ZoomControl,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  BadgeCheck,
  Camera,
  ExternalLink,
  MapPin,
  Navigation,
  Star,
  X,
} from 'lucide-react';
import { GranizadoLocation } from '@/types/granizado';

interface GranizadosMapProps {
  spots: GranizadoLocation[];
  onRateSpot: (spotId: string) => void;
}

function MapBoundsController({ spots }: { spots: GranizadoLocation[] }) {
  const map = useMap();

  useEffect(() => {
    if (spots.length === 0) return;

    if (spots.length === 1) {
      map.flyTo([spots[0].lat, spots[0].lng], 15, { duration: 0.85 });
      return;
    }

    const bounds = L.latLngBounds(spots.map((s) => [s.lat, s.lng]));
    map.flyToBounds(bounds, {
      padding: [56, 56],
      maxZoom: 14,
      duration: 0.85,
    });
  }, [map, spots]);

  return null;
}

function createSpotPinIcon(rank: number, isSelected: boolean): L.DivIcon {
  const isTopThree = rank <= 3;
  const accent = isTopThree ? '#FF2E5B' : '#00D1FF';
  const scale = isSelected ? 'scale(1.14)' : 'scale(1)';
  const ringBorder = isSelected
    ? `2px solid ${accent}`
    : '1px solid rgba(245, 245, 247, 0.18)';

  const html = `
    <div style="
      display:flex;
      flex-direction:column;
      align-items:center;
      transform:${scale};
      transition:transform 180ms ease;
      cursor:pointer;
    ">
      <div style="
        display:flex;
        align-items:center;
        justify-content:center;
        min-width:34px;
        height:28px;
        padding:0 8px;
        border-radius:9999px;
        background:#111114;
        border:${ringBorder};
        box-shadow:0 6px 16px rgba(0,0,0,0.65);
        color:${accent};
        font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
        font-size:11px;
        font-weight:700;
        letter-spacing:-0.02em;
      ">
        #${rank}
      </div>
      <div style="
        width:8px;
        height:8px;
        margin-top:-3px;
        background:${accent};
        transform:rotate(45deg);
        border-radius:1px;
      "></div>
    </div>
  `;

  return L.divIcon({
    className: 'cero-pin-wrapper',
    html,
    iconSize: [40, 38],
    iconAnchor: [20, 36],
  });
}

export function GranizadosMap({ spots, onRateSpot }: GranizadosMapProps) {
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(
    spots[0]?.id ?? null
  );

  useEffect(() => {
    if (spots.length === 0) {
      setSelectedSpotId(null);
      return;
    }
    if (!selectedSpotId || !spots.some((s) => s.id === selectedSpotId)) {
      setSelectedSpotId(spots[0].id);
    }
  }, [spots, selectedSpotId]);

  const selectedSpot = useMemo(
    () => spots.find((s) => s.id === selectedSpotId) ?? null,
    [spots, selectedSpotId]
  );

  // Default Valle de Aburrá center (El Poblado / Medellín corridor)
  const defaultCenter: [number, number] = [6.2089, -75.578];

  return (
    <div className="relative w-full h-[540px] sm:h-[620px] rounded-3xl overflow-hidden bg-[#0A0A0D] border border-[#222227]">
      {/* Map Legend Pill */}
      <div className="absolute top-4 left-4 z-[500] inline-flex items-center gap-3 px-3.5 py-2 rounded-full bg-[#111114]/92 backdrop-blur-md border border-[#222227] text-[11px] text-[#F5F5F7]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#FF2E5B]" />
          <span>Top 1–3</span>
        </span>
        <span className="w-px h-3 bg-[#222227]" />
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#00D1FF]" />
          <span>Verificados</span>
        </span>
      </div>

      <MapContainer
        center={defaultCenter}
        zoom={12}
        zoomControl={false}
        scrollWheelZoom={true}
        className="cero-leaflet-map w-full h-full z-0"
      >
        <ZoomControl position="topright" />

        {/* CartoDB Dark Matter Minimalist Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={19}
        />

        <MapBoundsController spots={spots} />

        {spots.map((spot) => (
          <Marker
            key={spot.id}
            position={[spot.lat, spot.lng]}
            icon={createSpotPinIcon(spot.rank, spot.id === selectedSpotId)}
            eventHandlers={{
              click: () => setSelectedSpotId(spot.id),
            }}
          />
        ))}
      </MapContainer>

      {/* Floating Dark Apple-Style Mini-Card when a Pin is Active */}
      {selectedSpot && (
        <div
          role="region"
          aria-label={`Detalle de ${selectedSpot.name}`}
          className="absolute bottom-4 left-4 right-4 sm:left-4 sm:right-auto sm:w-[375px] z-[500] rounded-2xl bg-[#111114]/95 backdrop-blur-xl border border-[#222227] p-4 transition-all"
        >
          <div className="flex items-start gap-3.5">
            {/* 4:5 Thumbnail */}
            <div className="relative w-20 aspect-[4/5] rounded-xl overflow-hidden bg-[#050507] border border-[#222227] shrink-0">
              <img
                src={selectedSpot.photoUrl}
                alt={selectedSpot.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#111114] to-transparent" />
              <span
                className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#050507]/90 border ${
                  selectedSpot.rank <= 3
                    ? 'text-[#FF2E5B] border-[#FF2E5B]/40'
                    : 'text-[#00D1FF] border-[#00D1FF]/40'
                }`}
              >
                #{selectedSpot.rank}
              </span>
            </div>

            {/* Spot Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#86868B]">
                    <MapPin className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                    <span className="truncate">{selectedSpot.municipality}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#F5F5F7] tracking-tight truncate">
                    {selectedSpot.name}
                  </h4>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedSpotId(null)}
                  className="p-1 rounded-full text-[#86868B] hover:text-[#F5F5F7] hover:bg-[#1C1C22] transition-colors shrink-0"
                  aria-label="Cerrar tarjeta del local"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>

              <p className="mt-0.5 text-[11px] text-[#86868B] truncate">
                {selectedSpot.address}
              </p>

              {/* Score & Verified Badge */}
              <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#050507] border border-[#222227] text-xs font-mono font-semibold text-[#F5F5F7]">
                  <Star
                    className="w-3 h-3 text-[#FF2E5B] fill-[#FF2E5B]"
                    strokeWidth={1.5}
                  />
                  {selectedSpot.overallScore.toFixed(1)}
                </span>

                <span className="inline-flex items-center gap-1 text-[11px] text-[#00D1FF]">
                  <BadgeCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{selectedSpot.verifiedPhotosCount} fotos reales</span>
                </span>
              </div>
            </div>
          </div>

          {/* Mini-card Actions: Cómo llegar + Calificar este Grani */}
          <div className="mt-3.5 pt-3 border-t border-[#222227] grid grid-cols-2 gap-2">
            <a
              href={selectedSpot.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#18181D] hover:bg-[#222229] border border-[#222227] text-xs font-medium text-[#F5F5F7] transition-colors"
            >
              <Navigation className="w-3.5 h-3.5 text-[#86868B]" strokeWidth={1.5} />
              <span>Cómo llegar</span>
              <ExternalLink className="w-3 h-3 text-[#86868B]" strokeWidth={1.5} />
            </a>

            <button
              type="button"
              onClick={() => onRateSpot(selectedSpot.id)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#00D1FF] hover:bg-[#1AD6FF] text-xs font-semibold text-[#050507] transition-colors"
            >
              <Camera className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Calificar este Grani</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
