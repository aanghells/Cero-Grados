'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { AuthUser } from '@aws-amplifygen3/backend-client-js';
import {
  BACKEND_NOT_CONFIGURED_MESSAGE,
  IS_BACKEND_CONFIGURED,
  backend,
} from '@/lib/backend';

export interface CeroUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  emailVerified: boolean;
}

interface AuthContextValue {
  user: CeroUser | null;
  isLoading: boolean;
  isBackendReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function computeInitials(nameOrEmail: string): string {
  const cleaned = nameOrEmail.trim();
  if (!cleaned) return 'CG';
  const parts = cleaned.split(/[\s._@-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

function toCeroUser(user: AuthUser): CeroUser {
  const email = user.email ?? '';
  const name = user.name?.trim() || email.split('@')[0] || 'Usuario';
  return {
    id: user.id,
    name,
    email,
    initials: computeInitials(name),
    emailVerified: Boolean(user.emailVerified),
  };
}

function errorText(err: unknown): { code: string; message: string } {
  if (typeof err === 'object' && err !== null) {
    const e = err as { code?: unknown; message?: unknown };
    return {
      code: typeof e.code === 'string' ? e.code : '',
      message: typeof e.message === 'string' ? e.message : '',
    };
  }
  return { code: '', message: '' };
}

export function translateAuthError(err: unknown): string {
  const { code, message } = errorText(err);
  const haystack = `${code} ${message}`.toLowerCase();

  if (/rate.?limit|too.?many|throttl/.test(haystack)) {
    return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
  }
  if (/failed to fetch|network|fetch/.test(haystack)) {
    return 'No hay conexión con el servidor. Revisa tu internet.';
  }
  return message || 'No se pudo iniciar sesión con Google.';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CeroUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(IS_BACKEND_CONFIGURED);

  const refreshSession = useCallback(async () => {
    if (!IS_BACKEND_CONFIGURED) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const { data } = await backend().auth.getSession();
      setUser(data.session ? toCeroUser(data.session.user) : null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const signInWithGoogle = useCallback(async () => {
    if (!IS_BACKEND_CONFIGURED) {
      throw new Error(BACKEND_NOT_CONFIGURED_MESSAGE);
    }
    setIsLoading(true);
    try {
      const { data, error } = await backend().auth.signIn.social({
        provider: 'google',
        callbackURL: window.location.origin,
      });
      if (error) throw new Error(translateAuthError(error));
      if (!data?.url) {
        throw new Error(
          'El inicio de sesión con Google no está disponible en este momento.'
        );
      }
      window.location.assign(data.url);
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      if (IS_BACKEND_CONFIGURED) {
        await backend().auth.signOut();
      }
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isBackendReady: IS_BACKEND_CONFIGURED,
      signInWithGoogle,
      signOut,
    }),
    [user, isLoading, signInWithGoogle, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de un <AuthProvider>.');
  }
  return ctx;
}
