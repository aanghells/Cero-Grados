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
import type { DrinkType } from '@/lib/db.types';
import { IS_BACKEND_CONFIGURED } from '@/lib/backend';
import {
  FLAVOR_SWATCH_BY_ID,
  TasterRankInfo,
  computeTasterRank,
} from '@/lib/gamification';
import {
  buildSuggestedLocationObject,
  fetchPlatformSnapshot,
} from '@/lib/spots-repository';
import { SpotMetrics } from '@/types/granizado';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { LoginModal } from '@/components/modals/LoginModal';
import { RateGraniModal } from '@/components/modals/RateGraniModal';

export type CategoryFilter = 'all' | GraniCategory;

export interface RatingCreatedEvent {
  spotId: string;
  isNewSuggestion?: boolean;
  suggestedSpot?: {
    name: string;
    municipality: string;
    address: string;
  };
  category: GraniCategory;
  drinkType: DrinkType;
  flavorColor: string;
  metrics: SpotMetrics;
  photoPreviewUrl: string;
}

interface CeroPlatformContextValue {
  spotsSource: GraniLocation[];
  rankedSpots: RankedGraniLocation[];
  directoryCategory: CategoryFilter;
  setDirectoryCategory: (cat: CategoryFilter) => void;
  tasterRanksByUserId: Record<string, TasterRankInfo>;
  authorNamesByUserId: Record<string, string>;
  iceGodTopThree: Array<{
    position: 1 | 2 | 3;
    userId: string;
    authorName: string;
    totalReviews: number;
  }>;
  currentUserRank: TasterRankInfo;
  equippedColorId: string | null;
  equipAvatarColor: (colorId: string) => void;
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
  const [authorNamesByUserId, setAuthorNamesByUserId] = useState<
    Record<string, string>
  >({});
  const [iceGodTopThree, setIceGodTopThree] = useState<
    CeroPlatformContextValue['iceGodTopThree']
  >([]);
  const [feedVersion, setFeedVersion] = useState<number>(0);

  const [savedEquippedColorId, setSavedEquippedColorId] = useState<
    string | null
  >(null);

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [preselectedSpotId, setPreselectedSpotId] = useState<
    string | undefined
  >(undefined);

  // Load saved equipped color per user
  useEffect(() => {
    if (!user || typeof window === 'undefined') {
      setSavedEquippedColorId(null);
      return;
    }
    try {
      const stored = window.localStorage.getItem(
        `cero_equipped_color_${user.id}`
      );
      setSavedEquippedColorId(stored);
    } catch {
      setSavedEquippedColorId(null);
    }
  }, [user]);

  const refreshPlatformData = useCallback(async () => {
    if (!IS_BACKEND_CONFIGURED) return;
    const snapshot = await fetchPlatformSnapshot();
    setSpotsSource(snapshot.locations);
    setTasterRanksByUserId(snapshot.tasterRanksByUserId);
    setAuthorNamesByUserId(snapshot.authorNamesByUserId);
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

  // Equipped color is strictly validated against unlockedColorIds from real reviews
  const equippedColorId = useMemo<string | null>(() => {
    const unlocked = currentUserRank.unlockedColorIds;
    if (unlocked.length === 0) return null;
    if (savedEquippedColorId && unlocked.includes(savedEquippedColorId)) {
      return savedEquippedColorId;
    }
    return unlocked[0];
  }, [currentUserRank.unlockedColorIds, savedEquippedColorId]);

  const equipAvatarColor = useCallback(
    (colorId: string) => {
      if (!user) return;
      if (!currentUserRank.unlockedColorIds.includes(colorId)) return;
      setSavedEquippedColorId(colorId);
      try {
        window.localStorage.setItem(
          `cero_equipped_color_${user.id}`,
          colorId
        );
      } catch {
        // Ignore storage quota errors
      }
    },
    [user, currentUserRank.unlockedColorIds]
  );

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
      isNewSuggestion,
      suggestedSpot,
      category,
      drinkType,
      flavorColor,
      metrics,
      photoPreviewUrl,
    }: RatingCreatedEvent) => {
      const isNonAlcoholic =
        drinkType === 'sin_alcohol' || metrics.licor <= 0;

      // 1) Optimistic spot update (also inserts newly suggested spot immediately)
      setSpotsSource((prev) => {
        const list = [...prev];
        if (
          isNewSuggestion &&
          suggestedSpot &&
          !list.some((item) => item.id === spotId)
        ) {
          list.push(
            buildSuggestedLocationObject({
              name: suggestedSpot.name,
              municipality: suggestedSpot.municipality,
              address: suggestedSpot.address,
            })
          );
        }

        return list.map((loc) => {
          if (loc.id !== spotId) return loc;

          const nextVotes = loc.votes + 1;
          const voteAvg = isNonAlcoholic
            ? (metrics.presentacion +
                metrics.sabor +
                metrics.precio +
                metrics.atencion) /
              4
            : (metrics.presentacion +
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
          // Do not penalize liquor average when drink is non-alcoholic
          const nextLicor = isNonAlcoholic
            ? loc.metrics.licor
            : loc.metrics.licor > 0
              ? avgField(loc.metrics.licor, metrics.licor)
              : Number(metrics.licor.toFixed(2));
          const nextPrecio = avgField(loc.metrics.precio, metrics.precio);
          const nextAtencion = avgField(loc.metrics.atencion, metrics.atencion);

          const nextOverall =
            nextLicor > 0
              ? Number(
                  (
                    (nextPresentacion +
                      nextSabor +
                      nextLicor +
                      nextPrecio +
                      nextAtencion) /
                    5
                  ).toFixed(2)
                )
              : Number(
                  (
                    (nextPresentacion +
                      nextSabor +
                      nextPrecio +
                      nextAtencion) /
                    4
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
        });
      });

      // 2) Optimistic unlock of palette color & rank for current user
      if (user) {
        setTasterRanksByUserId((prev) => {
          const existing =
            prev[user.id] ??
            computeTasterRank({
              totalReviews: 0,
              dulceCount: 0,
              micheladoCount: 0,
            });
          const validColor = FLAVOR_SWATCH_BY_ID.has(flavorColor)
            ? flavorColor
            : null;
          const nextUnlocked = validColor
            ? [
                validColor,
                ...existing.unlockedColorIds.filter((c) => c !== validColor),
              ]
            : existing.unlockedColorIds;

          return {
            ...prev,
            [user.id]: computeTasterRank({
              totalReviews: existing.totalReviews + 1,
              dulceCount:
                existing.dulceCount + (category === 'dulce' ? 1 : 0),
              micheladoCount:
                existing.micheladoCount + (category === 'michelado' ? 1 : 0),
              unlockedColorIds: nextUnlocked,
              godPosition: existing.godLeaderboardPosition,
            }),
          };
        });
      }

      if (IS_BACKEND_CONFIGURED) {
        void refreshPlatformData();
      }
    },
    [refreshPlatformData, user]
  );

  const value = useMemo<CeroPlatformContextValue>(
    () => ({
      spotsSource,
      rankedSpots,
      directoryCategory,
      setDirectoryCategory,
      tasterRanksByUserId,
      authorNamesByUserId,
      iceGodTopThree,
      currentUserRank,
      equippedColorId,
      equipAvatarColor,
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
      authorNamesByUserId,
      iceGodTopThree,
      currentUserRank,
      equippedColorId,
      equipAvatarColor,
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
          equippedColorId={equippedColorId}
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
