'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { AuthMethods, AuthUser } from '@aws-amplifygen3/backend-client-js';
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

/**
 * `signed-in`: session is active.
 * `verify-email`: the account exists but the email must be verified before signing in.
 */
export interface AuthActionOutcome {
  status: 'signed-in' | 'verify-email';
  email: string;
}

export interface SimpleAuthMethods {
  hasGoogle: boolean;
  hasEmailOtp: boolean;
  requireEmailVerification: boolean;
  minPasswordLength: number;
  signUpEnabled: boolean;
}

interface AuthContextValue {
  user: CeroUser | null;
  isLoading: boolean;
  isBackendReady: boolean;
  methods: SimpleAuthMethods;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<AuthActionOutcome>;
  signUpWithEmail: (
    email: string,
    password: string,
    name?: string
  ) => Promise<AuthActionOutcome>;
  sendEmailCode: (email: string) => Promise<void>;
  signInWithEmailCode: (email: string, code: string) => Promise<void>;
  resendVerificationEmail: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const DEFAULT_METHODS: SimpleAuthMethods = {
  hasGoogle: false,
  hasEmailOtp: false,
  requireEmailVerification: false,
  minPasswordLength: 8,
  signUpEnabled: true,
};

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

function isEmailNotVerified(err: unknown): boolean {
  const { code, message } = errorText(err);
  return /email.?not.?(verified|confirmed)/i.test(`${code} ${message}`);
}

/** Maps backend auth errors to short Spanish messages; falls back to the server's text. */
export function translateAuthError(err: unknown): string {
  const { code, message } = errorText(err);
  const haystack = `${code} ${message}`.toLowerCase();

  if (isEmailNotVerified(err)) {
    return 'Tu correo aún no está verificado. Revisa tu bandeja de entrada.';
  }
  if (/invalid.?(credentials|password|email.*password)/.test(haystack)) {
    return 'Correo o contraseña incorrectos.';
  }
  if (/user.?already.?exists|email.?exists|already.?(registered|exists)/.test(haystack)) {
    return 'Ya existe una cuenta con este correo. Inicia sesión.';
  }
  if (/weak.?password|password.?too.?(short|long)/.test(haystack)) {
    return 'La contraseña es muy débil o no cumple el largo permitido.';
  }
  if (/otp.?expired|expired/.test(haystack)) {
    return 'El código expiró. Solicita uno nuevo.';
  }
  if (/invalid.?otp|otp/.test(haystack)) {
    return 'El código no es válido. Revisa tu correo.';
  }
  if (/rate.?limit|too.?many|throttl/.test(haystack)) {
    return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
  }
  if (/failed to fetch|network|fetch/.test(haystack)) {
    return 'No hay conexión con el servidor. Revisa tu internet.';
  }
  return message || 'Ocurrió un error de autenticación.';
}

function simplifyMethods(m: AuthMethods): SimpleAuthMethods {
  return {
    hasGoogle: [...(m.social ?? []), ...(m.oauth ?? [])].some(
      (p) => p.id.toLowerCase() === 'google'
    ),
    hasEmailOtp: Boolean(m.emailOtp),
    requireEmailVerification: Boolean(
      m.emailAndPassword?.requireEmailVerification
    ),
    minPasswordLength: m.emailAndPassword?.minPasswordLength ?? 8,
    signUpEnabled: m.emailAndPassword?.signUp ?? true,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CeroUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(IS_BACKEND_CONFIGURED);
  const [methods, setMethods] = useState<SimpleAuthMethods>(DEFAULT_METHODS);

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

  // Restore the session and learn which sign-in methods the backend actually serves.
  useEffect(() => {
    void refreshSession();

    if (!IS_BACKEND_CONFIGURED) return;
    let cancelled = false;
    void (async () => {
      try {
        const { data } = await backend().auth.getMethods();
        if (!cancelled && data) setMethods(simplifyMethods(data));
      } catch {
        // Keep defaults: email + password always works.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshSession]);

  const requireBackend = () => {
    if (!IS_BACKEND_CONFIGURED) {
      throw new Error(BACKEND_NOT_CONFIGURED_MESSAGE);
    }
  };

  const signInWithGoogle = useCallback(async () => {
    requireBackend();
    const { data, error } = await backend().auth.signIn.social({
      provider: 'google',
      callbackURL: window.location.origin,
    });
    if (error) throw new Error(translateAuthError(error));
    if (!data?.url) {
      throw new Error(
        'El acceso con Google aún no está activo en el backend. Usa tu correo.'
      );
    }
    window.location.assign(data.url);
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionOutcome> => {
      requireBackend();
      const normalized = email.trim().toLowerCase();
      setIsLoading(true);
      try {
        const { data, error } = await backend().auth.signIn.email({
          email: normalized,
          password,
        });

        if (error) {
          if (isEmailNotVerified(error)) {
            return { status: 'verify-email', email: normalized };
          }
          throw new Error(translateAuthError(error));
        }

        if (!data?.session) {
          throw new Error(
            'Se requiere un paso adicional de verificación para iniciar sesión.'
          );
        }

        setUser(toCeroUser(data.session.user));
        return { status: 'signed-in', email: normalized };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string,
      name?: string
    ): Promise<AuthActionOutcome> => {
      requireBackend();
      const normalized = email.trim().toLowerCase();
      setIsLoading(true);
      try {
        const { data, error } = await backend().auth.signUp.email({
          email: normalized,
          password,
          name: name?.trim() || undefined,
        });

        if (error) throw new Error(translateAuthError(error));

        if (data?.session) {
          setUser(toCeroUser(data.session.user));
          return { status: 'signed-in', email: normalized };
        }
        return { status: 'verify-email', email: normalized };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const sendEmailCode = useCallback(async (email: string) => {
    requireBackend();
    const { error } = await backend().auth.emailOtp.sendVerificationOtp({
      email: email.trim().toLowerCase(),
    });
    if (error) throw new Error(translateAuthError(error));
  }, []);

  const signInWithEmailCode = useCallback(
    async (email: string, code: string) => {
      requireBackend();
      const otp = code.trim();
      if (otp.length < 4) {
        throw new Error('Ingresa el código que enviamos a tu correo.');
      }
      setIsLoading(true);
      try {
        const { data, error } = await backend().auth.signIn.emailOtp({
          email: email.trim().toLowerCase(),
          otp,
        });
        if (error) throw new Error(translateAuthError(error));
        if (!data?.session) {
          throw new Error('No se pudo iniciar sesión con ese código.');
        }
        setUser(toCeroUser(data.session.user));
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const resendVerificationEmail = useCallback(async (email: string) => {
    requireBackend();
    const { error } = await backend().auth.resendVerificationEmail({
      email: email.trim().toLowerCase(),
    });
    if (error) throw new Error(translateAuthError(error));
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
      methods,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendEmailCode,
      signInWithEmailCode,
      resendVerificationEmail,
      signOut,
    }),
    [
      user,
      isLoading,
      methods,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendEmailCode,
      signInWithEmailCode,
      resendVerificationEmail,
      signOut,
    ]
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
