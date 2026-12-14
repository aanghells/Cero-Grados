'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, Compass, Flame, LogOut, User, Zap } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { TasterRankInfo } from '@/lib/gamification';
import { GraniAvatar } from '@/components/gamification/GraniAvatar';
import {
  RedCrownIcon,
  TasterRankPill,
} from '@/components/gamification/RankBadge';

interface NavbarProps {
  onOpenRateModal: (preselectedSpotId?: string) => void;
  onOpenLoginModal: () => void;
  currentUserRank: TasterRankInfo;
  equippedColorId?: string | null;
  hideFloatingCta?: boolean;
}

export function Navbar({
  onOpenRateModal,
  onOpenLoginModal,
  currentUserRank,
  equippedColorId = null,
  hideFloatingCta = false,
}: NavbarProps) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    {
      href: '/',
      label: 'Ranking',
      icon: Compass,
      active: pathname === '/',
    },
    {
      href: '/comunidad',
      label: 'Comunidad',
      icon: Flame,
      active: pathname?.startsWith('/comunidad') ?? false,
    },
    {
      href: '/perfil',
      label: 'Perfil',
      icon: User,
      active: pathname?.startsWith('/perfil') ?? false,
    },
  ];

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 bg-[#050507]/85 backdrop-blur-xl border-b border-[#222227]/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Brand Identity */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none shrink-0"
          >
            <img
              src="/images/logo-cero-grados.jpg"
              alt="Logo Cero Grados"
              className="w-7 h-7 rounded-full object-cover border border-[#00D1FF]/45 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-sm font-bold tracking-tight text-[#F5F5F7]">
              CERO GRADOS
            </span>
          </Link>

          {/* Primary Navigation (Desktop) */}
          <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-full bg-[#111114] border border-[#222227]">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    item.active
                      ? 'bg-[#F5F5F7] text-[#050507] font-semibold'
                      : 'text-[#86868B] hover:text-[#F5F5F7]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      item.active ? 'text-[#050507]' : 'text-[#00D1FF]'
                    }`}
                    strokeWidth={1.7}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Header Actions: Auth + VOTA YA! */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-[#111114] border border-[#222227] hover:border-[#33333D] text-xs text-[#F5F5F7] transition-colors"
                >
                  <GraniAvatar
                    totalReviews={currentUserRank.totalReviews}
                    branch={currentUserRank.dominantBranch}
                    colorId={
                      equippedColorId ??
                      currentUserRank.unlockedColorIds[0] ??
                      null
                    }
                    isIceGod={currentUserRank.isIceGod}
                    size="xs"
                  />
                  <span className="hidden sm:inline max-w-[115px] truncate font-medium">
                    {user.name}
                  </span>
                  {currentUserRank.isIceGod && (
                    <RedCrownIcon className="w-3.5 h-3.5" />
                  )}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#111114] border border-[#222227] p-2 z-50 shadow-2xl">
                    <div className="px-3 py-2.5 border-b border-[#222227] space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-semibold text-[#F5F5F7] truncate">
                          {user.name}
                        </p>
                        {currentUserRank.isIceGod && (
                          <RedCrownIcon className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#86868B] truncate">
                        {user.email}
                      </p>
                      <div className="pt-0.5">
                        <TasterRankPill rank={currentUserRank} compact />
                      </div>
                    </div>

                    <Link
                      href="/perfil"
                      onClick={() => setMenuOpen(false)}
                      className="mt-1 w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-[#F5F5F7] hover:bg-[#1A1A20] transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-[#00D1FF]" strokeWidth={1.6} />
                      <span>Ver mi perfil y avatar</span>
                    </Link>

                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpen(false);
                        await signOut();
                      }}
                      className="mt-0.5 w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-[#FF2E5B] hover:bg-[#1A1A20] transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Cerrar sesión</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenLoginModal}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium text-[#A8A8B0] hover:text-[#F5F5F7] transition-colors"
              >
                <User className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Entrar</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenRateModal()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#00D1FF] hover:bg-[#26D8FF] active:scale-95 text-[#050507] text-xs font-extrabold tracking-tight shadow-[0_0_16px_rgba(0,209,255,0.32)] transition-all"
            >
              <Camera className="w-3.5 h-3.5" strokeWidth={2} />
              <span>VOTA YA!</span>
            </button>
          </div>
        </div>

        {/* Mobile Sub-bar Navigation for Ranking / Comunidad / Perfil */}
        <div className="md:hidden border-t border-[#222227]/70 bg-[#050507]/90 px-4 py-1.5 flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  item.active
                    ? 'bg-[#181820] text-[#F5F5F7] border border-[#2C2C38]'
                    : 'text-[#86868B] hover:text-[#F5F5F7]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    item.active ? 'text-[#00D1FF]' : 'text-[#86868B]'
                  }`}
                  strokeWidth={1.6}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </header>

      {/* Eye-catching Floating Action CTA "VOTA YA!" */}
      {!hideFloatingCta && (
        <div className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40">
          <button
            type="button"
            onClick={() => onOpenRateModal()}
            className="group relative inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#00D1FF] hover:bg-[#29DCFF] active:scale-95 text-[#050507] text-xs sm:text-sm font-extrabold tracking-tight ring-1 ring-[#F5F5F7]/35 shadow-[0_0_28px_rgba(0,209,255,0.45),0_10px_24px_rgba(0,0,0,0.75)] hover:shadow-[0_0_36px_rgba(0,209,255,0.65),0_12px_28px_rgba(0,0,0,0.8)] transition-all duration-200"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF2E5B] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF2E5B]" />
            </span>
            <Zap
              className="w-4 h-4 fill-[#050507] transition-transform duration-200 group-hover:scale-110"
              strokeWidth={2}
            />
            <span>VOTA YA!</span>
          </button>
        </div>
      )}
    </>
  );
}
