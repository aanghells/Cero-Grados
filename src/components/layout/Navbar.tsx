'use client';

import React, { useState } from 'react';
import { Camera, Compass, LogOut, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface NavbarProps {
  onOpenRateModal: (preselectedSpotId?: string) => void;
  onOpenLoginModal: () => void;
}

export function Navbar({ onOpenRateModal, onOpenLoginModal }: NavbarProps) {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 bg-[#050507]/80 backdrop-blur-xl border-b border-[#222227]/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          {/* Brand Identity with Official Cero Grados Emblem */}
          <a
            href="#scrolly-hero"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <img
              src="/images/logo-cero-grados.jpg"
              alt="Logo Cero Grados"
              className="w-7 h-7 rounded-full object-cover border border-[#00D1FF]/45 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-sm font-semibold tracking-tight text-[#F5F5F7]">
              CERO GRADOS
            </span>
            <span className="hidden sm:inline-block text-xs text-[#86868B] border-l border-[#222227] pl-2.5">
              Valle de Aburrá
            </span>
          </a>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[#86868B]">
            <a
              href="#scrolly-value"
              className="hover:text-[#F5F5F7] transition-colors"
            >
              Verificación
            </a>
            <a
              href="#scrolly-route"
              className="hover:text-[#F5F5F7] transition-colors"
            >
              La Ruta Top 5
            </a>
            <a
              href="#directorio"
              className="hover:text-[#F5F5F7] transition-colors flex items-center gap-1.5"
            >
              <Compass
                className="w-3.5 h-3.5 text-[#00D1FF]"
                strokeWidth={1.5}
              />
              Directorio &amp; Mapa
            </a>
          </nav>

          {/* Header Actions: Auth + Calificar Grani */}
          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#111114] border border-[#222227] hover:border-[#33333D] text-xs text-[#F5F5F7] transition-colors"
                >
                  <span className="w-6 h-6 rounded-full bg-[#00D1FF]/15 border border-[#00D1FF]/45 text-[#00D1FF] font-mono text-[10px] font-bold flex items-center justify-center">
                    {user.initials}
                  </span>
                  <span className="hidden sm:inline max-w-[110px] truncate font-medium">
                    {user.name}
                  </span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-[#111114] border border-[#222227] p-2 z-50">
                    <div className="px-3 py-2 border-b border-[#222227]">
                      <p className="text-xs font-medium text-[#F5F5F7] truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-[#86868B] truncate">
                        {user.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpen(false);
                        await signOut();
                      }}
                      className="mt-1 w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-[#FF2E5B] hover:bg-[#1A1A20] transition-colors"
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#86868B] hover:text-[#F5F5F7] transition-colors"
              >
                <User className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Iniciar sesión</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenRateModal()}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#111114] border border-[#222227] hover:border-[#00D1FF]/60 text-xs font-medium text-[#F5F5F7] transition-colors"
            >
              <Camera
                className="w-3.5 h-3.5 text-[#00D1FF]"
                strokeWidth={1.5}
              />
              <span className="hidden sm:inline">Calificar Grani</span>
              <span className="sm:hidden">Calificar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Floating quick-action button visible ONLY on desktop (>= 768px) so it never blocks mobile cards or map UI */}
      <div className="hidden md:flex fixed bottom-6 right-6 z-40">
        <button
          type="button"
          onClick={() => onOpenRateModal()}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#111114]/95 backdrop-blur-md border border-[#222227] hover:border-[#00D1FF]/60 active:scale-95 text-xs font-semibold text-[#F5F5F7] transition-all"
        >
          <Camera className="w-4 h-4 text-[#00D1FF]" strokeWidth={1.5} />
          <span>Calificar Grani</span>
        </button>
      </div>
    </>
  );
}
