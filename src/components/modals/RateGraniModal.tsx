'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  Camera,
  Check,
  Cherry,
  ChevronDown,
  Citrus,
  MapPin,
  Palette,
  Plus,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { RatingCreatedEvent } from '@/context/CeroPlatformContext';
import {
  GraniCategory,
  MUNICIPALITIES,
  RankedGraniLocation,
} from '@/data/locations';
import type { DrinkType } from '@/lib/db.types';
import {
  DRINK_TYPE_LABELS,
  GRANI_FLAVOR_PALETTE,
  MAX_REVIEW_COLORS,
  getFlavorSwatch,
} from '@/lib/gamification';
import { submitVerifiedRating } from '@/lib/spots-repository';
import {
  CompressedPhotoResult,
  validateAndCompressPhoto,
} from '@/lib/utils/image-compression';
import { SpotMetrics, SpotMunicipality } from '@/types/granizado';
import { GoogleMarkIcon } from './LoginModal';

interface RateGraniModalProps {
  isOpen: boolean;
  spots: RankedGraniLocation[];
  preselectedSpotId?: string;
  onOpenLoginModal: () => void;
  onRatingCreated?: (update: RatingCreatedEvent) => void;
  onClose: () => void;
}

const SPOT_MUNICIPALITIES = MUNICIPALITIES.filter(
  (m): m is SpotMunicipality => m !== 'Todos'
);

const DRINK_TYPE_OPTIONS: Array<{ value: DrinkType; label: string }> = [
  { value: 'sin_azucar', label: DRINK_TYPE_LABELS.sin_azucar },
  { value: 'sin_alcohol', label: DRINK_TYPE_LABELS.sin_alcohol },
  { value: 'con_alcohol', label: DRINK_TYPE_LABELS.con_alcohol },
];

const CRITERIA_LIST: Array<{ key: keyof SpotMetrics; label: string }> = [
  { key: 'presentacion', label: 'Presentación' },
  { key: 'sabor', label: 'Calidad de Sabor' },
  { key: 'licor', label: 'Licor' },
  { key: 'precio', label: 'Precio' },
  { key: 'atencion', label: 'Atención' },
];

interface StarRowProps {
  label: string;
  value: number;
  accentColor: string;
  disabled?: boolean;
  disabledHint?: string;
  onChange: (next: number) => void;
}

