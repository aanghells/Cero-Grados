'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Camera, Cherry, Citrus, Flame, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCeroPlatform } from '@/context/CeroPlatformContext';
import { IS_BACKEND_CONFIGURED } from '@/lib/backend';
import {
  CommunityReviewCardData,
  fetchCommunityFeed,
} from '@/lib/spots-repository';
import { CommunityReviewCard } from '@/components/community/CommunityReviewCard';
import { RedCrownIcon } from '@/components/gamification/RankBadge';
import { PublicProfileModal } from '@/components/modals/PublicProfileModal';

type FeedFilter = 'ALL' | 'DULCE' | 'MICHELADO';

export default function ComunidadPage() {
  const { user } = useAuth();
  const {
    tasterRanksByUserId,
    iceGodTopThree,
    currentUserRank,
    equippedColorIds,
    feedVersion,
    openLoginModal,
    openRateModal,
  } = useCeroPlatform();

  const [reviews, setReviews] = useState<CommunityReviewCardData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(IS_BACKEND_CONFIGURED);
  const [filter, setFilter] = useState<FeedFilter>('ALL');

  const [selectedAuthor, setSelectedAuthor] = useState<{
    userId: string;
    authorName: string;
  } | null>(null);

  const loadFeed = useCallback(async () => {
    if (!IS_BACKEND_CONFIGURED) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const items = await fetchCommunityFeed({
        viewerUserId: user?.id ?? null,
        tasterRanksByUserId,
        limit: 60,
      });
      setReviews(items);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, tasterRanksByUserId]);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed, feedVersion]);

  const filteredReviews = useMemo(() => {
    if (filter === 'ALL') return reviews;
    return reviews.filter((r) => r.category === filter);
  }, [reviews, filter]);

  return (
    <main className="min-h-screen bg-[#050507] text-[#F5F5F7] pt-28 md:pt-24 pb-28">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-8 border-b border-[#222227]">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#00D1FF] mb-2.5">
              <Flame className="w-4 h-4 text-[#FF2E5B]" strokeWidth={1.7} />
              <span>En vivo desde el Valle de Aburrá</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F7]">
              Comunidad Cero Grados
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#A8A8B0] max-w-xl">
              Fotos reales recién tomadas en calle. Toca cualquier catador para
              ver su vaso y su historial de granis.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadFeed()}
              disabled={isLoading}
              className="p-2.5 rounded-full bg-[#111114] border border-[#222227] hover:border-[#343440] text-[#A8A8B0] hover:text-[#F5F5F7] transition-colors"
              aria-label="Actualizar feed"
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
                strokeWidth={1.6}
              />
            </button>

            <button
              type="button"
              onClick={() => openRateModal()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00D1FF] hover:bg-[#24D7FF] text-[#050507] text-xs sm:text-sm font-extrabold tracking-tight shadow-[0_0_18px_rgba(0,209,255,0.3)] transition-all"
            >
              <Camera className="w-4 h-4" strokeWidth={2} />
              <span>VOTA YA!</span>
            </button>
          </div>
        </div>

        {/* Top 3 Mysterious Secret Rank Strip (strictly hides secret rank name) */}
        <div className="mt-6 p-4 rounded-2xl bg-[#111114] border border-[#222227] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <RedCrownIcon className="w-5 h-5" />
            <div>
              <p className="text-xs font-semibold text-[#F5F5F7]">
                Top 3 Oficial · Rango ???
              </p>
              <p className="text-[11px] text-[#86868B]">
                {iceGodTopThree.length > 0
                  ? 'Los 3 catadores que alcanzaron el rango secreto más alto llevan la corona roja en toda la página.'
                  : 'Las 3 coronas rojas siguen libres esperando a quienes alcancen el rango secreto más alto.'}
              </p>
            </div>
          </div>

          {iceGodTopThree.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {iceGodTopThree.map((god) => (
                <button
                  key={god.userId}
                  type="button"
                  onClick={() =>
                    setSelectedAuthor({
                      userId: god.userId,
                      authorName: god.authorName,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#050507] hover:border-[#FF2E5B] border border-[#FF2E5B]/45 text-xs font-medium text-[#F5F5F7] transition-colors"
                >
                  <RedCrownIcon className="w-3.5 h-3.5" />
                  <span>{god.authorName}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex items-center gap-1.5 p-1 rounded-full bg-[#111114] border border-[#222227] w-fit">
          <button
            type="button"
            onClick={() => setFilter('ALL')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === 'ALL'
                ? 'bg-[#22222C] text-[#F5F5F7]'
                : 'text-[#86868B] hover:text-[#F5F5F7]'
            }`}
          >
            Todos ({reviews.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('DULCE')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === 'DULCE'
                ? 'bg-[#FF2E5B]/15 text-[#F5F5F7] border border-[#FF2E5B]/40'
                : 'text-[#86868B] hover:text-[#F5F5F7]'
            }`}
          >
            <Cherry className="w-3.5 h-3.5 text-[#FF2E5B]" strokeWidth={1.7} />
            <span>Dulces</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('MICHELADO')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === 'MICHELADO'
                ? 'bg-[#00D1FF]/15 text-[#F5F5F7] border border-[#00D1FF]/40'
                : 'text-[#86868B] hover:text-[#F5F5F7]'
            }`}
          >
            <Citrus className="w-3.5 h-3.5 text-[#00D1FF]" strokeWidth={1.7} />
            <span>Michelados</span>
          </button>
        </div>

        {/* Feed Grid */}
        {isLoading ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="h-[460px] rounded-3xl bg-[#111114] border border-[#222227] animate-pulse"
              />
            ))}
          </div>
        ) : filteredReviews.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredReviews.map((rev) => (
              <CommunityReviewCard
                key={rev.id}
                review={rev}
                viewerUserId={user?.id ?? null}
                viewerRank={currentUserRank}
                viewerEquippedColorIds={equippedColorIds}
                onRequireLogin={openLoginModal}
                onVoteSpot={(spotId) => openRateModal(spotId)}
                onInspectAuthor={(authorId, authorName) =>
                  setSelectedAuthor({ userId: authorId, authorName })
                }
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl bg-[#111114] border border-[#222227] p-12 text-center max-w-lg mx-auto">
            <p className="text-base font-semibold text-[#F5F5F7]">
              Aún no hay fotos en esta categoría
            </p>
            <p className="mt-1.5 text-xs sm:text-sm text-[#86868B] leading-relaxed">
              Monta la primera reseña con foto instantánea y estrena el muro de
              la comunidad.
            </p>
            <button
              type="button"
              onClick={() => openRateModal()}
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#00D1FF] hover:bg-[#24D7FF] text-[#050507] text-xs sm:text-sm font-extrabold tracking-tight"
            >
              <Camera className="w-4 h-4" strokeWidth={2} />
              <span>VOTA YA!</span>
            </button>
          </div>
        )}
      </div>

      {/* Public User Profile Preview Modal */}
      <PublicProfileModal
        targetUserId={selectedAuthor?.userId ?? null}
        initialAuthorName={selectedAuthor?.authorName}
        onClose={() => setSelectedAuthor(null)}
        onVoteSpot={(spotId) => openRateModal(spotId)}
      />
    </main>
  );
}
