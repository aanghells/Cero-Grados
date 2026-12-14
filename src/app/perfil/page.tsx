'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Camera,
  Check,
  Cherry,
  Citrus,
  Lock,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCeroPlatform } from '@/context/CeroPlatformContext';
import { IS_BACKEND_CONFIGURED } from '@/lib/backend';
import {
  AvatarBranch,
  DULCE_MILESTONE_CATALOG,
  MICHELADO_MILESTONE_CATALOG,
  getUnlockedItemsForUser,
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

const RANK_LADDER = [
  {
    range: '1 – 4 reseñas',
    title: 'Recién Congelado',
    min: 1,
    accent: '#7CE8FF',
    note: 'Primeros granis verificados con foto.',
  },
  {
    range: '5 – 9 reseñas',
    title: 'Catador Bronce',
    min: 5,
    accent: '#D98A54',
    note: 'Ya conoces varios parches del Valle.',
  },
  {
    range: '10 – 19 reseñas',
    title: 'Cazador de Frío Plata',
    min: 10,
    accent: '#C9D3DF',
    note: 'Criterio fino en dulce y michelado.',
  },
  {
    range: '20 – 49 reseñas',
    title: 'Leyenda Cero Grados Oro',
    min: 20,
    accent: '#F5B82E',
    note: 'Referente oficial de granizados (se mantiene en 50+ fuera del Top 3).',
  },
  {
    range: '50+ reseñas · Top 3',
    title: 'Dios del Hielo',
    min: 50,
    accent: '#FF2E5B',
    isGod: true,
    note: 'Exclusivo para los 3 usuarios con más reseñas de toda la plataforma (50+). Otorga la Corona Roja.',
  },
];

const MILESTONE_STEPS: Array<0 | 1 | 5 | 10 | 20> = [0, 1, 5, 10, 20];

export default function PerfilPage() {
  const { user, isLoading: authLoading } = useAuth();
  const {
    currentUserRank,
    tasterRanksByUserId,
    feedVersion,
    openLoginModal,
    openRateModal,
  } = useCeroPlatform();

  const [myReviews, setMyReviews] = useState<CommunityReviewCardData[]>([]);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(false);

  // Interactive Avatar Showcase Controls
  const [inspectBranch, setInspectBranch] = useState<AvatarBranch>(
    currentUserRank.dominantBranch
  );
  const [previewMilestone, setPreviewMilestone] = useState<
    0 | 1 | 5 | 10 | 20 | undefined
  >(undefined);

  useEffect(() => {
    setInspectBranch(currentUserRank.dominantBranch);
    setPreviewMilestone(undefined);
  }, [currentUserRank.dominantBranch, currentUserRank.totalReviews]);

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

  const unlockState = useMemo(
    () =>
      getUnlockedItemsForUser({
        totalReviews: currentUserRank.totalReviews,
        dominantBranch: currentUserRank.dominantBranch,
      }),
    [currentUserRank.totalReviews, currentUserRank.dominantBranch]
  );

  const displayedCatalog = useMemo(() => {
    if (!user) {
      const raw =
        inspectBranch === 'DULCE'
          ? DULCE_MILESTONE_CATALOG
          : MICHELADO_MILESTONE_CATALOG;
      return raw.map((item) => ({ ...item, unlocked: false }));
    }
    return inspectBranch === currentUserRank.dominantBranch
      ? unlockState.activeCatalog
      : unlockState.otherCatalog;
  }, [
    user,
    inspectBranch,
    currentUserRank.dominantBranch,
    unlockState.activeCatalog,
    unlockState.otherCatalog,
  ]);

  const unlockedCount = useMemo(
    () => unlockState.activeCatalog.filter((i) => i.unlocked).length,
    [unlockState.activeCatalog]
  );

  // Guest View (Not signed in yet)
  if (!authLoading && !user) {
    const guestTier = previewMilestone ?? 20;
    return (
      <main className="min-h-screen bg-[#050507] text-[#F5F5F7] pt-28 md:pt-24 pb-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8">
            <div className="flex flex-col items-center gap-3 shrink-0">
              <GraniAvatar
                totalReviews={guestTier}
                branch={inspectBranch}
                previewTier={guestTier}
                size="xl"
                interactive
              />
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#050507] border border-[#222227]">
                <button
                  type="button"
                  onClick={() => setInspectBranch('DULCE')}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    inspectBranch === 'DULCE'
                      ? 'bg-[#FF2E5B]/20 text-[#FF7593]'
                      : 'text-[#86868B]'
                  }`}
                >
                  Dulce
                </button>
                <button
                  type="button"
                  onClick={() => setInspectBranch('MICHELADO')}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    inspectBranch === 'MICHELADO'
                      ? 'bg-[#00D1FF]/20 text-[#6CE5FF]'
                      : 'text-[#86868B]'
                  }`}
                >
                  Michelado
                </button>
              </div>
            </div>

            <div className="text-center md:text-left space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.15em] text-[#00D1FF]">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>Tu Perfil de Catador</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#F5F5F7]">
                Sube de rango y evoluciona tu propio Grani
              </h1>
              <p className="text-sm text-[#A8A8B0] leading-relaxed">
                Cada reseña real desbloquea sabores, gomitas, borde de Tajín,
                chamoy o sombrillita en tu avatar, y te acerca a una de las 3
                coronas rojas de <strong className="text-[#F5F5F7]">Dios del Hielo</strong>.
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

          {/* Ladder Preview */}
          <div className="mt-8 rounded-3xl bg-[#111114] border border-[#222227] p-6">
            <h2 className="text-base font-semibold text-[#F5F5F7] mb-4">
              Rangos Oficiales de Catador
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {RANK_LADDER.map((tier) => (
                <div
                  key={tier.title}
                  className="p-4 rounded-2xl bg-[#0A0A0E] border border-[#222227] space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#86868B]">
                      {tier.range}
                    </span>
                    {tier.isGod && <RedCrownIcon className="w-4 h-4" />}
                  </div>
                  <p
                    className="text-sm font-bold"
                    style={{ color: tier.accent }}
                  >
                    {tier.title}
                  </p>
                  <p className="text-xs text-[#86868B] leading-relaxed">
                    {tier.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  const activeTierForPreview =
    previewMilestone !== undefined
      ? previewMilestone
      : unlockState.highestMilestoneReached;

  const remainingToNext =
    currentUserRank.nextRankTarget !== null
      ? Math.max(
          0,
          currentUserRank.nextRankTarget - currentUserRank.totalReviews
        )
      : 0;

  return (
    <main className="min-h-screen bg-[#050507] text-[#F5F5F7] pt-28 md:pt-24 pb-28">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        {/* 1. PROFILE HERO & INTERACTIVE AVATAR */}
        <section className="rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-7">
            {/* Interactive Granizado SVG Showcase */}
            <div className="flex flex-col items-center gap-3 shrink-0">
              <GraniAvatar
                totalReviews={currentUserRank.totalReviews}
                branch={inspectBranch}
                isIceGod={currentUserRank.isIceGod}
                previewTier={activeTierForPreview}
                size="xl"
                interactive
              />

              {/* Milestone Interactive Switcher (click unlocked tiers to preview) */}
              <div className="flex items-center gap-1 p-1 rounded-full bg-[#08080B] border border-[#222227]">
                {MILESTONE_STEPS.map((step) => {
                  const isStepUnlocked =
                    step === 0 ||
                    (inspectBranch === currentUserRank.dominantBranch &&
                      currentUserRank.totalReviews >= step);
                  const isCurrent = activeTierForPreview === step;

                  return (
                    <button
                      key={step}
                      type="button"
                      disabled={!isStepUnlocked}
                      onClick={() => setPreviewMilestone(step)}
                      title={
                        isStepUnlocked
                          ? `Previsualizar nivel ${step}`
                          : `Bloqueado (${step} reseñas)`
                      }
                      className={`px-2.5 py-1 rounded-full font-mono text-[11px] transition-colors ${
                        isCurrent
                          ? 'bg-[#F5F5F7] text-[#050507] font-bold'
                          : isStepUnlocked
                            ? 'text-[#A8A8B0] hover:text-[#F5F5F7]'
                            : 'text-[#86868B]/35 cursor-not-allowed'
                      }`}
                    >
                      {step === 0 ? '0°' : `${step}+`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* User Identity + Rank Progress */}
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
                  <p className="text-[11px] text-[#86868B]">Total reseñas</p>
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

              {/* Next Rank Progress Bar */}
              <div className="mt-5 p-4 rounded-2xl bg-[#0A0A0E] border border-[#222227] text-left">
                <div className="flex items-center justify-between gap-2 text-xs mb-2">
                  <span className="font-medium text-[#F5F5F7]">
                    {currentUserRank.isIceGod
                      ? `Trono #${currentUserRank.godLeaderboardPosition} Dios del Hielo activo`
                      : currentUserRank.nextRankTarget !== null
                        ? `Próximo rango: ${currentUserRank.nextRankTitle}`
                        : '50+ reseñas · Compitiendo por el Top 3 Dios del Hielo'}
                  </span>
                  <span className="font-mono text-[#00D1FF]">
                    {currentUserRank.nextRankTarget !== null
                      ? `Faltan ${remainingToNext} ${remainingToNext === 1 ? 'reseña' : 'reseñas'}`
                      : 'Nivel Máximo'}
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-[#191920] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#00D1FF] transition-all duration-500"
                    style={{
                      width: `${Math.max(4, currentUserRank.progressPercent)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. AVATAR UNLOCKS (SABORES Y ACCESORIOS DESBLOQUEADOS VS BLOQUEADOS) */}
        <section className="rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#222227]">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[#F5F5F7]">
                Evolución de tu Vaso ({unlockedCount} /{' '}
                {unlockState.activeCatalog.length} desbloqueados)
              </h2>
              <p className="mt-1 text-xs text-[#86868B]">
                Tu estilo dominante actual es{' '}
                <strong className="text-[#F5F5F7]">
                  {currentUserRank.dominantBranch === 'DULCE'
                    ? 'Dulce'
                    : 'Michelado'}
                </strong>{' '}
                según tus votos reales.
              </p>
            </div>

            {/* Inspect Dulce vs Michelado Tree */}
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#08080B] border border-[#222227] self-start">
              <button
                type="button"
                onClick={() => {
                  setInspectBranch('DULCE');
                  setPreviewMilestone(undefined);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  inspectBranch === 'DULCE'
                    ? 'bg-[#FF2E5B]/16 text-[#F5F5F7] border border-[#FF2E5B]/45'
                    : 'text-[#86868B] hover:text-[#F5F5F7]'
                }`}
              >
                <Cherry className="w-3.5 h-3.5 text-[#FF2E5B]" strokeWidth={1.7} />
                <span>Rama Dulce</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setInspectBranch('MICHELADO');
                  setPreviewMilestone(undefined);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  inspectBranch === 'MICHELADO'
                    ? 'bg-[#00D1FF]/16 text-[#F5F5F7] border border-[#00D1FF]/45'
                    : 'text-[#86868B] hover:text-[#F5F5F7]'
                }`}
              >
                <Citrus className="w-3.5 h-3.5 text-[#00D1FF]" strokeWidth={1.7} />
                <span>Rama Michelada</span>
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {displayedCatalog.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border transition-colors flex flex-col justify-between gap-3 ${
                  item.unlocked
                    ? 'bg-[#0C0C11] border-[#2C2C38]'
                    : 'bg-[#08080B]/70 border-[#1A1A22] opacity-65'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#86868B]">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.primaryColor }}
                      />
                      <span>
                        {item.kind === 'flavor' ? 'Sabor' : 'Accesorio'} ·{' '}
                        {item.milestone}+
                      </span>
                    </span>

                    {item.unlocked ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00D1FF]/12 text-[#00D1FF] text-[10px] font-semibold">
                        <Check className="w-3 h-3" strokeWidth={2} />
                        Activo
                      </span>
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#86868B]" strokeWidth={1.6} />
                    )}
                  </div>

                  <p className="text-sm font-semibold text-[#F5F5F7]">
                    {item.name}
                  </p>
                  <p className="mt-1 text-xs text-[#86868B] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {!item.unlocked && (
                  <p className="text-[11px] font-mono text-[#86868B] pt-2 border-t border-[#181820]">
                    {inspectBranch !== currentUserRank.dominantBranch
                      ? `Requiere mayoría ${inspectBranch.toLowerCase()} y ${item.milestone} reseñas`
                      : `Te faltan ${Math.max(0, item.milestone - currentUserRank.totalReviews)} reseñas`}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 3. ESCALERA DE RANGOS */}
        <section className="rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-7">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-[#00D1FF]" strokeWidth={1.7} />
            <h2 className="text-base font-bold tracking-tight text-[#F5F5F7]">
              Escalera de Rangos
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {RANK_LADDER.map((tier) => {
              const isCurrent = currentUserRank.title === tier.title;
              return (
                <div
                  key={tier.title}
                  className={`p-3.5 rounded-2xl border space-y-1.5 ${
                    isCurrent
                      ? 'bg-[#171720] border-[#00D1FF]/60'
                      : 'bg-[#0A0A0E] border-[#222227]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-[#86868B]">
                      {tier.range}
                    </span>
                    {tier.isGod && <RedCrownIcon className="w-3.5 h-3.5" />}
                  </div>
                  <p
                    className="text-xs font-bold"
                    style={{ color: tier.accent }}
                  >
                    {tier.title}
                  </p>
                  <p className="text-[11px] text-[#86868B] leading-relaxed">
                    {tier.note}
                  </p>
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
                Estrena tu vaso y desbloquea el rango Recién Congelado con tu
                primer voto.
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
