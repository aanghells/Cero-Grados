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
  TasterRankInfo,
  computeTasterRank,
  getMaxAllowedAvatarColors,
  normalizeFlavorColorId,
  parseStoredFlavorColors,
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
  flavorColors: string[];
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
  equippedColorIds: string[];
  maxAvatarColors: number;
  toggleAvatarColor: (colorId: string) => void;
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

  const [savedEquippedColorIds, setSavedEquippedColorIds] = useState<
    string[] | null
  >(null);

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [preselectedSpotId, setPreselectedSpotId] = useState<
    string | undefined
  >(undefined);

  // Load saved equipped colors (1..4) per user, migrating legacy single-color key if present
  useEffect(() => {
    if (!user || typeof window === 'undefined') {
      setSavedEquippedColorIds(null);
      return;
    }
    try {
      const multiRaw = window.localStorage.getItem(
        `cero_equipped_colors_${user.id}`
      );
      if (multiRaw !== null) {
        const parsed = JSON.parse(multiRaw);
        if (Array.isArray(parsed)) {
          setSavedEquippedColorIds(
            parsed.filter((v): v is string => typeof v === 'string')
          );
          return;
        }
      }
      const legacySingle = window.localStorage.getItem(
        `cero_equipped_color_${user.id}`
      );
      if (legacySingle) {
        const norm = normalizeFlavorColorId(legacySingle);
        setSavedEquippedColorIds(norm ? [norm] : null);
      } else {
        setSavedEquippedColorIds(null);
      }
    } catch {
      setSavedEquippedColorIds(null);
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

  // Dynamic simultaneous color cap: Math.min(unlockedColorIds.length, 4)
  const maxAvatarColors = useMemo<number>(
    () => getMaxAllowedAvatarColors(currentUserRank.unlockedColorIds.length),
    [currentUserRank.unlockedColorIds.length]
  );

  // Equipped colors are strictly validated against unlockedColorIds and clamped to maxAvatarColors
  const equippedColorIds = useMemo<string[]>(() => {
    const unlocked = currentUserRank.unlockedColorIds;
    if (unlocked.length === 0 || maxAvatarColors === 0) return [];

    if (savedEquippedColorIds !== null) {
      if (savedEquippedColorIds.length === 0) return [];
      const validSaved = Array.from(
        new Set(
          savedEquippedColorIds
            .map((id) => normalizeFlavorColorId(id))
            .filter(
              (id): id is string => id !== null && unlocked.includes(id)
            )
        )
      ).slice(0, maxAvatarColors);

      if (validSaved.length > 0) {
        return validSaved;
      }
    }

    return [unlocked[0]];
  }, [currentUserRank.unlockedColorIds, maxAvatarColors, savedEquippedColorIds]);

  const toggleAvatarColor = useCallback(
    (rawColorId: string) => {
      if (!user) return;
      const colorId = normalizeFlavorColorId(rawColorId);
      if (!colorId) return;

      const unlocked = currentUserRank.unlockedColorIds;
      if (!unlocked.includes(colorId)) return;

      const maxAllowed = getMaxAllowedAvatarColors(unlocked.length);
      const isSelected = equippedColorIds.includes(colorId);

      let nextIds: string[];
      if (isSelected) {
        nextIds = equippedColorIds.filter((id) => id !== colorId);
      } else {
        if (equippedColorIds.length >= maxAllowed) return;
        nextIds = [...equippedColorIds, colorId];
      }

      setSavedEquippedColorIds(nextIds);
      try {
        window.localStorage.setItem(
          `cero_equipped_colors_${user.id}`,
          JSON.stringify(nextIds)
        );
      } catch {
        // Ignore storage quota errors
      }
    },
    [user, currentUserRank.unlockedColorIds, equippedColorIds]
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
      flavorColors,
      metrics,
      photoPreviewUrl,
    }: RatingCreatedEvent) => {
      const isNonAlcoholic =
        drinkType === 'sin_alcohol' || metrics.licor <= 0;

      // 1) Optimistic spot update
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

      // 2) Optimistic unlock of selected palette colors & rank for current user
      if (user) {
        setTasterRanksByUserId((prev) => {
          const existing =
            prev[user.id] ??
            computeTasterRank({
              totalReviews: 0,
              dulceCount: 0,
              micheladoCount: 0,
            });
          const validNewColors = parseStoredFlavorColors(flavorColors);
          const nextUnlocked =
            validNewColors.length > 0
              ? [
                  ...validNewColors,
                  ...existing.unlockedColorIds.filter(
                    (c) => !validNewColors.includes(c)
                  ),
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
      equippedColorIds,
      maxAvatarColors,
      toggleAvatarColor,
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
      equippedColorIds,
      maxAvatarColors,
      toggleAvatarColor,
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
          equippedColorIds={equippedColorIds}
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
