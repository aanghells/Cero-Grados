'use client';

import React, { useState } from 'react';
import { Cherry, Citrus, Flame, MapPin, Star } from 'lucide-react';
import type { ReactionType } from '@/lib/db.types';
import {
  DRINK_TYPE_LABELS,
  TasterRankInfo,
  getFlavorSwatch,
  getMaxAllowedAvatarColors,
} from '@/lib/gamification';
import {
  CommunityReviewCardData,
  toggleReviewReaction,
} from '@/lib/spots-repository';
import { GraniAvatar } from '@/components/gamification/GraniAvatar';
import {
  MeltingIceIcon,
  RedCrownIcon,
  TasterRankPill,
} from '@/components/gamification/RankBadge';

interface CommunityReviewCardProps {
  review: CommunityReviewCardData;
  viewerUserId: string | null;
  viewerRank?: TasterRankInfo | null;
  viewerEquippedColorIds?: string[];
  onRequireLogin: () => void;
  onVoteSpot?: (spotId: string) => void;
  onInspectAuthor?: (authorId: string, authorName: string) => void;
}

function formatRelativeDate(iso: string): string {
  if (!iso) return 'Reciente';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Reciente';

  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'Hace un momento';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Hace ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 30) return `Hace ${diffDays} días`;

  return date.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
  });
}

