'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import {
  GraniCategory,
  GraniLocation,
  RankedGraniLocation,
  computeRankedLocations,
  locations as initialLocations,
} from '@/data/locations';
import { IS_BACKEND_CONFIGURED } from '@/lib/backend';
import { TasterRankInfo, computeTasterRank } from '@/lib/gamification';
import { fetchPlatformSnapshot } from '@/lib/spots-repository';
import { SpotMetrics } from '@/types/granizado';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { LoginModal } from '@/components/modals/LoginModal';
import { RateGraniModal } from '@/components/modals/RateGraniModal';

export type CategoryFilter = 'all' | GraniCategory;

interface CeroPlatformContextValue {
  spotsSource: GraniLocation[];
  rankedSpots: RankedGraniLocation[];
  directoryCategory: CategoryFilter;
  setDirectoryCategory: (cat: CategoryFilter) => void;
  tasterRanksByUserId: Record<string, TasterRankInfo>;
  iceGodTopThree: Array<{
    position: 1 | 2 | 3;
    userId: string;
    authorName: string;
    totalReviews: number;
  }>;
  currentUserRank: TasterRankInfo;
  feedVersion: number;
  openLoginModal: () => void;
  openRateModal: (preselectedSpotId?: string) => void;
  refreshPlatformData: () => Promise<void>;
}

const CeroPlatformContext = createContext<CeroPlatformContextValue | undefined>(
  undefined
);

