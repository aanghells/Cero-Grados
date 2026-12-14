'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  Cherry,
  Citrus,
  Lock,
  MapPin,
  Palette,
  Star,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCeroPlatform } from '@/context/CeroPlatformContext';
import { IS_BACKEND_CONFIGURED } from '@/lib/backend';
import {
  DRINK_TYPE_LABELS,
  GRANI_FLAVOR_PALETTE,
  computeTasterRank,
  getFlavorSwatch,
  getMaxAllowedAvatarColors,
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

interface PublicProfileModalProps {
  targetUserId: string | null;
  initialAuthorName?: string;
  onClose: () => void;
  onVoteSpot?: (spotId: string) => void;
}

export function PublicProfileModal({
  targetUserId,
  initialAuthorName,
  onClose,
  onVoteSpot,
}: PublicProfileModalProps) {
  const { user } = useAuth();
  const {
    tasterRanksByUserId,
    authorNamesByUserId,
    currentUserRank,
    equippedColorIds,
  } = useCeroPlatform();

  const [userReviews, setUserReviews] = useState<CommunityReviewCardData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [previewColorIds, setPreviewColorIds] = useState<string[] | null>(null);

  const authorRank = targetUserId
    ? (tasterRanksByUserId[targetUserId] ??
      computeTasterRank({
        totalReviews: userReviews.length,
        dulceCount: userReviews.filter((r) => r.category === 'DULCE').length,
        micheladoCount: userReviews.filter((r) => r.category === 'MICHELADO')
          .length,
        unlockedColorIds: Array.from(
          new Set(userReviews.flatMap((r) => r.flavorColors))
        ),
      }))
    : null;

  useEffect(() => {
    if (!targetUserId) {
      setUserReviews([]);
      setPreviewColorIds(null);
      return;
    }

    setPreviewColorIds(null);

    if (!IS_BACKEND_CONFIGURED) return;

    let cancelled = false;
    setLoading(true);
    fetchCommunityFeed({
      viewerUserId: user?.id ?? null,
      tasterRanksByUserId,
      onlyUserId: targetUserId,
      limit: 100,
    })
      .then((rows) => {
        if (cancelled) return;
        setUserReviews(rows);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [targetUserId, tasterRanksByUserId, user?.id]);

  useEffect(() => {
    if (!targetUserId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [targetUserId, onClose]);

  if (!targetUserId || !authorRank) return null;

  const displayName =
    initialAuthorName ||
    authorNamesByUserId[targetUserId] ||
    userReviews[0]?.authorName ||
    'Catador Cero Grados';

  const unlockedSet = new Set(authorRank.unlockedColorIds);
  const maxAllowed = getMaxAllowedAvatarColors(
    authorRank.unlockedColorIds.length
  );

  const defaultColorIds =
    user?.id === targetUserId && equippedColorIds.length > 0
      ? equippedColorIds.slice(0, maxAllowed)
      : authorRank.unlockedColorIds.slice(0, maxAllowed);

  const activeColorIds =
    previewColorIds !== null
      ? previewColorIds.filter((id) => unlockedSet.has(id)).slice(0, maxAllowed)
      : defaultColorIds;

  const isPreviewLimitReached =
    maxAllowed > 0 && activeColorIds.length >= maxAllowed;

  const handleTogglePreviewColor = (colorId: string) => {
    if (!unlockedSet.has(colorId)) return;
    const current = activeColorIds;
    if (current.includes(colorId)) {
      setPreviewColorIds(current.filter((id) => id !== colorId));
    } else if (current.length < maxAllowed) {
      setPreviewColorIds([...current, colorId]);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Perfil de ${displayName}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#050507]/85 backdrop-blur-md"
    >
      <div className="w-full sm:max-w-2xl max-h-[92svh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#111114] border border-[#222227] p-5 sm:p-7 space-y-6">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#222227]">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#86868B]">
            Perfil de Catador
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#18181D] border border-[#222227] text-[#86868B] hover:text-[#F5F5F7] transition-colors"
            aria-label="Cerrar vista de perfil"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* User Identity + Avatar + Unlocked Colors */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <GraniAvatar
            totalReviews={authorRank.totalReviews}
            branch={authorRank.dominantBranch}
            colorIds={activeColorIds}
            unlockedColorIds={authorRank.unlockedColorIds}
            isIceGod={authorRank.isIceGod}
            size="lg"
            interactive
          />

          <div className="flex-1 min-w-0 text-center sm:text-left space-y-3 w-full">
            <div>
              <div className="inline-flex items-center gap-2 justify-center sm:justify-start">
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F5F5F7] truncate">
                  {displayName}
                </h3>
                {authorRank.isIceGod && <RedCrownIcon className="w-5 h-5" />}
              </div>

              <div className="mt-2 flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <TasterRankPill rank={authorRank} viewerRank={currentUserRank} />
                <span className="px-2.5 py-0.5 rounded-full bg-[#0A0A0E] border border-[#222227] font-mono text-[11px] text-[#A8A8B0]">
                  {authorRank.totalReviews}{' '}
                  {authorRank.totalReviews === 1 ? 'reseña' : 'reseñas'}
                </span>
              </div>
            </div>

            {/* Unlocked Palette Swatches Showcase (20 colors, zero flavor names) */}
            <div className="p-3 rounded-2xl bg-[#0A0A0E] border border-[#222227]">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A8A8B0]">
                  <Palette
                    className="w-3.5 h-3.5 text-[#00D1FF]"
                    strokeWidth={1.6}
                  />
                  <span>
                    Colores desbloqueados ({authorRank.unlockedColorIds.length}/
                    {GRANI_FLAVOR_PALETTE.length})
                  </span>
                </span>
                {maxAllowed > 0 && (
                  <span className="font-mono text-[11px] text-[#F5F5F7]">
                    {activeColorIds.length}/{maxAllowed}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-10 gap-2">
                {GRANI_FLAVOR_PALETTE.map((swatch, idx) => {
                  const unlocked = unlockedSet.has(swatch.id);
                  const active = unlocked && activeColorIds.includes(swatch.id);
                  const blockedByCap =
                    unlocked && !active && isPreviewLimitReached;

                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      disabled={!unlocked || blockedByCap}
                      onClick={() => handleTogglePreviewColor(swatch.id)}
                      aria-label={`Color ${idx + 1}`}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform mx-auto ${
                        active
                          ? 'scale-110 ring-2 ring-[#F5F5F7] ring-offset-2 ring-offset-[#0A0A0E]'
                          : unlocked && !blockedByCap
                            ? 'hover:scale-105 opacity-95'
                            : unlocked && blockedByCap
                              ? 'opacity-35 cursor-not-allowed'
                              : 'opacity-20 grayscale cursor-not-allowed border border-[#2A2A34]'
                      }`}
                      style={{
                        background: `linear-gradient(155deg, ${swatch.topHex} 0%, ${swatch.midHex} 55%, ${swatch.bottomHex} 100%)`,
                      }}
                    >
                      {active ? (
                        <Check
                          className={`w-3 h-3 ${
                            swatch.isLight
                              ? 'text-[#050507]'
                              : 'text-[#F5F5F7]'
                          }`}
                          strokeWidth={2.6}
                        />
                      ) : !unlocked ? (
                        <Lock
                          className="w-2.5 h-2.5 text-[#F5F5F7]"
                          strokeWidth={2}
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Published Reviews List */}
        <div className="space-y-3 pt-2 border-t border-[#222227]">
          <h4 className="text-sm font-bold tracking-tight text-[#F5F5F7]">
            Reseñas publicadas ({loading ? '...' : userReviews.length})
          </h4>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((s) => (
                <div
                  key={s}
                  className="h-28 rounded-2xl bg-[#0A0A0E] border border-[#222227] animate-pulse"
                />
              ))}
            </div>
          ) : userReviews.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#0A0A0E] border border-[#222227] text-center text-xs text-[#86868B]">
              Este usuario aún no tiene reseñas públicas visibles.
            </div>
          ) : (
            <div className="space-y-3">
              {userReviews.map((rev) => {
                const isDulce = rev.category === 'DULCE';
                const swatches = rev.flavorColors
                  .map((id) => getFlavorSwatch(id))
                  .filter((s): s is NonNullable<typeof s> => Boolean(s));

                return (
                  <article
                    key={rev.id}
                    className="p-3.5 rounded-2xl bg-[#0A0A0E] border border-[#222227] flex gap-3.5 items-start"
                  >
                    {rev.photoUrl && (
                      <img
                        src={rev.photoUrl}
                        alt={`Granizado en ${rev.spotName}`}
                        loading="lazy"
                        className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl object-cover border border-[#222227] shrink-0"
                      />
                    )}

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (onVoteSpot) {
                                onClose();
                                onVoteSpot(rev.spotId);
                              }
                            }}
                            className="inline-flex items-center gap-1 text-left group max-w-full"
                          >
                            <MapPin
                              className="w-3.5 h-3.5 text-[#00D1FF] shrink-0"
                              strokeWidth={1.6}
                            />
                            <span className="text-xs sm:text-sm font-semibold text-[#F5F5F7] group-hover:text-[#00D1FF] transition-colors truncate">
                              {rev.spotName}
                            </span>
                          </button>
                          <p className="text-[11px] text-[#86868B]">
                            {rev.municipality}
                          </p>
                        </div>

                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#111116] border border-[#22222C] shrink-0">
                          <Star
                            className="w-3 h-3 text-[#FF2E5B] fill-[#FF2E5B]"
                            strokeWidth={1.5}
                          />
                          <span className="font-mono text-xs font-bold text-[#F5F5F7]">
                            {rev.averageScore.toFixed(1)}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                            isDulce
                              ? 'bg-[#FF2E5B]/10 border-[#FF2E5B]/35 text-[#FF7593]'
                              : 'bg-[#00D1FF]/10 border-[#00D1FF]/35 text-[#6CE5FF]'
                          }`}
                        >
                          {isDulce ? (
                            <Cherry className="w-2.5 h-2.5" strokeWidth={1.7} />
                          ) : (
                            <Citrus className="w-2.5 h-2.5" strokeWidth={1.7} />
                          )}
                          <span>{isDulce ? 'Dulce' : 'Michelado'}</span>
                        </span>

                        {rev.drinkType && (
                          <span className="px-2 py-0.5 rounded-full bg-[#15151C] border border-[#24242F] text-[10px] text-[#A8A8B0]">
                            {DRINK_TYPE_LABELS[rev.drinkType]}
                          </span>
                        )}

                        {swatches.length > 0 && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#15151C] border border-[#24242F]"
                            aria-label="Colores del granizado"
                          >
                            {swatches.map((sw) => (
                              <span
                                key={sw.id}
                                className="w-2 h-2 rounded-full border border-[#F5F5F7]/20"
                                style={{ backgroundColor: sw.topHex }}
                              />
                            ))}
                          </span>
                        )}
                      </div>

                      {rev.comment && (
                        <p className="text-xs text-[#D8D8DF] leading-relaxed">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