function TactileStarRow({
  label,
  value,
  accentColor,
  disabled = false,
  disabledHint,
  onChange,
}: StarRowProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const displayValue = disabled ? 0 : (hovered ?? value);

  return (
    <div
      aria-disabled={disabled}
      className={`flex items-center justify-between gap-2 py-2.5 px-3.5 transition-opacity ${
        disabled ? 'opacity-50 select-none bg-[#08080B]' : ''
      }`}
    >
      <div className="min-w-0">
        <span className="block text-[13px] font-medium text-[#F5F5F7]">
          {label}
        </span>
        {disabled && disabledHint && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#86868B]">
            <Ban className="w-3 h-3 text-[#86868B] shrink-0" strokeWidth={1.6} />
            <span>{disabledHint}</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div
          className={`flex items-center ${disabled ? 'pointer-events-none' : ''}`}
          onMouseLeave={() => setHovered(null)}
          role="radiogroup"
          aria-label={label}
        >
          {[1, 2, 3, 4, 5].map((starNumber) => {
            const active = !disabled && starNumber <= displayValue;
            return (
              <button
                key={starNumber}
                type="button"
                role="radio"
                disabled={disabled}
                aria-checked={!disabled && value === starNumber}
                aria-label={`${starNumber} de 5 en ${label}`}
                onMouseEnter={() => {
                  if (!disabled) setHovered(starNumber);
                }}
                onPointerDown={(e) => {
                  if (!disabled && e.pointerType === 'touch') {
                    onChange(starNumber);
                  }
                }}
                onClick={() => {
                  if (!disabled) onChange(starNumber);
                }}
                className="p-1.5 -mx-0.5 focus:outline-none active:scale-90 disabled:cursor-not-allowed transition-transform"
              >
                <Star
                  className="w-5 h-5 transition-colors duration-150"
                  strokeWidth={1.6}
                  style={{
                    color: active ? accentColor : '#30303A',
                    fill: active ? accentColor : 'transparent',
                  }}
                />
              </button>
            );
          })}
        </div>

        <span className="w-7 text-right font-mono text-xs text-[#86868B] tabular-nums">
          {disabled ? 'N/A' : value > 0 ? value : '—'}
        </span>
      </div>
    </div>
  );
}

export function RateGraniModal({
  isOpen,
  spots,
  preselectedSpotId,
  onOpenLoginModal,
  onRatingCreated,
  onClose,
}: RateGraniModalProps) {
  const { user } = useAuth();

  // Location picker state
  const [isPickerExpanded, setIsPickerExpanded] = useState(!preselectedSpotId);
  const [isSuggestingNew, setIsSuggestingNew] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [spotId, setSpotId] = useState<string>(spots[0]?.id ?? '');

  // New location fields
  const [newSpotName, setNewSpotName] = useState('');
  const [newSpotMunicipality, setNewSpotMunicipality] =
    useState<SpotMunicipality>('Medellín');
  const [newSpotAddress, setNewSpotAddress] = useState('');

  // Step 1: Category ('dulce' | 'michelado') + Drink Type + Colors (1..3, visual-only)
  const [category, setCategory] = useState<GraniCategory | null>(null);
  const [drinkType, setDrinkType] = useState<DrinkType | null>(null);
  const [flavorColors, setFlavorColors] = useState<string[]>([]);

  // Step 2: 5 Tactile Star Ratings
  const [metrics, setMetrics] = useState<SpotMetrics>({
    presentacion: 0,
    sabor: 0,
    licor: 0,
    precio: 0,
    atencion: 0,
  });

  // Step 3: Real Photo
  const [compressedPhoto, setCompressedPhoto] =
    useState<CompressedPhotoResult | null>(null);
  const [originalFileName, setOriginalFileName] = useState<string>('');
  const [isCompressing, setIsCompressing] = useState<boolean>(false);

  // Step 4: Optional short comment (max 140 chars)
  const [comment, setComment] = useState<string>('');

  // Status
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedSpotName, setSubmittedSpotName] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (!isOpen) return;
    if (preselectedSpotId) {
      setSpotId(preselectedSpotId);
      setIsSuggestingNew(false);
      setIsPickerExpanded(false);
    } else {
      setIsPickerExpanded(true);
      setSpotId((current) => current || spots[0]?.id || '');
    }
  }, [preselectedSpotId, isOpen, spots]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const matchingSpots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return spots;
    return spots.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.municipality.toLowerCase().includes(q) ||
        loc.zone.toLowerCase().includes(q)
    );
  }, [searchQuery, spots]);

  if (!isOpen) return null;

  const selectedSpot = spots.find((s) => s.id === spotId) ?? spots[0];
  const starAccent = category === 'dulce' ? '#FF2E5B' : '#00D1FF';
  const isNonAlcoholic = drinkType === 'sin_alcohol';
  const isColorLimitReached = flavorColors.length >= MAX_REVIEW_COLORS;

  const handleDrinkTypeSelect = (nextType: DrinkType) => {
    setErrorMessage(null);
    setDrinkType(nextType);
    if (nextType === 'sin_alcohol') {
      setMetrics((prev) => ({ ...prev, licor: 0 }));
    }
  };

  const handleToggleFlavorColor = (colorId: string) => {
    setErrorMessage(null);
    setFlavorColors((prev) => {
      if (prev.includes(colorId)) {
        return prev.filter((id) => id !== colorId);
      }
      if (prev.length >= MAX_REVIEW_COLORS) {
        return prev;
      }
      return [...prev, colorId];
    });
  };

  const handleMetricChange = (key: keyof SpotMetrics, val: number) => {
    if (key === 'licor' && isNonAlcoholic) return;
    setErrorMessage(null);
    setMetrics((prev) => ({ ...prev, [key]: val }));
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setIsCompressing(true);

    try {
      const result = await validateAndCompressPhoto(file);
      setCompressedPhoto(result);
      setOriginalFileName(file.name);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'No pudimos procesar esa foto. Intenta con otra imagen.'
      );
    } finally {
      setIsCompressing(false);
      e.target.value = '';
    }
  };

  const resetAndClose = () => {
    setSubmittedSpotName(null);
    setErrorMessage(null);
    setCategory(null);
    setDrinkType(null);
    setFlavorColors([]);
    setMetrics({
      presentacion: 0,
      sabor: 0,
      licor: 0,
      precio: 0,
      atencion: 0,
    });
    setCompressedPhoto(null);
    setOriginalFileName('');
    setComment('');
    setSearchQuery('');
    setIsSuggestingNew(false);
    setNewSpotName('');
    setNewSpotAddress('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (isSuggestingNew && !newSpotName.trim()) {
      setErrorMessage('Escribe el nombre del local.');
      return;
    }

    if (!category) {
      setErrorMessage('Elige si probaste un granizado Dulce o Michelado.');
      return;
    }

    if (!drinkType) {
      setErrorMessage(
        'Elige qué tipo probaste (Sin azúcar, Sin alcohol o Con alcohol).'
      );
      return;
    }

    if (flavorColors.length === 0) {
      setErrorMessage(
        `Elige al menos 1 color de tu granizado (máximo ${MAX_REVIEW_COLORS}).`
      );
      return;
    }

    const missingCriterion = CRITERIA_LIST.find((c) => {
      if (c.key === 'licor' && drinkType === 'sin_alcohol') return false;
      return metrics[c.key] === 0;
    });

    if (missingCriterion) {
      setErrorMessage(`Falta calificar ${missingCriterion.label}.`);
      return;
    }

    if (!compressedPhoto) {
      setErrorMessage('Sube una foto real de tu granizado para publicar.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const targetSpotName = isSuggestingNew
      ? newSpotName.trim()
      : selectedSpot.name;
    const targetMunicipality = isSuggestingNew
      ? newSpotMunicipality
      : selectedSpot.municipality;
    const suggestedPayload = isSuggestingNew
      ? {
          name: newSpotName.trim(),
          municipality: newSpotMunicipality,
          address: newSpotAddress.trim() || 'Por confirmar',
        }
      : undefined;

    const normalizedMetrics: SpotMetrics = {
      ...metrics,
      licor: drinkType === 'sin_alcohol' ? 0 : metrics.licor,
    };

    const selectedColors = flavorColors.slice(0, MAX_REVIEW_COLORS);

    try {
      const result = await submitVerifiedRating({
        spotId: isSuggestingNew ? 'new-suggestion' : selectedSpot.id,
        spotName: targetSpotName,
        municipality: targetMunicipality,
        category,
        drinkType,
        flavorColors: selectedColors,
        suggestedSpot: suggestedPayload,
        metrics: normalizedMetrics,
        comment: comment.trim(),
        photoDataUrl: compressedPhoto.dataUrl,
        compressedPhotoBlob: compressedPhoto.blob,
        originalFileName,
        userId: user.id,
        userEmail: user.email,
        authorName: user.name,
      });

      if (result.ok) {
        if (onRatingCreated) {
          onRatingCreated({
            spotId: result.resolvedSpotId,
            isNewSuggestion: isSuggestingNew,
            suggestedSpot: suggestedPayload,
            category,
            drinkType,
            flavorColors: selectedColors,
            metrics: normalizedMetrics,
            photoPreviewUrl: compressedPhoto.dataUrl,
          });
        }
        setSubmittedSpotName(targetSpotName);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'No se pudo guardar tu voto.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#050507]/85 backdrop-blur-md"
    >
      <div className="w-full sm:max-w-md max-h-[92svh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#111114] border border-[#222227] p-5 sm:p-6">
        {/* Clean Minimal Header */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#222227]">
          <h3
            id="rate-modal-title"
            className="text-lg font-extrabold tracking-tight text-[#F5F5F7]"
          >
            VOTA YA!
          </h3>

          <button
            type="button"
            onClick={resetAndClose}
            className="p-1.5 rounded-full bg-[#18181D] border border-[#222227] text-[#86868B] hover:text-[#F5F5F7] transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Auth Gate (Google Exclusive) */}
        {!user ? (
          <div className="py-6 space-y-4">
            <div>
              <p className="text-sm font-medium text-[#F5F5F7]">
                Inicia sesión con Google para votar
              </p>
              <p className="mt-1 text-xs text-[#86868B] leading-relaxed">
                Así evitamos votos repetidos y mantenemos el ranking 100% real.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLoginModal();
              }}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-[#F5F5F7] hover:bg-white text-[#050507] text-sm font-semibold tracking-tight transition-colors"
            >
              <GoogleMarkIcon className="w-4 h-4 shrink-0" />
              <span>Continuar con Google</span>
            </button>
          </div>
        ) : submittedSpotName ? (
          /* Clean Confirmation */
          <div className="py-8 text-center space-y-4">
            <div className="w-11 h-11 rounded-full bg-[#00D1FF]/12 border border-[#00D1FF]/40 flex items-center justify-center mx-auto text-[#00D1FF]">
              <Check className="w-5 h-5" strokeWidth={2} />
            </div>
            <div>
              <h4 className="text-base font-semibold text-[#F5F5F7]">
                Voto publicado
              </h4>
              <p className="mt-1 text-xs text-[#86868B]">
                Tu calificación en{' '}
                <span className="text-[#F5F5F7] font-medium">
                  {submittedSpotName}
                </span>{' '}
                ya suma en el ranking y desbloqueó tus colores en el perfil.
              </p>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="w-full py-3 rounded-xl bg-[#F5F5F7] text-[#050507] text-xs font-semibold"
            >
              Listo
            </button>
          </div>
        ) : (
          /* Tactile Voting Flow */
          <form onSubmit={handleSubmit} className="mt-4 space-y-5">
            {/* Compact Location Bar */}
            <div>
              {!isPickerExpanded && !isSuggestingNew && selectedSpot ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#0A0A0D] border border-[#222227]">
                  <div className="flex items-center gap-2 min-w-0">
                    <MapPin
                      className="w-3.5 h-3.5 text-[#00D1FF] shrink-0"
                      strokeWidth={1.6}
                    />
                    <div className="truncate">
                      <span className="text-xs font-medium text-[#F5F5F7]">
                        {selectedSpot.name}
                      </span>
                      <span className="text-xs text-[#86868B] ml-1.5">
                        · {selectedSpot.municipality}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPickerExpanded(true)}
                    className="inline-flex items-center gap-1 text-xs text-[#86868B] hover:text-[#F5F5F7] shrink-0 ml-2"
                  >
                    <span>Cambiar</span>
                    <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#86868B]">
                      {isSuggestingNew
                        ? 'Agregar local nuevo'
                        : '¿Dónde lo probaste?'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsSuggestingNew((p) => !p)}
                      className="inline-flex items-center gap-1 text-xs text-[#00D1FF] hover:underline"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
                      <span>
                        {isSuggestingNew
                          ? 'Elegir de la lista'
                          : 'Agregar local nuevo'}
                      </span>
                    </button>
                  </div>

                  {isSuggestingNew ? (
                    <div className="space-y-2 p-3 rounded-xl bg-[#0A0A0D] border border-[#222227]">
                      <input
                        type="text"
                        required
                        value={newSpotName}
                        onChange={(e) => setNewSpotName(e.target.value)}
                        placeholder="Nombre del local (quedará disponible para todos)"
                        className="w-full px-3 py-2 rounded-lg bg-[#111114] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={newSpotMunicipality}
                          onChange={(e) =>
                            setNewSpotMunicipality(
                              e.target.value as SpotMunicipality
                            )
                          }
                          className="w-full px-2.5 py-2 rounded-lg bg-[#111114] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7]"
                        >
                          {SPOT_MUNICIPALITIES.map((mun) => (
                            <option key={mun} value={mun}>
                              {mun}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={newSpotAddress}
                          onChange={(e) => setNewSpotAddress(e.target.value)}
                          placeholder="Barrio / dirección"
                          className="w-full px-3 py-2 rounded-lg bg-[#111114] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="relative">
                        <Search
                          className="w-3.5 h-3.5 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2"
                          strokeWidth={1.5}
                        />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Buscar local o municipio..."
                          className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0A0A0D] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7]"
                        />
                      </div>
                      <div className="max-h-36 overflow-y-auto rounded-xl bg-[#0A0A0D] border border-[#222227] divide-y divide-[#1A1A20]">
                        {matchingSpots.length === 0 ? (
                          <div className="px-3 py-3 text-center space-y-1.5">
                            <p className="text-xs text-[#86868B]">
                              No encontramos ese local.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setNewSpotName(searchQuery.trim());
                                setIsSuggestingNew(true);
                              }}
                              className="text-xs font-semibold text-[#00D1FF] hover:underline"
                            >
                              + Agregar &ldquo;
                              {searchQuery.trim() || 'nuevo local'}&rdquo;
                            </button>
                          </div>
                        ) : (
                          matchingSpots.map((spot) => {
                            const isSelected = spot.id === spotId;
                            return (
                              <button
                                key={spot.id}
                                type="button"
                                onClick={() => {
                                  setSpotId(spot.id);
                                  setIsPickerExpanded(false);
                                }}
                                className={`w-full px-3 py-2 text-left flex items-center justify-between text-xs transition-colors ${
                                  isSelected
                                    ? 'bg-[#18181F] text-[#F5F5F7]'
                                    : 'text-[#86868B] hover:bg-[#141419] hover:text-[#F5F5F7]'
                                }`}
                              >
                                <span className="font-medium text-[#F5F5F7] truncate pr-2">
                                  {spot.name}
                                </span>
                                <span className="text-[11px] text-[#86868B] shrink-0">
                                  {spot.municipality}
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* PASO 1: ¿Qué probaste? (Dulce vs Michelado) */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#86868B]">
                ¿Qué probaste?
              </span>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setCategory('dulce');
                    setErrorMessage(null);
                  }}
                  className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl border text-sm font-semibold tracking-tight transition-all active:scale-[0.98] ${
                    category === 'dulce'
                      ? 'bg-[#FF2E5B]/12 border-[#FF2E5B] text-[#F5F5F7]'
                      : 'bg-[#0A0A0D] border-[#222227] text-[#86868B] hover:text-[#F5F5F7] hover:border-[#32323A]'
                  }`}
                >
                  <Cherry
                    className={`w-4 h-4 ${
                      category === 'dulce'
                        ? 'text-[#FF2E5B]'
                        : 'text-[#86868B]'
                    }`}
                    strokeWidth={1.75}
                  />
                  <span>Dulce</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCategory('michelado');
                    setErrorMessage(null);
                  }}
                  className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl border text-sm font-semibold tracking-tight transition-all active:scale-[0.98] ${
                    category === 'michelado'
                      ? 'bg-[#00D1FF]/12 border-[#00D1FF] text-[#F5F5F7]'
                      : 'bg-[#0A0A0D] border-[#222227] text-[#86868B] hover:text-[#F5F5F7] hover:border-[#32323A]'
                  }`}
                >
                  <Citrus
                    className={`w-4 h-4 ${
                      category === 'michelado'
                        ? 'text-[#00D1FF]'
                        : 'text-[#86868B]'
                    }`}
                    strokeWidth={1.75}
                  />
                  <span>Michelado</span>
                </button>
              </div>
            </div>

            {/* PASO 1B: ¿Qué tipo probaste? (Sin azúcar / Sin alcohol / Con alcohol) */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#86868B]">
                ¿Qué tipo probaste?
              </span>

              <div className="grid grid-cols-3 gap-2">
                {DRINK_TYPE_OPTIONS.map((opt) => {
                  const active = drinkType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleDrinkTypeSelect(opt.value)}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-semibold tracking-tight transition-all active:scale-[0.98] ${
                        active
                          ? 'bg-[#F5F5F7] border-[#F5F5F7] text-[#050507]'
                          : 'bg-[#0A0A0D] border-[#222227] text-[#86868B] hover:text-[#F5F5F7] hover:border-[#32323A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PASO 1C: Selector visual de colores (20 tonos, sin nombres de sabor, máx. 3) */}
            <div className="p-3.5 rounded-2xl bg-[#0A0A0D] border border-[#222227] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F5F7]">
                  <Palette
                    className="w-3.5 h-3.5 text-[#00D1FF]"
                    strokeWidth={1.7}
                  />
                  <span>Color de tu granizado</span>
                </span>

                <div className="inline-flex items-center gap-2">
                  {flavorColors.length > 0 && (
                    <span className="inline-flex items-center -space-x-1">
                      {flavorColors.map((cid) => {
                        const sw = getFlavorSwatch(cid);
                        if (!sw) return null;
                        return (
                          <span
                            key={cid}
                            className="w-3.5 h-3.5 rounded-full border border-[#0A0A0D]"
                            style={{ backgroundColor: sw.topHex }}
                          />
                        );
                      })}
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold tabular-nums border ${
                      isColorLimitReached
                        ? 'bg-[#00D1FF]/15 border-[#00D1FF]/50 text-[#00D1FF]'
                        : 'bg-[#121218] border-[#22222C] text-[#86868B]'
                    }`}
                  >
                    {flavorColors.length}/{MAX_REVIEW_COLORS}
                  </span>
                </div>
              </div>

              <div
                role="group"
                aria-label="Selector de colores del granizado"
                className="grid grid-cols-5 gap-2.5"
              >
                {GRANI_FLAVOR_PALETTE.map((swatch, index) => {
                  const isSelected = flavorColors.includes(swatch.id);
                  const isBlocked = !isSelected && isColorLimitReached;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      disabled={isBlocked}
                      aria-pressed={isSelected}
                      aria-label={`Color ${index + 1}`}
                      onClick={() => handleToggleFlavorColor(swatch.id)}
                      className={`group flex items-center justify-center p-2 rounded-xl border transition-all ${
                        isSelected
                          ? 'bg-[#171722] border-[#F5F5F7]/75 active:scale-95'
                          : isBlocked
                            ? 'bg-[#08080B] border-[#16161D] opacity-25 cursor-not-allowed'
                            : 'bg-[#0D0D13] border-[#1D1D26] hover:border-[#343444] active:scale-95'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${
                          isSelected
                            ? 'scale-105 ring-2 ring-[#F5F5F7] ring-offset-2 ring-offset-[#171722]'
                            : isBlocked
                              ? ''
                              : 'group-hover:scale-105'
                        }`}
                        style={{
                          background: `linear-gradient(155deg, ${swatch.topHex} 0%, ${swatch.midHex} 55%, ${swatch.bottomHex} 100%)`,
                        }}
                      >
                        {isSelected && (
                          <Check
                            className={`w-3.5 h-3.5 ${
                              swatch.isLight
                                ? 'text-[#050507]'
                                : 'text-[#F5F5F7]'
                            }`}
                            strokeWidth={2.6}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PASO 2: Calificación por estrellas */}
            <div className="rounded-2xl bg-[#0A0A0D] border border-[#222227] divide-y divide-[#1A1A20] overflow-hidden">
              {CRITERIA_LIST.map((item) => {
                const isLiquorRow = item.key === 'licor';
                return (
                  <TactileStarRow
                    key={item.key}
                    label={item.label}
                    value={metrics[item.key]}
                    accentColor={starAccent}
                    disabled={isLiquorRow && isNonAlcoholic}
                    disabledHint={
                      isLiquorRow && isNonAlcoholic
                        ? 'No aplica para bebidas sin alcohol'
                        : undefined
                    }
                    onChange={(val) => handleMetricChange(item.key, val)}
                  />
                );
              })}
            </div>

            {/* PASO 3: Subir tu foto real */}
            <div>
              <label className="group block cursor-pointer">
                {isCompressing ? (
                  <div className="w-full py-4 px-4 rounded-2xl bg-[#0A0A0D] border border-[#222227] flex items-center justify-center gap-2.5 text-xs text-[#86868B]">
                    <span className="w-4 h-4 rounded-full border-2 border-[#00D1FF] border-t-transparent animate-spin" />
                    <span>Procesando foto...</span>
                  </div>
                ) : compressedPhoto ? (
                  <div className="flex items-center justify-between p-2.5 pr-4 rounded-2xl bg-[#0A0A0D] border border-[#222227] hover:border-[#32323A] transition-colors">
                    <div className="flex items-center gap-3">
                      <img
                        src={compressedPhoto.previewUrl}
                        alt="Tu foto"
                        className="w-12 h-12 rounded-xl object-cover border border-[#222227]"
                      />
                      <div className="text-left">
                        <p className="text-xs font-medium text-[#F5F5F7]">
                          Foto real cargada
                        </p>
                        <p className="text-[11px] text-[#86868B]">
                          Toca para cambiarla
                        </p>
                      </div>
                    </div>
                    <Camera
                      className="w-4 h-4 text-[#00D1FF]"
                      strokeWidth={1.6}
                    />
                  </div>
                ) : (
                  <div className="w-full py-3.5 px-4 rounded-2xl bg-[#18181E] hover:bg-[#1F1F27] active:scale-[0.99] border border-[#2A2A33] flex items-center justify-center gap-2.5 transition-all">
                    <Camera
                      className="w-4 h-4 text-[#00D1FF]"
                      strokeWidth={1.75}
                    />
                    <span className="text-sm font-medium text-[#F5F5F7]">
                      Subir foto real
                    </span>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
            </div>

            {/* PASO 4: Comentario opcional (máx. 140 caracteres) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="short-comment"
                  className="text-xs text-[#86868B]"
                >
                  Comentario (opcional)
                </label>
                <span
                  className={`text-[11px] font-mono tabular-nums ${
                    comment.length >= 130
                      ? 'text-[#FF2E5B]'
                      : 'text-[#86868B]/70'
                  }`}
                >
                  {comment.length}/140
                </span>
              </div>
              <textarea
                id="short-comment"
                rows={2}
                maxLength={140}
                value={comment}
                onChange={(e) => setComment(e.target.value.slice(0, 140))}
                placeholder="¿Qué tal estuvo tu granizado?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0D] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7] placeholder:text-[#86868B]/50 resize-none"
              />
            </div>

            {errorMessage && (
              <p className="text-xs text-[#FF2E5B] px-1">{errorMessage}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || isCompressing}
              className="w-full py-3.5 rounded-2xl bg-[#00D1FF] hover:bg-[#1AD6FF] active:scale-[0.99] disabled:opacity-50 text-[#050507] text-sm font-semibold tracking-tight transition-all"
            >
              {isSubmitting ? 'Publicando...' : 'Publicar voto'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
