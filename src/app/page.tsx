'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useCeroPlatform } from '@/context/CeroPlatformContext';
import { ScrollySections } from '@/components/scrolly/ScrollySections';
import { DirectorySection } from '@/components/directory/DirectorySection';

const GranizadoCanvas = dynamic(
  () =>
    import('@/components/three/GranizadoCanvas').then(
      (mod) => mod.GranizadoCanvas
    ),
  { ssr: false }
);

export default function HomePage() {
  const {
    spotsSource,
    directoryCategory,
    setDirectoryCategory,
    openRateModal,
  } = useCeroPlatform();

  return (
    <main className="relative min-h-screen bg-[#050507] text-[#F5F5F7]">
      <GranizadoCanvas />

      <ScrollySections
        spotsSource={spotsSource}
        onOpenRateModal={() => openRateModal()}
        onExploreCategory={(cat) => setDirectoryCategory(cat)}
      />

      <DirectorySection
        spotsSource={spotsSource}
        selectedCategory={directoryCategory}
        onSelectCategory={setDirectoryCategory}
        onOpenRateModal={openRateModal}
      />
    </main>
  );
}
