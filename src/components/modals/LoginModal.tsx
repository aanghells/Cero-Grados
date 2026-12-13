'use client';

import React, { useEffect, useState } from 'react';
import { Lock, Mail, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GoogleMarkIcon() {
  return (
    <svg
      className="w-4 h-4 shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#F5F5F7"
        d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.25-.94 2.31-2 3.02v2.5h3.24c1.9-1.75 2.99-4.33 2.99-7.4 0-.35-.04-.7-.12-1.04z"
      />
      <path
        fill="#D2D2D7"
        d="M12.17 21c2.7 0 4.97-.9 6.62-2.46l-3.24-2.5c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.24v2.58A9.99 9.99 0 0 0 12.17 21z"
      />
      <path
        fill="#86868B"
        d="M6.58 12.88a5.98 5.98 0 0 1 0-3.76V6.54H3.24a10 10 0 0 0 0 8.92l3.34-2.58z"
      />
      <path
        fill="#F5F5F7"
        d="M12.17 5c1.47 0 2.79.5 3.83 1.5l2.87-2.87C17.13 2.02 14.87 1 12.17 1A9.99 9.99 0 0 0 3.24 6.54l3.34 2.58C7.37 6.76 9.57 5 12.17 5z"
      />
    </svg>
  );
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { signInWithGoogle, signInWithEmail, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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

  const handleGoogleLogin = async () => {
    setError(null);
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al iniciar sesión con Google.'
      );
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!password || password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    try {
      await signInWithEmail(email, password);
      setEmail('');
      setPassword('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo iniciar sesión.'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#050507]/85 backdrop-blur-md"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-7">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#222227]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[#00D1FF] mb-1">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Identidad Verificada</span>
            </div>
            <h3
              id="login-modal-title"
              className="text-xl font-semibold tracking-tight text-[#F5F5F7]"
            >
              Iniciar sesión en Cero Grados
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-[#050507] border border-[#222227] text-[#86868B] hover:text-[#F5F5F7] transition-colors"
            aria-label="Cerrar inicio de sesión"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="mt-4 text-xs text-[#86868B] leading-relaxed">
          Vinculamos un único perfil real por reseña fotográfica para evitar
          votos duplicados en el ranking.
        </p>

        {/* Primary CTA: Continue with Google */}
        <div className="mt-5">
          <button
            type="button"
            disabled={isLoading}
            onClick={handleGoogleLogin}
            className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-[#F5F5F7] hover:bg-white disabled:opacity-50 text-[#050507] text-sm font-semibold tracking-tight transition-colors"
          >
            <span className="p-1 rounded-full bg-[#050507]">
              <GoogleMarkIcon />
            </span>
            <span>Continuar con Google</span>
          </button>
        </div>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#222227]" />
          <span className="text-[11px] uppercase tracking-wider text-[#86868B]">
            o con correo electrónico
          </span>
          <div className="h-px flex-1 bg-[#222227]" />
        </div>

        {/* Email Sign In Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-medium text-[#86868B] mb-1.5"
            >
              Correo electrónico
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2"
                strokeWidth={1.5}
              />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#050507] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-sm text-[#F5F5F7] placeholder:text-[#86868B]/50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-[#86868B] mb-1.5"
            >
              Contraseña
            </label>
            <input
              id="login-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050507] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-sm text-[#F5F5F7] placeholder:text-[#86868B]/50"
            />
          </div>

          {error && (
            <p className="text-xs text-[#FF2E5B] bg-[#FF2E5B]/10 border border-[#FF2E5B]/30 rounded-xl px-3.5 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-[#18181D] hover:bg-[#22222A] border border-[#222227] text-sm font-medium text-[#F5F5F7] transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Autenticando...' : 'Continuar con Correo'}
          </button>
        </form>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#86868B]">
          <Lock className="w-3 h-3" strokeWidth={1.5} />
          <span>Preparado para AWS Cognito User Pools</span>
        </p>
      </div>
    </div>
  );
}