function PlatformShellInner({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [spotsSource, setSpotsSource] =
    useState<GraniLocation[]>(initialLocations);
  const [directoryCategory, setDirectoryCategory] =
    useState<CategoryFilter>('all');
  const [tasterRanksByUserId, setTasterRanksByUserId] = useState<
    Record<string, TasterRankInfo>
  >({});
  const [iceGodTopThree, setIceGodTopThree] = useState<
    CeroPlatformContextValue['iceGodTopThree']
  >([]);
  const [feedVersion, setFeedVersion] = useState<number>(0);

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [preselectedSpotId, setPreselectedSpotId] = useState<
    string | undefined
  >(undefined);

  const refreshPlatformData = useCallback(async () => {
    if (!IS_BACKEND_CONFIGURED) return;
    const snapshot = await fetchPlatformSnapshot();
    setSpotsSource(snapshot.locations);
    setTasterRanksByUserId(snapshot.tasterRanksByUserId);
    setIceGodTopThree(snapshot.iceGodTopThree);
    setFeedVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    void refreshPlatformData();
  }, [refreshPlatformData]);

  const rankedSpots = useMemo(
    () => computeRankedLocations(spotsSource),
    [spotsSource]
  );

  const currentUserRank = useMemo<TasterRankInfo>(() => {
    if (!user) {
      return computeTasterRank({
        totalReviews: 0,
        dulceCount: 0,
        micheladoCount: 0,
      });
    }
    return (
      tasterRanksByUserId[user.id] ??
      computeTasterRank({
        totalReviews: 0,
        dulceCount: 0,
        micheladoCount: 0,
      })
    );
  }, [user, tasterRanksByUserId]);

  const openLoginModal = useCallback(() => {
    setIsLoginModalOpen(true);
  }, []);

  const openRateModal = useCallback((spotId?: string) => {
    setPreselectedSpotId(spotId);
    setIsRateModalOpen(true);
  }, []);

  const handleRatingCreated = useCallback(
    ({
      spotId,
      category,
      metrics,
      photoPreviewUrl,
    }: {
      spotId: string;
      category: GraniCategory;
      metrics: SpotMetrics;
      photoPreviewUrl: string;
    }) => {
      // Optimistic spot update
      setSpotsSource((prev) =>
        prev.map((loc) => {
          if (loc.id !== spotId) return loc;

          const nextVotes = loc.votes + 1;
          const voteAvg =
            (metrics.presentacion +
              metrics.sabor +
              metrics.licor +
              metrics.precio +
              metrics.atencion) /
            5;

          const avgField = (oldVal: number, newVal: number) =>
            Number(((oldVal * loc.votes + newVal) / nextVotes).toFixed(2));

          const nextPresentacion = avgField(
            loc.metrics.presentacion,
            metrics.presentacion
          );
          const nextSabor = avgField(loc.metrics.sabor, metrics.sabor);
          const nextLicor = avgField(loc.metrics.licor, metrics.licor);
          const nextPrecio = avgField(loc.metrics.precio, metrics.precio);
          const nextAtencion = avgField(loc.metrics.atencion, metrics.atencion);

          const nextOverall = Number(
            (
              (nextPresentacion +
                nextSabor +
                nextLicor +
                nextPrecio +
                nextAtencion) /
              5
            ).toFixed(2)
          );

          const prevCat = loc.categoryStats;
          const nextCategoryStats =
            category === 'dulce'
              ? {
                  ...prevCat,
                  dulceVotes: prevCat.dulceVotes + 1,
                  dulceRating: Number(
                    (
                      (prevCat.dulceRating * prevCat.dulceVotes + voteAvg) /
                      (prevCat.dulceVotes + 1)
                    ).toFixed(2)
                  ),
                }
              : {
                  ...prevCat,
                  micheladoVotes: prevCat.micheladoVotes + 1,
                  micheladoRating: Number(
                    (
                      (prevCat.micheladoRating * prevCat.micheladoVotes +
                        voteAvg) /
                      (prevCat.micheladoVotes + 1)
                    ).toFixed(2)
                  ),
                };

          return {
            ...loc,
            votes: nextVotes,
            verifiedPhotosCount: loc.verifiedPhotosCount + 1,
            rating: nextOverall,
            metrics: {
              presentacion: nextPresentacion,
              sabor: nextSabor,
              licor: nextLicor,
              precio: nextPrecio,
              atencion: nextAtencion,
            },
            categoryStats: nextCategoryStats,
            placeholderImage: photoPreviewUrl || loc.placeholderImage,
          };
        })
      );

      if (IS_BACKEND_CONFIGURED) {
        void refreshPlatformData();
      }
    },
    [refreshPlatformData]
  );

  const value = useMemo<CeroPlatformContextValue>(
    () => ({
      spotsSource,
      rankedSpots,
      directoryCategory,
      setDirectoryCategory,
      tasterRanksByUserId,
      iceGodTopThree,
      currentUserRank,
      feedVersion,
      openLoginModal,
      openRateModal,
      refreshPlatformData,
    }),
    [
      spotsSource,
      rankedSpots,
      directoryCategory,
      tasterRanksByUserId,
      iceGodTopThree,
      currentUserRank,
      feedVersion,
      openLoginModal,
      openRateModal,
      refreshPlatformData,
    ]
  );

  return (
    <CeroPlatformContext.Provider value={value}>
      <div className="relative min-h-screen bg-[#050507] text-[#F5F5F7] flex flex-col">
        <Navbar
          onOpenRateModal={openRateModal}
          onOpenLoginModal={openLoginModal}
          currentUserRank={currentUserRank}
          hideFloatingCta={isRateModalOpen || isLoginModalOpen}
        />

        <div className="flex-1">{children}</div>

        <Footer />

        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
        />

        <RateGraniModal
          isOpen={isRateModalOpen}
          spots={rankedSpots}
          preselectedSpotId={preselectedSpotId}
          onOpenLoginModal={openLoginModal}
          onRatingCreated={handleRatingCreated}
          onClose={() => setIsRateModalOpen(false)}
        />
      </div>
    </CeroPlatformContext.Provider>
  );
}

export function CeroPlatformProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <PlatformShellInner>{children}</PlatformShellInner>
    </AuthProvider>
  );
}

export function useCeroPlatform(): CeroPlatformContextValue {
  const ctx = useContext(CeroPlatformContext);
  if (!ctx) {
    throw new Error(
      'useCeroPlatform debe usarse dentro de <CeroPlatformProvider>.'
    );
  }
  return ctx;
}