export function CommunityReviewCard({
  review,
  viewerUserId,
  viewerRank = null,
  viewerEquippedColorIds,
  onRequireLogin,
  onVoteSpot,
  onInspectAuthor,
}: CommunityReviewCardProps) {
  const [reactions, setReactions] = useState(review.reactions);
  const [pendingType, setPendingType] = useState<ReactionType | null>(null);

  const isDulce = review.category === 'DULCE';
  const reviewSwatches = review.flavorColors
    .map((id) => getFlavorSwatch(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const authorUnlocked = review.authorRank.unlockedColorIds;
  const authorMaxColors = getMaxAllowedAvatarColors(authorUnlocked.length);
  const avatarColorIds =
    viewerUserId &&
    viewerUserId === review.authorId &&
    viewerEquippedColorIds !== undefined
      ? viewerEquippedColorIds
      : authorUnlocked.length > 0
        ? authorUnlocked.slice(0, authorMaxColors)
        : review.flavorColors;

  const handleToggle = async (type: ReactionType) => {
    if (!viewerUserId) {
      onRequireLogin();
      return;
    }
    if (pendingType) return;

    const isChimba = type === 'que_chimba';
    const currentlyActive = isChimba
      ? reactions.viewerQueChimba
      : reactions.viewerEstaSuave;

    const previous = reactions;
    setReactions((curr) => {
      if (isChimba) {
        return {
          ...curr,
          viewerQueChimba: !currentlyActive,
          queChimbaCount: Math.max(
            0,
            curr.queChimbaCount + (currentlyActive ? -1 : 1)
          ),
        };
      }
      return {
        ...curr,
        viewerEstaSuave: !currentlyActive,
        estaSuaveCount: Math.max(
          0,
          curr.estaSuaveCount + (currentlyActive ? -1 : 1)
        ),
      };
    });

    setPendingType(type);
    try {
      await toggleReviewReaction({
        reviewId: review.id,
        userId: viewerUserId,
        reactionType: type,
        currentlyActive,
      });
    } catch {
      setReactions(previous);
    } finally {
      setPendingType(null);
    }
  };

  const authorIdentityContent = (
    <>
      <GraniAvatar
        totalReviews={review.authorRank.totalReviews}
        branch={review.authorRank.dominantBranch}
        colorIds={avatarColorIds}
        unlockedColorIds={review.authorRank.unlockedColorIds}
        isIceGod={review.authorRank.isIceGod}
        size="sm"
        interactive={Boolean(onInspectAuthor)}
      />

      <div className="min-w-0 text-left">
        <div className="flex items-center gap-1.5">
          <span
            className={`text-sm font-semibold text-[#F5F5F7] truncate ${
              onInspectAuthor
                ? 'group-hover/author:text-[#00D1FF] transition-colors'
                : ''
            }`}
          >
            {review.authorName}
          </span>
          {review.authorRank.isIceGod && <RedCrownIcon className="w-4 h-4" />}
        </div>

        <div className="mt-1 flex items-center gap-2 flex-wrap">
          <TasterRankPill
            rank={review.authorRank}
            viewerRank={viewerRank}
            compact
          />
          <span className="text-[11px] text-[#86868B]">
            {formatRelativeDate(review.createdAt)}
          </span>
        </div>
      </div>
    </>
  );

  return (
    <article className="rounded-3xl bg-[#111114] border border-[#222227] overflow-hidden flex flex-col justify-between">
      <div>
        {/* Author Header */}
        <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
          {onInspectAuthor && review.authorId ? (
            <button
              type="button"
              onClick={() => onInspectAuthor(review.authorId, review.authorName)}
              className="group/author flex items-center gap-3 min-w-0 focus:outline-none"
              aria-label={`Ver perfil de ${review.authorName}`}
            >
              {authorIdentityContent}
            </button>
          ) : (
            <div className="flex items-center gap-3 min-w-0">
              {authorIdentityContent}
            </div>
          )}

          {/* Score Pill */}
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0A0A0D] border border-[#222227] shrink-0">
            <Star
              className="w-3.5 h-3.5 text-[#FF2E5B] fill-[#FF2E5B]"
              strokeWidth={1.5}
            />
            <span className="font-mono text-xs font-bold text-[#F5F5F7] tabular-nums">
              {review.averageScore.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Spot Info + Category + Drink Type + Visual Color Dots (no flavor text) */}
        <div className="px-4 sm:px-5 pb-3 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="min-w-0 flex items-center gap-1.5 text-xs text-[#86868B]">
              <MapPin
                className="w-3.5 h-3.5 text-[#00D1FF] shrink-0"
                strokeWidth={1.6}
              />
              <span className="font-semibold text-[#F5F5F7] truncate">
                {review.spotName}
              </span>
              <span className="shrink-0">· {review.municipality}</span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                  isDulce
                    ? 'bg-[#FF2E5B]/10 border-[#FF2E5B]/35 text-[#FF7593]'
                    : 'bg-[#00D1FF]/10 border-[#00D1FF]/35 text-[#6CE5FF]'
                }`}
              >
                {isDulce ? (
                  <Cherry className="w-3 h-3" strokeWidth={1.7} />
                ) : (
                  <Citrus className="w-3 h-3" strokeWidth={1.7} />
                )}
                <span>{isDulce ? 'Dulce' : 'Michelado'}</span>
              </span>

              {review.drinkType && (
                <span className="px-2 py-0.5 rounded-full bg-[#0A0A0E] border border-[#222227] text-[11px] text-[#A8A8B0]">
                  {DRINK_TYPE_LABELS[review.drinkType]}
                </span>
              )}

              {reviewSwatches.length > 0 && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#0A0A0E] border border-[#222227]"
                  aria-label="Colores del granizado"
                >
                  {reviewSwatches.map((sw) => (
                    <span
                      key={sw.id}
                      className="w-2.5 h-2.5 rounded-full border border-[#F5F5F7]/20"
                      style={{ backgroundColor: sw.topHex }}
                    />
                  ))}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Optional Comment */}
        {review.comment && (
          <p className="px-4 sm:px-5 pb-3.5 text-xs sm:text-sm text-[#D8D8DF] leading-relaxed">
            &ldquo;{review.comment}&rdquo;
          </p>
        )}

        {/* Real Granizado Photo */}
        {review.photoUrl && (
          <div className="relative aspect-[4/5] w-full bg-[#08080B] border-y border-[#222227] overflow-hidden">
            <img
              src={review.photoUrl}
              alt={`Granizado en ${review.spotName}`}
              loading="lazy"
              className="w-full h-full object-cover object-center"
            />
          </div>
        )}
      </div>

      {/* Reactions Bar: "Qué Chimba" & "Está Suave" */}
      <div className="p-3.5 sm:px-5 flex items-center justify-between gap-2 bg-[#0D0D11]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pendingType === 'que_chimba'}
            onClick={() => void handleToggle('que_chimba')}
            aria-pressed={reactions.viewerQueChimba}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all active:scale-95 ${
              reactions.viewerQueChimba
                ? 'bg-[#FF2E5B]/16 border-[#FF2E5B]/60 text-[#F5F5F7]'
                : 'bg-[#15151B] border-[#24242E] text-[#A8A8B0] hover:text-[#F5F5F7] hover:border-[#343442]'
            }`}
          >
            <Flame
              className={`w-4 h-4 transition-colors ${
                reactions.viewerQueChimba
                  ? 'text-[#FF2E5B] fill-[#FF2E5B]'
                  : 'text-[#FF2E5B]'
              }`}
              strokeWidth={1.75}
            />
            <span>Qué Chimba</span>
            <span className="font-mono text-[11px] tabular-nums ml-0.5 text-[#F5F5F7]">
              {reactions.queChimbaCount}
            </span>
          </button>

          <button
            type="button"
            disabled={pendingType === 'esta_suave'}
            onClick={() => void handleToggle('esta_suave')}
            aria-pressed={reactions.viewerEstaSuave}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all active:scale-95 ${
              reactions.viewerEstaSuave
                ? 'bg-[#00D1FF]/15 border-[#00D1FF]/60 text-[#F5F5F7]'
                : 'bg-[#15151B] border-[#24242E] text-[#A8A8B0] hover:text-[#F5F5F7] hover:border-[#343442]'
            }`}
          >
            <MeltingIceIcon
              className="w-4 h-4"
              active={reactions.viewerEstaSuave}
            />
            <span>Está Suave</span>
            <span className="font-mono text-[11px] tabular-nums ml-0.5 text-[#F5F5F7]">
              {reactions.estaSuaveCount}
            </span>
          </button>
        </div>

        {onVoteSpot && (
          <button
            type="button"
            onClick={() => onVoteSpot(review.spotId)}
            className="hidden sm:inline-flex text-[11px] font-bold text-[#00D1FF] hover:underline shrink-0"
          >
            Votar acá
          </button>
        )}
      </div>
    </article>
  );
}
