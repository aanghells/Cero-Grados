'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  BadgeCheck,
  Camera,
  ExternalLink,
  MapPin,
  Navigation,
  Star,
  X,
} from 'lucide-react';
import { RankedGraniLocation } from '@/data/locations';

interface GranizadosMapProps {
  spots: RankedGraniLocation[];
  onRateSpot: (spotId: string) => void;
}

/**
 * Precomputed 256-entry RGB Lookup Tables mapping grayscale luminance (0..255)
 * directly to Cero Grados obsidian (#050507), #111114 blocks, and cold slate streets.
 * Baked directly into HTML5 <canvas> tile bitmaps so Safari/Chrome on iOS & Android
 * render 100% native dark pixels without any fragile CSS/SVG filters!
 */
const STOPS_R = [0.76, 0.52, 0.32, 0.18, 0.12, 0.082, 0.056, 0.02, 0.068];
const STOPS_G = [0.78, 0.54, 0.35, 0.21, 0.15, 0.118, 0.066, 0.022, 0.078];
const STOPS_B = [0.82, 0.59, 0.4, 0.26, 0.2, 0.168, 0.088, 0.029, 0.104];

function buildChannelLut(stops: number[]): Uint8Array {
  const lut = new Uint8Array(256);
  const segments = stops.length - 1;
  for (let i = 0; i < 256; i += 1) {
    const t = (i / 255) * segments;
    const idx = Math.min(segments - 1, Math.floor(t));
    const frac = t - idx;
    const val = stops[idx] + (stops[idx + 1] - stops[idx]) * frac;
    lut[i] = Math.max(0, Math.min(255, Math.round(val * 255)));
  }
  return lut;
}

const LUT_R = buildChannelLut(STOPS_R);
const LUT_G = buildChannelLut(STOPS_G);
const LUT_B = buildChannelLut(STOPS_B);

function createNativeObsidianTileLayer(): L.TileLayer {
  const ObsidianLayer = L.TileLayer.extend({
    createTile(
      coords: L.Coords,
      done: L.DoneCallback
    ): HTMLElement {
      const tileSize = this.getTileSize();
      const canvas = document.createElement('canvas');
      canvas.width = tileSize.x;
      canvas.height = tileSize.y;
      canvas.style.backgroundColor = '#050507';

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';

      img.onload = () => {
        try {
          if (ctx) {
            ctx.drawImage(img, 0, 0, tileSize.x, tileSize.y);
            const imageData = ctx.getImageData(0, 0, tileSize.x, tileSize.y);
            const data = imageData.data;
            for (let p = 0; p < data.length; p += 4) {
              // Fast integer Rec.601 luminance (0..255)
              const lum =
                (77 * data[p] + 150 * data[p + 1] + 29 * data[p + 2]) >> 8;
              data[p] = LUT_R[lum];
              data[p + 1] = LUT_G[lum];
              data[p + 2] = LUT_B[lum];
            }
            ctx.putImageData(imageData, 0, 0);
          }
          done(undefined, canvas);
        } catch {
          // Safe fallback if browser restricts getImageData
          done(undefined, canvas);
        }
      };

      img.onerror = (err) => {
        done(
          err instanceof Error ? err : new Error('Tile load failed'),
          canvas
        );
      };

      img.src = (this as unknown as L.TileLayer).getTileUrl(coords);
      return canvas;
    },
  });

  return new (ObsidianLayer as unknown as new (
    urlTemplate: string,
    options?: L.TileLayerOptions
  ) => L.TileLayer)('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
    crossOrigin: 'anonymous',
  });
}

function createSpotPinIcon(
  spot: RankedGraniLocation,
  isSelected: boolean
): L.DivIcon {
  const hasVotes = spot.votes > 0;
  const isTopThree = hasVotes && spot.rank <= 3;
  const accent = isTopThree ? '#FF2E5B' : '#00D1FF';
  const label = hasVotes ? `#${spot.rank}` : '0°';
  const scale = isSelected ? 'scale(1.16)' : 'scale(1)';
  const ringBorder = isSelected
    ? `2px solid ${accent}`
    : `1px solid ${isTopThree ? 'rgba(255,46,91,0.48)' : 'rgba(0,209,255,0.4)'}`;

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
        height:26px;
        padding:0 8px;
        border-radius:9999px;
        background:#0B0B0E;
        border:${ringBorder};
        box-shadow:0 6px 18px rgba(0,0,0,0.82);
        color:${accent};
        font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
        font-size:11px;
        font-weight:700;
        letter-spacing:-0.02em;
      ">
        ${label}
      </div>
      <div style="
        width:7px;
        height:7px;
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
    iconSize: [40, 36],
    iconAnchor: [20, 34],
  });
}

