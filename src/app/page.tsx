'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { ScrollySections } from '@/components/scrolly/ScrollySections';
import { DirectorySection } from '@/components/directory/DirectorySection';
import { LoginModal } from '@/components/modals/LoginModal';
import { RateGraniModal } from '@/components/modals/RateGraniModal';
import { Footer } from '@/components/layout/Footer';

// Client-only WebGL 3D Canvas to prevent SSR hydration mismatch
const GranizadoCanvas = dynamic(
  () =>
    import('@/components/three/GranizadoCanvas').then(
      (mod) => mod.GranizadoCanvas
    ),
  { ssr: false }
);

export default function HomePage() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [preselectedSpotId, setPreselectedSpotId] = useState<
    string | undefined
  >(undefined);

  const handleOpenRateModal = (spotId?: string) => {
    setPreselectedSpotId(spotId);
    setIsRateModalOpen(true);
  };

  return (
    <AuthProvider>
      <main className="relative min-h-screen bg-[#050507] text-[#F5F5F7]">
        {/* Minimal Apple-Style Header with Auth + Floating Mobile CTA */}
        <Navbar
          onOpenRateModal={handleOpenRateModal}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
        />

        {/* Fixed 3D Scrollytelling Canvas (fades out cleanly entering #directorio) */}
        <GranizadoCanvas />

        {/* Sections 1 - 3: Hero, Value Proposition & La Ruta Top 1-5 */}
        <ScrollySections />

        {/* Section 4: Functional Directory (Lista / Mapa Toggle + Filters) */}
        <DirectorySection onOpenRateModal={handleOpenRateModal} />

        {/* Footer */}
        <Footer />

        {/* Apple-Style Login Modal (AWS Cognito Ready) */}
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
        />

        {/* Verified Photo Rating Modal (1-Step Auth Gate + Search + Canvas Compression) */}
        <RateGraniModal
          isOpen={isRateModalOpen}
          preselectedSpotId={preselectedSpotId}
          onClose={() => setIsRateModalOpen(false)}
        />
      </main>
    </AuthProvider>
  );
}
