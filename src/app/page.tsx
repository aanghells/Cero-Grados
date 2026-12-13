'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { ScrollySections } from '@/components/scrolly/ScrollySections';
import {
  CategoryFilter,
  DirectorySection,
} from '@/components/directory/DirectorySection';
import { LoginModal } from '@/components/modals/LoginModal';
import { RateGraniModal } from '@/components/modals/RateGraniModal';
import { Footer } from '@/components/layout/Footer';
import {
  GraniCategory,
  GraniLocation,
  computeRankedLocations,
  locations as initialLocations,
} from '@/data/locations';
import { IS_BACKEND_CONFIGURED } from '@/lib/backend';
import { fetchLocationsWithRealReviews } from '@/lib/spots-repository';
import { SpotMetrics } from '@/types/granizado';

const GranizadoCanvas = dynamic(
  () =>
    import('@/components/three/GranizadoCanvas').then(
      (mod) => mod.GranizadoCanvas
    ),
  { ssr: false }
);

export default function HomePage() {
  const [spotsSource, setSpotsSource] =
    useState<GraniLocation[]>(initialLocations);
  const [directoryCategory, setDirectoryCategory] =
    useState<CategoryFilter>('all');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [preselectedSpotId, setPreselectedSpotId] = useState<
    string | undefined
  >(undefined);

  // Hydrate directory with real PostgreSQL reviews when backend is configured
  const refreshSpotsFromCloud = useCallback(async () => {
    if (!IS_BACKEND_CONFIGURED) return;
    const enriched = await fetchLocationsWithRealReviews();
    setSpotsSource(enriched);
  }, []);

  useEffect(() => {
    void refreshSpotsFromCloud();
  }, [refreshSpotsFromCloud]);

  const rankedSpots = useMemo(
    () => computeRankedLocations(spotsSource),
    [spotsSource]
  );

  const handleOpenRateModal = (spotId?: string) => {
    setPreselectedSpotId(spotId);
    setIsRateModalOpen(true);
  };

  const handleRatingCreated = ({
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
    // Immediate optimistic update for instant UX, followed by DynamoDB/S3 background re-sync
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
      void refreshSpotsFromCloud();
    }
  };

  return (
    <AuthProvider>
      <main className="relative min-h-screen bg-[#050507] text-[#F5F5F7]">
        <Navbar
          onOpenRateModal={handleOpenRateModal}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
        />

        <GranizadoCanvas />

        <ScrollySections
          spotsSource={spotsSource}
          onOpenRateModal={() => handleOpenRateModal()}
          onExploreCategory={(cat) => setDirectoryCategory(cat)}
        />

        <DirectorySection
          spotsSource={spotsSource}
          selectedCategory={directoryCategory}
          onSelectCategory={setDirectoryCategory}
          onOpenRateModal={handleOpenRateModal}
        />

        <Footer />

        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
        />

        <RateGraniModal
          isOpen={isRateModalOpen}
          spots={rankedSpots}
          preselectedSpotId={preselectedSpotId}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
          onRatingCreated={handleRatingCreated}
          onClose={() => setIsRateModalOpen(false)}
        />
      </main>
    </AuthProvider>
  );
}
