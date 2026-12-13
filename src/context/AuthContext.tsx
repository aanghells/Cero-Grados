'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export interface AuthUser {
  /** Maps directly to AWS Cognito `userId` / JWT `sub` claim */
  sub: string;
  name: string;
  email: string;
  provider: 'Google' | 'Email';
  initials: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const STORAGE_KEY = 'cero_grados_auth_session_v1';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function computeInitials(nameOrEmail: string): string {
  const cleaned = nameOrEmail.trim();
  if (!cleaned) return 'CG';
  const parts = cleaned.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Hydrate client session after mount to guarantee zero SSR hydration mismatch.
  // AWS AMPLIFY GEN 2 HOOK:
  // Replace localStorage check with `getCurrentUser()` + `fetchUserAttributes()` from `aws-amplify/auth`
  // and subscribe to `Hub.listen('auth', ...)` from `aws-amplify/utils`.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthUser;
        if (parsed?.sub && parsed?.email) {
          setUser(parsed);
        }
      }
    } catch {
      // Ignore malformed storage entries
    } finally {
      setIsLoading(false);
    }
  }, []);

  const persistUser = useCallback((nextUser: AuthUser | null) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Storage unavailable (private mode)
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setIsLoading(true);
    try {
      // AWS AMPLIFY GEN 2 INTEGRATION POINT:
      // await signInWithRedirect({ provider: 'Google' }); // from 'aws-amplify/auth'
      await new Promise((resolve) => setTimeout(resolve, 420));

      const mockGoogleUser: AuthUser = {
        sub: 'us-east-1:cognito-google-8f92a1c0',
        name: 'Catador Verificado',
        email: 'catador.medellin@gmail.com',
        provider: 'Google',
        initials: 'CV',
      };
      persistUser(mockGoogleUser);
    } finally {
      setIsLoading(false);
    }
  }, [persistUser]);

  const signInWithEmail = useCallback(
    async (email: string, _password?: string) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !normalized.includes('@')) {
        throw new Error('Ingresa un correo electrónico válido.');
      }

      setIsLoading(true);
      try {
        // AWS AMPLIFY GEN 2 INTEGRATION POINT:
        // const { isSignedIn, nextStep } = await signIn({ username: normalized, password: _password });
        // const current = await getCurrentUser();
        await new Promise((resolve) => setTimeout(resolve, 420));

        const localName = normalized.split('@')[0].replace(/[._-]+/g, ' ');
        const formattedName = localName
          .split(' ')
          .filter(Boolean)
          .map((w) => w[0].toUpperCase() + w.slice(1))
          .join(' ');

        const mockEmailUser: AuthUser = {
          sub: `us-east-1:cognito-email-${btoa(normalized).slice(0, 10)}`,
          name: formattedName || 'Usuario Cero Grados',
          email: normalized,
          provider: 'Email',
          initials: computeInitials(formattedName || normalized),
        };
        persistUser(mockEmailUser);
      } finally {
        setIsLoading(false);
      }
    },
    [persistUser]
  );

  const signOut = useCallback(async () => {
    // AWS AMPLIFY GEN 2 INTEGRATION POINT:
    // await amplifySignOut(); // from 'aws-amplify/auth'
    persistUser(null);
  }, [persistUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      signInWithGoogle,
      signInWithEmail,
      signOut,
    }),
    [user, isLoading, signInWithGoogle, signInWithEmail, signOut]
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
