'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Camera,
  Check,
  Cherry,
  Citrus,
  Lock,
  Palette,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCeroPlatform } from '@/context/CeroPlatformContext';
import { IS_BACKEND_CONFIGURED } from '@/lib/backend';
import {
  GRANI_FLAVOR_PALETTE,
  OFFICIAL_RANK_TIERS,
  getFlavorSwatch,
} from '@/lib/gamification';
import {
  CommunityReviewCardData,
  fetchCommunityFeed,
} from '@/lib/spots-repository';
import { GraniAvatar } from '@/components/gamification/GraniAvatar';
import {
  RedCrownIcon,
  TasterRankPill,
} from '@/components/gamification/RankBadge';
import { CommunityReviewCard } from '@/components/community/CommunityReviewCard';
import { GoogleMarkIcon } from '@/components/modals/LoginModal';

export default function PerfilPage() {
  const { user, isLoading: authLoading } = useAuth();
  const {
    currentUserRank,
    equippedColorIds,
    maxAvatarColors,
    toggleAvatarColor,
    tasterRanksByUserId,
    feedVersion,
    openLoginModal,
    openRateModal,
  } = useCeroPlatform();

  const [myReviews, setMyReviews] = useState<CommunityReviewCardData[]>([]);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(false);

  const loadMyReviews = useCallback(async () => {
    if (!user || !IS_BACKEND_CONFIGURED) {
      setMyReviews([]);
      return;
    }
    setLoadingReviews(true);
    try {
      const items = await fetchCommunityFeed({
        viewerUserId: user.id,
        tasterRanksByUserId,
        onlyUserId: user.id,
        limit: 100,
      });
      setMyReviews(items);
    } finally {
      setLoadingReviews(false);
    }
  }, [user, tasterRanksByUserId]);

  useEffect(() => {
    void loadMyReviews();
  }, [loadMyReviews, feedVersion]);

  const unlockedColorSet = useMemo(
    () => new Set(currentUserRank.unlockedColorIds),
    [currentUserRank.unlockedColorIds]
  );

  const equippedSwatches = useMemo(
    () =>
      equippedColorIds
        .map((id) => getFlavorSwatch(id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [equippedColorIds]
  );

  const isAvatarLimitReached =
    maxAvatarColors > 0 && equippedColorIds.length >= maxAvatarColors;

  // Guest View (Not signed in yet — all ranks & palette colors strictly locked and secret)
  if (!authLoading && !user) {
    return (
      <main className="min-h-screen bg-[#050507] text-[#F5F5F7] pt-28 md:pt-24 pb-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8">
            <div className="flex flex-col items-center gap-3 shrink-0">
              <GraniAvatar
                totalReviews={0}
                branch="DULCE"
                colorIds={[]}
                size="xl"
                interactive
              />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#09090D] border border-[#222227] text-[11px] text-[#86868B]">
                <Lock className="w-3 h-3" strokeWidth={1.6} />
                <span>Colores bloqueados</span>
              </span>
            </div>

            <div className="text-center md:text-left space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.15em] text-[#00D1FF]">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>Tu Perfil de Catador</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#F5F5F7]">
                Desbloquea colores reales y rangos secretos
              </h1>
              <p className="text-sm text-[#A8A8B0] leading-relaxed">
                Cada vez que calificas un granizado desbloqueas los colores que
                probaste para combinarlos en tu avatar y descubres niveles
                ocultos rumbo a las 3 coronas rojas del{' '}
                <strong className="text-[#F5F5F7]">Rango ???</strong>.
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#F5F5F7] hover:bg-white text-[#050507] text-sm font-semibold tracking-tight transition-colors"
                >
                  <GoogleMarkIcon className="w-4 h-4 shrink-0" />
                  <span>Continuar con Google</span>
                </button>
              </div>
            </div>
          </div>

          {/* Locked Ranks Preview (strictly secret — zero rank names exposed) */}
          <div className="rounded-3xl bg-[#111114] border border-[#222227] p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#00D1FF]" strokeWidth={1.7} />
                <h2 className="text-base font-semibold text-[#F5F5F7]">
                  Rangos Secretos de Catador
                </h2>
              </div>
              <span className="text-xs text-[#86868B]">
                Inicia sesión para empezar a desbloquearlos
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {OFFICIAL_RANK_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className="p-4 rounded-2xl bg-[#08080C] border border-[#1B1B23] flex items-center justify-between gap-3 opacity-75"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#111117] border border-[#22222C] flex items-center justify-center shrink-0">
                      <Lock
                        className="w-3.5 h-3.5 text-[#86868B]"
                        strokeWidth={1.7}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#86868B] tracking-tight">
                        Rango Bloqueado
                      </p>
                      <p className="text-[11px] text-[#86868B]/65 truncate">
                        Secreto hasta alcanzarlo
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-[#86868B]/50">
                    ???
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050507] text-[#F5F5F7] pt-28 md:pt-24 pb-28">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        {/* 1. PROFILE HERO & AVATAR */}
        <section className="rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-7">
            {/* Multi-Color Granizado SVG Avatar (1..4 equipped colors) */}
            <div className="flex flex-col items-center gap-2.5 shrink-0">
              <GraniAvatar
                totalReviews={currentUserRank.totalReviews}
                branch={currentUserRank.dominantBranch}
                colorIds={equippedColorIds}
                unlockedColorIds={currentUserRank.unlockedColorIds}
                isIceGod={currentUserRank.isIceGod}
                size="xl"
                interactive
              />

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#09090D] border border-[#222227] text-[11px] text-[#A8A8B0]">
                {equippedSwatches.length > 0 ? (
                  <>
                    <span className="inline-flex items-center -space-x-1">
                      {equippedSwatches.map((sw) => (
                        <span
                          key={sw.id}
                          className="w-2.5 h-2.5 rounded-full border border-[#09090D]"
                          style={{ backgroundColor: sw.topHex }}
                        />
                      ))}
                    </span>
                    <span className="font-mono text-[#F5F5F7]">
                      {equippedColorIds.length}/{maxAvatarColors}
                    </span>
                    <span>en tu vaso</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-[#86868B]" strokeWidth={1.6} />
                    <span>Vaso cristal base</span>
                  </>
                )}
              </span>
            </div>

            {/* User Identity & Stats */}
            <div className="flex-1 w-full text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-2 justify-center md:justify-start">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F5F7]">
                      {user?.name}
                    </h1>
                    {currentUserRank.isIceGod && (
                      <RedCrownIcon className="w-6 h-6" />
                    )}
                  </div>
                  <p className="text-xs text-[#86868B] mt-0.5">{user?.email}</p>
                </div>

                <div className="flex items-center justify-center md:justify-end gap-2">
                  <TasterRankPill
                    rank={currentUserRank}
                    viewerRank={currentUserRank}
                  />
                  <button
                    type="button"
                    onClick={() => openRateModal()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00D1FF] hover:bg-[#24D7FF] text-[#050507] text-xs font-extrabold tracking-tight"
                  >
                    <Camera className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>VOTA YA!</span>
                  </button>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#0A0A0E] border border-[#222227]">
                  <p className="text-[11px] text-[#86868B]">Reseñas reales</p>
                  <p className="mt-1 font-mono text-xl font-bold text-[#F5F5F7]">
                    {currentUserRank.totalReviews}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#0A0A0E] border border-[#222227]">
                  <p className="text-[11px] text-[#86868B] inline-flex items-center gap-1">
                    <Cherry
                      className="w-3 h-3 text-[#FF2E5B]"
                      strokeWidth={1.7}
                    />
                    <span>Dulces</span>
                  </p>
                  <p className="mt-1 font-mono text-xl font-bold text-[#F5F5F7]">
                    {currentUserRank.dulceCount}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#0A0A0E] border border-[#222227]">
                  <p className="text-[11px] text-[#86868B] inline-flex items-center gap-1">
                    <Citrus
                      className="w-3 h-3 text-[#00D1FF]"
                      strokeWidth={1.7}
                    />
                    <span>Michelados</span>
                  </p>
                  <p className="mt-1 font-mono text-xl font-bold text-[#F5F5F7]">
                    {currentUserRank.micheladoCount}
                  </p>
                </div>
              </div>

              {/* Subtle status banner without leaking locked rank names */}
              <div className="mt-4 px-4 py-3 rounded-2xl bg-[#0A0A0E] border border-[#222227] flex items-center justify-between gap-3 text-left">
                <span className="text-xs text-[#A8A8B0]">
                  {currentUserRank.isIceGod
                    ? `Top #${currentUserRank.godLeaderboardPosition} Oficial · ${currentUserRank.title} activo con Corona Roja.`
                    : 'Los siguientes rangos son secretos: sigue votando con foto real para revelarlos.'}
                </span>
                <Lock
                  className="w-3.5 h-3.5 text-[#86868B] shrink-0"
                  strokeWidth={1.6}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. PALETA VISUAL DE 20 COLORES DEL AVATAR (LÍMITE DINÁMICO Math.min(unlocked, 4)) */}
        <section className="rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#222227]">
            <div>
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#00D1FF]" strokeWidth={1.7} />
                <h2 className="text-lg font-bold tracking-tight text-[#F5F5F7]">
                  Colores de tu Granizado
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#86868B]">
                {maxAvatarColors === 0
                  ? 'Califica un granizado con foto real para desbloquear tus primeros colores.'
                  : `Combina hasta ${maxAvatarColors} ${maxAvatarColors === 1 ? 'color desbloqueado' : 'colores desbloqueados'} al mismo tiempo en tu vaso.`}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#0A0A0E] border border-[#222227] font-mono text-[11px] text-[#86868B]">
                {currentUserRank.unlockedColorIds.length}/
                {GRANI_FLAVOR_PALETTE.length} desbloqueados
              </span>

              <span
                className={`inline-flex items-center px-3 py-1 rounded-full border font-mono text-xs font-semibold tabular-nums ${
                  isAvatarLimitReached
                    ? 'bg-[#00D1FF]/15 border-[#00D1FF]/55 text-[#00D1FF]'
                    : 'bg-[#0A0A0E] border-[#222227] text-[#F5F5F7]'
                }`}
              >
                {equippedColorIds.length}/{maxAvatarColors}
              </span>
            </div>
          </div>

          <div
            role="group"
            aria-label="Personalización de colores del avatar"
            className="mt-5 grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-10 gap-3"
          >
            {GRANI_FLAVOR_PALETTE.map((swatch, index) => {
              const isUnlocked = unlockedColorSet.has(swatch.id);
              const equippedIndex = equippedColorIds.indexOf(swatch.id);
              const isEquipped = isUnlocked && equippedIndex !== -1;
              const isBlockedByLimit =
                isUnlocked && !isEquipped && isAvatarLimitReached;

              return (
                <button
                  key={swatch.id}
                  type="button"
                  disabled={!isUnlocked || isBlockedByLimit}
                  aria-pressed={isEquipped}
                  aria-label={`Color ${index + 1}`}
                  onClick={() => {
                    if (isUnlocked) toggleAvatarColor(swatch.id);
                  }}
                  className={`relative p-3 rounded-2xl border transition-all flex flex-col items-center justify-center gap-2 ${
                    isEquipped
                      ? 'bg-[#171722] border-[#00D1FF]/75 ring-1 ring-[#00D1FF]/35 active:scale-95'
                      : isUnlocked && !isBlockedByLimit
                        ? 'bg-[#0C0C11] border-[#292935] hover:border-[#3E3E50] active:scale-95'
                        : isBlockedByLimit
                          ? 'bg-[#09090D] border-[#1A1A22] opacity-35 cursor-not-allowed'
                          : 'bg-[#08080B]/70 border-[#1A1A22] opacity-45 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center border transition-transform ${
                      isEquipped
                        ? 'scale-105 border-[#F5F5F7]/70 ring-2 ring-[#F5F5F7]/75 ring-offset-2 ring-offset-[#171722]'
                        : isUnlocked
                          ? 'border-[#F5F5F7]/25'
                          : 'border-[#262630] grayscale opacity-45'
                    }`}
                    style={{
                      background: `linear-gradient(155deg, ${swatch.topHex} 0%, ${swatch.midHex} 55%, ${swatch.bottomHex} 100%)`,
                    }}
                  >
                    {isEquipped ? (
                      <Check
                        className={`w-4 h-4 ${
                          swatch.isLight ? 'text-[#050507]' : 'text-[#F5F5F7]'
                        }`}
                        strokeWidth={2.6}
                      />
                    ) : !isUnlocked ? (
                      <Lock
                        className="w-3.5 h-3.5 text-[#F5F5F7]"
                        strokeWidth={2}
                      />
                    ) : null}
                  </span>

                  {isEquipped && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#00D1FF]/15 text-[#00D1FF] font-mono text-[10px] font-bold leading-none">
                      #{equippedIndex + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. RANGOS DE CATADOR (BLOQUEADOS Y SECRETOS HASTA ALCANZARLOS) */}
        <section className="rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#00D1FF]" strokeWidth={1.7} />
              <h2 className="text-base font-bold tracking-tight text-[#F5F5F7]">
                Rangos de Catador
              </h2>
            </div>
            <span className="text-xs text-[#86868B]">
              Los nombres y requisitos permanecen ocultos hasta desbloquearse
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {OFFICIAL_RANK_TIERS.map((tier) => {
              const isUnlocked = tier.requiresTopThree
                ? currentUserRank.isIceGod
                : currentUserRank.unlockedOrder >= tier.order;
              const isCurrent =
                isUnlocked && currentUserRank.title === tier.title;

              if (!isUnlocked) {
                return (
                  <div
                    key={tier.id}
                    className="p-4 rounded-2xl bg-[#08080C] border border-[#1A1A22] flex items-center justify-between gap-3 opacity-70 select-none"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#111117] border border-[#22222C] flex items-center justify-center shrink-0">
                        <Lock
                          className="w-3.5 h-3.5 text-[#86868B]"
                          strokeWidth={1.7}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#86868B] tracking-tight">
                          Rango Bloqueado
                        </p>
                        <p className="text-[11px] text-[#86868B]/65 truncate">
                          Requisito secreto
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-[#86868B]/50">
                      ???
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={tier.id}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                    isCurrent
                      ? 'bg-[#171722] border-[#00D1FF]/65'
                      : 'bg-[#0C0C11] border-[#262632]'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: tier.accentHex }}
                      />
                      <p
                        className="text-xs font-bold truncate"
                        style={{ color: tier.accentHex }}
                      >
                        {tier.title}
                      </p>
                      {tier.requiresTopThree && (
                        <RedCrownIcon className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#86868B]">
                      {isCurrent ? 'Rango actual equipado' : 'Rango superado'}
                    </p>
                  </div>

                  {isCurrent ? (
                    <span className="px-2 py-0.5 rounded-full bg-[#00D1FF]/15 text-[#00D1FF] text-[10px] font-semibold shrink-0">
                      Actual
                    </span>
                  ) : (
                    <Check
                      className="w-4 h-4 text-[#00D1FF] shrink-0"
                      strokeWidth={2}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. HISTORIAL REAL DE RESEÑAS DEL USUARIO */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-[#F5F5F7]">
              Mis reseñas ({myReviews.length})
            </h2>
          </div>

          {loadingReviews ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((s) => (
                <div
                  key={s}
                  className="h-96 rounded-3xl bg-[#111114] border border-[#222227] animate-pulse"
                />
              ))}
            </div>
          ) : myReviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myReviews.map((rev) => (
                <CommunityReviewCard
                  key={rev.id}
                  review={rev}
                  viewerUserId={user?.id ?? null}
                  viewerRank={currentUserRank}
                  viewerEquippedColorIds={equippedColorIds}
                  onRequireLogin={openLoginModal}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-[#111114] border border-[#222227] p-10 text-center">
              <p className="text-sm font-semibold text-[#F5F5F7]">
                Todavía no has subido tu primera foto
              </p>
              <p className="mt-1 text-xs text-[#86868B]">
                Estrena tu vaso, escoge los colores de tu granizado y desbloquea
                tu primer rango con tu primer voto.
              </p>
              <button
                type="button"
                onClick={() => openRateModal()}
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00D1FF] text-[#050507] text-xs font-extrabold"
              >
                <Camera className="w-3.5 h-3.5" strokeWidth={2} />
                <span>VOTA YA!</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