export default function GranizadosMap({
  spots,
  onRateSpot,
}: GranizadosMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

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

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerWithLeaflet = container as HTMLDivElement & {
      _leaflet_id?: number;
    };
    if (containerWithLeaflet._leaflet_id) {
      delete containerWithLeaflet._leaflet_id;
    }

    const map = L.map(container, {
      center: [6.2092, -75.585],
      zoom: 12,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    // Native Canvas dark pixel tile layer (identical on iOS Safari, Android Chrome & Desktop)
    createNativeObsidianTileLayer().addTo(map);

    const markersGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersLayerRef.current = markersGroup;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(resizeTimer);
      markersGroup.clearLayers();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const markersGroup = markersLayerRef.current;
    if (!markersGroup) return;

    markersGroup.clearLayers();

    spots.forEach((spot) => {
      const marker = L.marker([spot.lat, spot.lng], {
        icon: createSpotPinIcon(spot, spot.id === selectedSpotId),
        zIndexOffset: spot.id === selectedSpotId ? 1000 : 500 - spot.rank,
      });

      marker.on('click', () => {
        setSelectedSpotId(spot.id);
      });

      marker.addTo(markersGroup);
    });
  }, [spots, selectedSpotId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || spots.length === 0) return;

    if (spots.length === 1) {
      map.flyTo([spots[0].lat, spots[0].lng], 15, { duration: 0.75 });
      return;
    }

    const bounds = L.latLngBounds(spots.map((s) => [s.lat, s.lng]));
    map.flyToBounds(bounds, {
      padding: [52, 52],
      maxZoom: 14,
      duration: 0.75,
    });
  }, [spots]);

  const selectedSpot = useMemo(
    () => spots.find((s) => s.id === selectedSpotId) ?? null,
    [spots, selectedSpotId]
  );

  const anyVotes = useMemo(() => spots.some((s) => s.votes > 0), [spots]);

  return (
    <div className="relative w-full h-[540px] sm:h-[640px] rounded-3xl overflow-hidden bg-[#050507] border border-[#222227]">
      {/* Map Legend Pill */}
      <div className="absolute top-4 left-4 z-[500] inline-flex items-center gap-3 px-3.5 py-2 rounded-full bg-[#111114]/92 backdrop-blur-md border border-[#222227] text-[11px] text-[#F5F5F7] pointer-events-none">
        {anyVotes && (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF2E5B]" />
              <span>Top 1–3</span>
            </span>
            <span className="w-px h-3 bg-[#222227]" />
          </>
        )}
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#00D1FF]" />
          <span>{spots.length} locales en mapa</span>
        </span>
      </div>

      {/* Leaflet Native Dark Canvas Target */}
      <div ref={containerRef} className="cero-leaflet-map w-full h-full z-0" />

      {/* Subtle Obsidian Inner Vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-[400] shadow-[inset_0_0_54px_rgba(5,5,7,0.88)]"
      />

      {/* Floating Dark Apple-Style Mini-Card when a Pin is Active */}
      {selectedSpot && (
        <div
          role="region"
          aria-label={`Detalle de ${selectedSpot.name}`}
          className="absolute bottom-4 left-4 right-4 sm:left-4 sm:right-auto sm:w-[385px] z-[500] rounded-2xl bg-[#111114]/95 backdrop-blur-xl border border-[#222227] p-4 transition-all"
        >
          <div className="flex items-start gap-3.5">
            <div className="relative w-20 aspect-[4/5] rounded-xl overflow-hidden bg-[#050507] border border-[#222227] shrink-0">
              <img
                src={selectedSpot.resolvedImage}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.endsWith('/images/grani-default.jpg')) {
                    target.src = '/images/grani-default.jpg';
                  }
                }}
                alt={selectedSpot.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#111114] to-transparent" />
              <span
                className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#050507]/90 border ${
                  selectedSpot.votes > 0 && selectedSpot.rank <= 3
                    ? 'text-[#FF2E5B] border-[#FF2E5B]/40'
                    : 'text-[#00D1FF] border-[#00D1FF]/40'
                }`}
              >
                {selectedSpot.votes > 0 ? `#${selectedSpot.rank}` : '0°'}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#86868B]">
                    <MapPin className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                    <span className="truncate">
                      {selectedSpot.municipality} · {selectedSpot.zone}
                    </span>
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
                {selectedSpot.recommendedFlavor}
              </p>

              <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#050507] border border-[#222227] text-xs font-mono font-semibold text-[#F5F5F7]">
                  <Star
                    className={`w-3 h-3 ${
                      selectedSpot.votes > 0
                        ? 'text-[#FF2E5B] fill-[#FF2E5B]'
                        : 'text-[#86868B]'
                    }`}
                    strokeWidth={1.5}
                  />
                  {selectedSpot.rating.toFixed(1)}
                  <span className="text-[10px] text-[#86868B] font-normal">
                    ({selectedSpot.votes})
                  </span>
                </span>

                <span className="inline-flex items-center gap-1 text-[11px] text-[#00D1FF]">
                  <BadgeCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{selectedSpot.verifiedPhotosCount} fotos</span>
                </span>
              </div>
            </div>
          </div>

          {/* Mini-card Actions: Cómo llegar + VOTA YA! */}
          <div className="mt-3.5 pt-3 border-t border-[#222227] grid grid-cols-2 gap-2">
            <a
              href={selectedSpot.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#18181D] hover:bg-[#222229] border border-[#222227] text-xs font-medium text-[#F5F5F7] transition-colors"
            >
              <Navigation
                className="w-3.5 h-3.5 text-[#86868B]"
                strokeWidth={1.5}
              />
              <span>Cómo llegar</span>
              <ExternalLink
                className="w-3 h-3 text-[#86868B]"
                strokeWidth={1.5}
              />
            </a>

            <button
              type="button"
              onClick={() => onRateSpot(selectedSpot.id)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#00D1FF] hover:bg-[#1AD6FF] text-xs font-extrabold text-[#050507] transition-colors"
            >
              <Camera className="w-3.5 h-3.5" strokeWidth={1.9} />
              <span>VOTA YA!</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
