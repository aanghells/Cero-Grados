'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BACKEND_NOT_CONFIGURED_MESSAGE } from '@/lib/backend';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GoogleMarkIcon({
  className = 'w-4 h-4 shrink-0',
}: {
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.25-.94 2.31-2 3.02v2.5h3.24c1.9-1.75 2.99-4.33 2.99-7.4 0-.35-.04-.7-.12-1.04z"
      />
      <path
        fill="#34A853"
        d="M12.17 21c2.7 0 4.97-.9 6.62-2.46l-3.24-2.5c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.24v2.58A9.99 9.99 0 0 0 12.17 21z"
      />
      <path
        fill="#FBBC05"
        d="M6.58 12.88a5.98 5.98 0 0 1 0-3.76V6.54H3.24a10 10 0 0 0 0 8.92l3.34-2.58z"
      />
      <path
        fill="#EA4335"
        d="M12.17 5c1.47 0 2.79.5 3.83 1.5l2.87-2.87C17.13 2.02 14.87 1 12.17 1A9.99 9.99 0 0 0 3.24 6.54l3.34 2.58C7.37 6.76 9.57 5 12.17 5z"
      />
    </svg>
  );
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { isBackendReady, isLoading, signInWithGoogle } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setError(null);
    onClose();
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo iniciar sesión con Google.'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#050507]/85 backdrop-blur-md"
    >
      <div className="relative w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-8 text-center">
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-[#050507] border border-[#222227] text-[#86868B] hover:text-[#F5F5F7] transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="flex flex-col items-center space-y-4 pt-2">
          <img
            src="/images/logo-cero-grados.jpg"
            alt="Logo Cero Grados"
            className="w-14 h-14 rounded-full object-cover border border-[#00D1FF]/45 shadow-[0_0_24px_rgba(0,209,255,0.22)]"
          />

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[#00D1FF]">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Acceso Oficial</span>
            </div>

            <h3
              id="login-modal-title"
              className="text-xl font-bold tracking-tight text-[#F5F5F7]"
            >
              Entra a Cero Grados
            </h3>

            <p className="text-xs text-[#86868B] leading-relaxed max-w-xs mx-auto">
              Inicia sesión o crea tu perfil en un toque con Google para votar
              con foto real y personalizar tu granizado.
            </p>
          </div>
        </div>

        {!isBackendReady && (
          <p className="mt-5 text-xs text-[#FF2E5B] bg-[#FF2E5B]/10 border border-[#FF2E5B]/30 rounded-xl px-3.5 py-2.5 leading-relaxed">
            {BACKEND_NOT_CONFIGURED_MESSAGE}
          </p>
        )}

        {error && (
          <p className="mt-4 text-xs text-[#FF2E5B] bg-[#FF2E5B]/10 border border-[#FF2E5B]/30 rounded-xl px-3.5 py-2.5 leading-relaxed">
            {error}
          </p>
        )}

        <div className="mt-6">
          <button
            type="button"
            disabled={isLoading || !isBackendReady}
            onClick={() => void handleGoogleSignIn()}
            className="w-full inline-flex items-center justify-center gap-3 py-3.5 px-4 rounded-2xl bg-[#F5F5F7] hover:bg-white active:scale-[0.99] disabled:opacity-50 text-[#050507] text-sm font-semibold tracking-tight transition-all shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
          >
            <GoogleMarkIcon className="w-4 h-4 shrink-0" />
            <span>
              {isLoading ? 'Conectando con Google...' : 'Continuar con Google'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
