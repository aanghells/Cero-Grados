'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  Lock,
  Mail,
  PlusCircle,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { GRANIZADO_LOCATIONS, MUNICIPALITIES } from '@/data/locations';
import { submitVerifiedRating } from '@/lib/repositories/spots-repository';
import {
  CompressedPhotoResult,
  validateAndCompressPhoto,
} from '@/lib/utils/image-compression';
import { SpotMunicipality } from '@/types/granizado';
import { GoogleMarkIcon } from './LoginModal';

interface RateGraniModalProps {
  isOpen: boolean;
  preselectedSpotId?: string;
  onClose: () => void;
}

const SPOT_MUNICIPALITIES = MUNICIPALITIES.filter(
  (m): m is SpotMunicipality => m !== 'Todos'
);

export function RateGraniModal({
  isOpen,
  preselectedSpotId,
  onClose,
}: RateGraniModalProps) {
  const { user, signInWithGoogle, signInWithEmail, isLoading: authLoading } =
    useAuth();

  // Inline 1-step Auth Gate state
  const [quickEmail, setQuickEmail] = useState('');
  const [quickPassword, setQuickPassword] = useState('');
  const [showEmailFields, setShowEmailFields] = useState(false);

  // Spot selection & search
  const [isSuggestingNew, setIsSuggestingNew] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [spotId, setSpotId] = useState<string>(GRANIZADO_LOCATIONS[0].id);

  // Suggested new spot inputs
  const [newSpotName, setNewSpotName] = useState('');
  const [newSpotMunicipality, setNewSpotMunicipality] =
    useState<SpotMunicipality>('Medellín');
  const [newSpotAddress, setNewSpotAddress] = useState('');

  // Metrics (1.0 to 5.0)
  const [liquorLevel, setLiquorLevel] = useState<number>(4.6);
  const [iceTexture, setIceTexture] = useState<number>(4.8);
  const [valueForMoney, setValueForMoney] = useState<number>(4.6);

  // Comment (max 240 chars) & Compressed Photo
  const [comment, setComment] = useState<string>('');
  const [compressedPhoto, setCompressedPhoto] =
    useState<CompressedPhotoResult | null>(null);
  const [originalFileName, setOriginalFileName] = useState<string>('');
  const [isCompressing, setIsCompressing] = useState<boolean>(false);

  // Submission status
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    verificationId: string;
    compressedSizeKb: number;
    spotName: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedSpotId) {
      setSpotId(preselectedSpotId);
      setIsSuggestingNew(false);
    }
  }, [preselectedSpotId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (compressedPhoto?.previewUrl) {
        URL.revokeObjectURL(compressedPhoto.previewUrl);
      }
    };
  }, [compressedPhoto]);

  const matchingSpots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return GRANIZADO_LOCATIONS;
    return GRANIZADO_LOCATIONS.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.municipality.toLowerCase().includes(q) ||
        loc.neighborhood.toLowerCase().includes(q) ||
        loc.address.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  if (!isOpen) return null;

  const selectedSpot =
    GRANIZADO_LOCATIONS.find((s) => s.id === spotId) ?? GRANIZADO_LOCATIONS[0];

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setIsCompressing(true);

    try {
      const result = await validateAndCompressPhoto(file);
      if (compressedPhoto?.previewUrl) {
        URL.revokeObjectURL(compressedPhoto.previewUrl);
      }
      setCompressedPhoto(result);
      setOriginalFileName(file.name);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'No fue posible validar ni comprimir la fotografía.'
      );
    } finally {
      setIsCompressing(false);
      e.target.value = '';
    }
  };

  const resetAndClose = () => {
    setReceipt(null);
    setErrorMessage(null);
    if (compressedPhoto?.previewUrl) {
      URL.revokeObjectURL(compressedPhoto.previewUrl);
    }
    setCompressedPhoto(null);
    setOriginalFileName('');
    setComment('');
    setSearchQuery('');
    setIsSuggestingNew(false);
    setNewSpotName('');
    setNewSpotAddress('');
    onClose();
  };

  const handleInlineEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!quickPassword || quickPassword.length < 6) {
      setErrorMessage('Ingresa una contraseña de al menos 6 caracteres.');
      return;
    }
    try {
      await signInWithEmail(quickEmail, quickPassword);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'No se pudo autenticar.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setErrorMessage('Inicia sesión para respaldar tu calificación.');
      return;
    }

    if (isSuggestingNew && !newSpotName.trim()) {
      setErrorMessage('Escribe el nombre del nuevo local sugerido.');
      return;
    }

    if (!compressedPhoto) {
      setErrorMessage(
        'La fotografía 100% real es obligatoria para registrar un voto verificado.'
      );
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

    try {
      const result = await submitVerifiedRating({
        spotId: isSuggestingNew ? 'new-suggestion' : selectedSpot.id,
        spotName: targetSpotName,
        municipality: targetMunicipality,
        suggestedSpot: isSuggestingNew
          ? {
              name: newSpotName.trim(),
              municipality: newSpotMunicipality,
              address: newSpotAddress.trim() || 'Dirección pendiente de validación',
            }
          : undefined,
        metrics: {
          liquorLevel,
          iceTexture,
          valueForMoney,
        },
        comment: comment.trim(),
        compressedPhotoBlob: compressedPhoto.blob,
        originalFileName,
        cognitoUserSub: user.sub,
        userEmail: user.email,
      });

      if (result.ok) {
        setReceipt({
          verificationId: result.verificationId,
          compressedSizeKb: result.compressedSizeKb,
          spotName: targetSpotName,
        });
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'No se pudo enviar la reseña.'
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
      <div className="w-full sm:max-w-lg max-h-[92svh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-7">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#222227]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[#00D1FF] mb-1">
              <BadgeCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Protocolo Cero Reseñas Falsas</span>
            </div>
            <h3
              id="rate-modal-title"
              className="text-xl font-semibold tracking-tight text-[#F5F5F7]"
            >
              Calificar Grani Grani
            </h3>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            className="p-2 rounded-full bg-[#050507] border border-[#222227] text-[#86868B] hover:text-[#F5F5F7] transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* STEP A: ONE-STEP AUTHENTICATION GATE WHEN LOGGED OUT */}
        {!user ? (
          <div className="py-6 space-y-5">
            <div className="p-4 rounded-2xl bg-[#050507] border border-[#222227]">
              <p className="text-sm font-medium text-[#F5F5F7]">
                Autentícate en un solo paso antes de calificar
              </p>
              <p className="mt-1 text-xs text-[#86868B] leading-relaxed">
                Para garantizar transparencia en el Valle de Aburrá, cada
                fotografía verificada queda asociada a una cuenta real.
              </p>
            </div>

            <button
              type="button"
              disabled={authLoading}
              onClick={async () => {
                setErrorMessage(null);
                await signInWithGoogle();
              }}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-[#F5F5F7] hover:bg-white disabled:opacity-50 text-[#050507] text-sm font-semibold tracking-tight transition-colors"
            >
              <span className="p-1 rounded-full bg-[#050507]">
                <GoogleMarkIcon />
              </span>
              <span>Continuar con Google</span>
            </button>

            {!showEmailFields ? (
              <button
                type="button"
                onClick={() => setShowEmailFields(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#18181D] hover:bg-[#222229] border border-[#222227] text-xs font-medium text-[#F5F5F7] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#86868B]" strokeWidth={1.5} />
                <span>Continuar con correo electrónico</span>
              </button>
            ) : (
              <form
                onSubmit={handleInlineEmailAuth}
                className="space-y-3 pt-2 border-t border-[#222227]"
              >
                <input
                  type="email"
                  required
                  value={quickEmail}
                  onChange={(e) => setQuickEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050507] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={quickPassword}
                  onChange={(e) => setQuickPassword(e.target.value)}
                  placeholder="Contraseña (mín. 6 caracteres)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050507] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7]"
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 rounded-xl bg-[#00D1FF] text-[#050507] text-xs font-semibold"
                >
                  {authLoading ? 'Verificando...' : 'Acceder y continuar'}
                </button>
              </form>
            )}

            {errorMessage && (
              <p className="text-xs text-[#FF2E5B] bg-[#FF2E5B]/10 border border-[#FF2E5B]/30 rounded-xl px-3.5 py-2">
                {errorMessage}
              </p>
            )}

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#86868B]">
              <Lock className="w-3 h-3" strokeWidth={1.5} />
              <span>AWS Cognito Identity · Sesión cifrada</span>
            </p>
          </div>
        ) : receipt ? (
          /* STEP C: SUBMISSION RECEIPT */
          <div className="py-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#00D1FF]/10 border border-[#00D1FF]/35 flex items-center justify-center mx-auto text-[#00D1FF]">
              <CheckCircle2 className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <h4 className="text-lg font-semibold tracking-tight text-[#F5F5F7]">
              Evidencia verificada y comprimida
            </h4>
            <p className="text-xs sm:text-sm text-[#86868B] max-w-sm mx-auto leading-relaxed">
              Tu reseña para{' '}
              <span className="text-[#F5F5F7] font-medium">
                {receipt.spotName}
              </span>{' '}
              quedó lista para sincronizarse con S3 ({receipt.compressedSizeKb}{' '}
              KB WebP).
            </p>
            <div className="inline-block px-3.5 py-1.5 rounded-full bg-[#050507] border border-[#222227] font-mono text-xs text-[#00D1FF]">
              ID: {receipt.verificationId}
            </div>
            <div className="pt-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-3 rounded-xl bg-[#F5F5F7] text-[#050507] text-xs font-semibold"
              >
                Volver al Directorio
              </button>
            </div>
          </div>
        ) : (
          /* STEP B: AUTHENTICATED RATING FORM */
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {/* Active Authenticated User Pill */}
            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#050507] border border-[#222227] text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-full bg-[#00D1FF]/15 border border-[#00D1FF]/40 text-[#00D1FF] font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                  {user.initials}
                </span>
                <span className="text-[#F5F5F7] font-medium truncate">
                  {user.name}
                </span>
                <span className="text-[#86868B] truncate hidden sm:inline">
                  ({user.email})
                </span>
              </div>
              <span className="text-[10px] font-mono text-[#00D1FF] shrink-0">
                VERIFICADO
              </span>
            </div>

            {/* Spot Search Selector + Suggest New Spot Toggle */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#86868B]">
                  {isSuggestingNew
                    ? 'Sugerir un local nuevo'
                    : 'Selecciona o busca el local'}
                </label>

                <button
                  type="button"
                  onClick={() => setIsSuggestingNew((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#00D1FF] hover:underline"
                >
                  <PlusCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>
                    {isSuggestingNew
                      ? 'Elegir local existente'
                      : 'Sugerir un local nuevo'}
                  </span>
                </button>
              </div>

              {isSuggestingNew ? (
                <div className="p-3.5 rounded-2xl bg-[#050507] border border-[#222227] space-y-3">
                  <input
                    type="text"
                    required
                    value={newSpotName}
                    onChange={(e) => setNewSpotName(e.target.value)}
                    placeholder="Nombre del local (ej. Granizados El Parque)"
                    className="w-full px-3 py-2 rounded-xl bg-[#111114] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7]"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      value={newSpotMunicipality}
                      onChange={(e) =>
                        setNewSpotMunicipality(
                          e.target.value as SpotMunicipality
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#111114] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7]"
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
                      placeholder="Barrio o dirección aproximada"
                      className="w-full px-3 py-2 rounded-xl bg-[#111114] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7]"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Search input */}
                  <div className="relative">
                    <Search
                      className="w-3.5 h-3.5 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2"
                      strokeWidth={1.5}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por nombre, barrio o municipio..."
                      className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#050507] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7] placeholder:text-[#86868B]/60"
                    />
                  </div>

                  {/* Filtered Selectable List */}
                  <div className="max-h-36 overflow-y-auto rounded-xl bg-[#050507] border border-[#222227] divide-y divide-[#222227]/60">
                    {matchingSpots.length > 0 ? (
                      matchingSpots.map((spot) => {
                        const isSelected = spot.id === spotId;
                        return (
                          <button
                            key={spot.id}
                            type="button"
                            onClick={() => setSpotId(spot.id)}
                            className={`w-full px-3.5 py-2 text-left flex items-center justify-between text-xs transition-colors ${
                              isSelected
                                ? 'bg-[#00D1FF]/12 text-[#F5F5F7]'
                                : 'text-[#86868B] hover:bg-[#111114] hover:text-[#F5F5F7]'
                            }`}
                          >
                            <span className="truncate pr-2">
                              <span className="font-mono text-[#00D1FF] mr-2">
                                #{spot.rank}
                              </span>
                              <span className="font-medium text-[#F5F5F7]">
                                {spot.name}
                              </span>
                            </span>
                            <span className="text-[11px] text-[#86868B] shrink-0">
                              {spot.municipality}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-3 text-center text-xs text-[#86868B]">
                        No encontramos ese local.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setNewSpotName(searchQuery);
                            setIsSuggestingNew(true);
                          }}
                          className="text-[#00D1FF] underline"
                        >
                          Sugerirlo aquí
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mandatory Real Photo Upload + Client Validation & Browser Compression */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#86868B]">
                  Foto 100% Real (JPG, PNG o WebP · Obligatoria)
                </span>
                {compressedPhoto && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#00D1FF]">
                    <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                    {compressedPhoto.originalSizeKb}KB →{' '}
                    {compressedPhoto.compressedSizeKb}KB WebP
                  </span>
                )}
              </div>

              <label className="group relative flex flex-col items-center justify-center w-full h-44 rounded-2xl bg-[#050507] border border-dashed border-[#222227] hover:border-[#00D1FF]/60 cursor-pointer overflow-hidden transition-colors">
                {isCompressing ? (
                  <div className="flex flex-col items-center text-center px-4">
                    <span className="w-5 h-5 rounded-full border-2 border-[#00D1FF] border-t-transparent animate-spin mb-2" />
                    <span className="text-xs text-[#F5F5F7]">
                      Validando y comprimiendo para AWS S3...
                    </span>
                  </div>
                ) : compressedPhoto ? (
                  <>
                    <img
                      src={compressedPhoto.previewUrl}
                      alt="Vista previa comprimida"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#111114] via-[#111114]/50 to-transparent flex items-end justify-between px-3.5 pb-2.5">
                      <span className="text-[11px] font-mono text-[#F5F5F7]">
                        {compressedPhoto.width}×{compressedPhoto.height}px · Lista
                        para S3
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#00D1FF] font-medium">
                        <Camera className="w-3 h-3" strokeWidth={1.5} />
                        Cambiar
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center text-center px-4">
                    <Upload
                      className="w-5 h-5 text-[#00D1FF] mb-2"
                      strokeWidth={1.5}
                    />
                    <span className="text-xs font-medium text-[#F5F5F7]">
                      Tomar foto real o elegir archivo
                    </span>
                    <span className="mt-1 text-[11px] text-[#86868B]">
                      Compresión automática WebP en cliente · Mín. 240×240px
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

            {/* 3 Interactive Metric Sliders (1 to 5) */}
            <div className="space-y-3.5 p-4 rounded-2xl bg-[#050507] border border-[#222227]">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#86868B]">Nivel de Licor</span>
                  <span className="font-mono text-[#FF2E5B] font-semibold">
                    {liquorLevel.toFixed(1)} / 5.0
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={0.1}
                  value={liquorLevel}
                  onChange={(e) => setLiquorLevel(parseFloat(e.target.value))}
                  className="w-full accent-[#FF2E5B] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#86868B]">Textura del Hielo</span>
                  <span className="font-mono text-[#00D1FF] font-semibold">
                    {iceTexture.toFixed(1)} / 5.0
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={0.1}
                  value={iceTexture}
                  onChange={(e) => setIceTexture(parseFloat(e.target.value))}
                  className="w-full accent-[#00D1FF] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#86868B]">Precio / Calidad</span>
                  <span className="font-mono text-[#F5F5F7] font-semibold">
                    {valueForMoney.toFixed(1)} / 5.0
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={0.1}
                  value={valueForMoney}
                  onChange={(e) => setValueForMoney(parseFloat(e.target.value))}
                  className="w-full accent-[#F5F5F7] cursor-pointer"
                />
              </div>
            </div>

            {/* Short Comment (max 240 characters) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="review-comment"
                  className="text-xs font-medium text-[#86868B]"
                >
                  Comentario corto
                </label>
                <span
                  className={`text-[11px] font-mono ${
                    comment.length >= 230 ? 'text-[#FF2E5B]' : 'text-[#86868B]'
                  }`}
                >
                  {comment.length} / 240
                </span>
              </div>
              <textarea
                id="review-comment"
                rows={2}
                maxLength={240}
                value={comment}
                onChange={(e) => setComment(e.target.value.slice(0, 240))}
                placeholder="Describe el sabor pedido, punto de escarcha y atención..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050507] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-xs text-[#F5F5F7] placeholder:text-[#86868B]/50 resize-none"
              />
            </div>

            {errorMessage && (
              <p className="text-xs text-[#FF2E5B] bg-[#FF2E5B]/10 border border-[#FF2E5B]/30 rounded-xl px-3.5 py-2.5">
                {errorMessage}
              </p>
            )}

            {/* Submit */}
            <div className="pt-1 space-y-3">
              <button
                type="submit"
                disabled={isSubmitting || isCompressing}
                className="w-full py-3.5 rounded-xl bg-[#00D1FF] hover:bg-[#1AD6FF] disabled:opacity-50 text-[#050507] text-sm font-semibold tracking-tight transition-colors"
              >
                {isSubmitting
                  ? 'Subiendo reseña verificada...'
                  : 'Publicar Calificación Verificada'}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#86868B]">
                <Lock className="w-3 h-3 text-[#86868B]" strokeWidth={1.5} />
                <span>Listo para AWS Amplify Gen 2 (Cognito + S3 + DynamoDB)</span>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
