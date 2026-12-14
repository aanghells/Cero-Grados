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
  User,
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

export default function PerfilPage() {
  const { user, isLoading: authLoading } = useAuth();
  const {
    currentUserRank,
    equippedColorId,
    equipAvatarColor,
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

  const equippedSwatch = getFlavorSwatch(equippedColorId);

  // Guest View (Not signed in yet — all ranks & palette colors locked, zero numeric spoilers)
  if (!authLoading && !user) {
    return (
      <main className="min-h-screen bg-[#050507] text-[#F5F5F7] pt-28 md:pt-24 pb-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8">
            <div className="flex flex-col items-center gap-3 shrink-0">
              <GraniAvatar
                totalReviews={0}
                branch="DULCE"
                colorId={null}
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
                Cada vez que calificas un granizado desbloqueas el color que
                probaste para tu avatar y descubres rangos ocultos rumbo a la
                corona roja de <strong className="text-[#F5F5F7]">Dios del Hielo</strong>.
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#00D1FF] hover:bg-[#24D7FF] text-[#050507] text-sm font-extrabold tracking-tight"
                >
                  <User className="w-4 h-4" strokeWidth={2} />
                  <span>Entrar o crear cuenta</span>
                </button>
              </div>
            </div>
          </div>

          {/* Locked Ranks Preview (strictly secret) */}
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
                      <Lock className="w-3.5 h-3.5 text-[#86868B]" strokeWidth={1.7} />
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
            {/* Granizado SVG Avatar strictly colored by equipped palette swatch */}
            <div className="flex flex-col items-center gap-2.5 shrink-0">
              <GraniAvatar
                totalReviews={currentUserRank.totalReviews}
                branch={currentUserRank.dominantBranch}
                colorId={equippedColorId}
                unlockedColorIds={currentUserRank.unlockedColorIds}
                isIceGod={currentUserRank.isIceGod}
                size="xl"
                interactive
              />

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#09090D] border border-[#222227] text-[11px] text-[#A8A8B0]">
                {equippedSwatch ? (
                  <>
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: equippedSwatch.topHex }}
                    />
                    <span>{equippedSwatch.shortLabel} equipado</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-[#86868B]" strokeWidth={1.6} />
                    <span>Vaso cristal base</span>
                  </>
                )}
              </span>
            </div>

            {/* User Identity & Stats (zero threshold spoilers) */}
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
                  <TasterRankPill rank={currentUserRank} />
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
                    <Cherry className="w-3 h-3 text-[#FF2E5B]" strokeWidth={1.7} />
                    <span>Dulces</span>
                  </p>
                  <p className="mt-1 font-mono text-xl font-bold text-[#F5F5F7]">
                    {currentUserRank.dulceCount}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#0A0A0E] border border-[#222227]">
                  <p className="text-[11px] text-[#86868B] inline-flex items-center gap-1">
                    <Citrus className="w-3 h-3 text-[#00D1FF]" strokeWidth={1.7} />
                    <span>Michelados</span>
                  </p>
                  <p className="mt-1 font-mono text-xl font-bold text-[#F5F5F7]">
                    {currentUserRank.micheladoCount}
                  </p>
                </div>
              </div>

              {/* Subtle status banner without revealing required review counts */}
              <div className="mt-4 px-4 py-3 rounded-2xl bg-[#0A0A0E] border border-[#222227] flex items-center justify-between gap-3 text-left">
                <span className="text-xs text-[#A8A8B0]">
                  {currentUserRank.isIceGod
                    ? `Trono #${currentUserRank.godLeaderboardPosition} Dios del Hielo activo con Corona Roja.`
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

        {/* 2. PALETA DE COLORES DEL AVATAR (SOLO DESBLOQUEABLES POR RESEÑA) */}
        <section className="rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-[#222227]">
            <div>
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#00D1FF]" strokeWidth={1.7} />
                <h2 className="text-lg font-bold tracking-tight text-[#F5F5F7]">
                  Colores de tu Granizado
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#86868B]">
                Solo puedes equipar los colores que hayas elegido en la paleta al
                publicar tus reseñas reales.
              </p>
            </div>

            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#0A0A0E] border border-[#222227] font-mono text-xs text-[#F5F5F7] self-start sm:self-auto">
              {currentUserRank.unlockedColorIds.length} /{' '}
              {GRANI_FLAVOR_PALETTE.length} colores
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {GRANI_FLAVOR_PALETTE.map((swatch) => {
              const isUnlocked = unlockedColorSet.has(swatch.id);
              const isEquipped = isUnlocked && equippedColorId === swatch.id;

              return (
                <button
                  key={swatch.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    if (isUnlocked) equipAvatarColor(swatch.id);
                  }}
                  className={`text-left p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                    isEquipped
                      ? 'bg-[#171722] border-[#00D1FF]/70 ring-1 ring-[#00D1FF]/35'
                      : isUnlocked
                        ? 'bg-[#0C0C11] border-[#292935] hover:border-[#3E3E50] active:scale-[0.99]'
                        : 'bg-[#08080B]/70 border-[#1A1A22] opacity-65 cursor-not-allowed'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                          isUnlocked
                            ? 'border-[#F5F5F7]/30'
                            : 'border-[#262630] grayscale opacity-55'
                        }`}
                        style={{
                          background: `linear-gradient(155deg, ${swatch.topHex} 0%, ${swatch.midHex} 55%, ${swatch.bottomHex} 100%)`,
                        }}
                      >
                        {!isUnlocked && (
                          <Lock
                            className="w-3.5 h-3.5 text-[#F5F5F7]"
                            strokeWidth={2}
                          />
                        )}
                      </span>

                      {isEquipped ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00D1FF]/15 text-[#00D1FF] text-[10px] font-semibold">
                          <Check className="w-3 h-3" strokeWidth={2.2} />
                          Equipado
                        </span>
                      ) : isUnlocked ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#191923] text-[#A8A8B0] text-[10px] font-medium">
                          Equipar
                        </span>
                      ) : (
                        <Lock
                          className="w-3.5 h-3.5 text-[#86868B]"
                          strokeWidth={1.6}
                        />
                      )}
                    </div>

                    <p className="text-xs font-semibold text-[#F5F5F7] leading-snug">
                      {swatch.name}
                    </p>
                  </div>

                  <p className="text-[11px] text-[#86868B] leading-snug pt-2 border-t border-[#181820]">
                    {isUnlocked
                      ? isEquipped
                        ? 'Color activo en tu vaso'
                        : 'Toca para pintar tu vaso'
                      : 'Reseña un granizado de este color para desbloquearlo'}
                  </p>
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
              Los requisitos de cada nivel permanecen ocultos hasta desbloquearse
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {OFFICIAL_RANK_TIERS.map((tier) => {
              const isUnlocked = tier.requiresTopThree
                ? currentUserRank.isIceGod
                : currentUserRank.unlockedOrder >= tier.order;
              const isCurrent = isUnlocked && currentUserRank.title === tier.title;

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
                Estrena tu vaso, escoge el color de tu granizado y desbloquea tu
                primer rango con tu primer voto.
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
