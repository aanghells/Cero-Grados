'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  KeyRound,
  MailCheck,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BACKEND_NOT_CONFIGURED_MESSAGE } from '@/lib/backend';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthStep = 'signin' | 'signup' | 'verify';

export function GoogleMarkIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
  const {
    isBackendReady,
    methods,
    isLoading,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendEmailCode,
    signInWithEmailCode,
    resendVerificationEmail,
  } = useAuth();

  const [step, setStep] = useState<AuthStep>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const clearMessages = () => {
    setError(null);
    setInfo(null);
  };

  const resetAndClose = () => {
    setStep('signin');
    clearMessages();
    setCode('');
    setCodeSent(false);
    setPassword('');
    onClose();
  };

  const run = async (action: () => Promise<void>) => {
    clearMessages();
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error.');
    }
  };

  const goToVerify = (target: string) => {
    setEmail(target);
    setCode('');
    setCodeSent(false);
    setStep('verify');
    setInfo(
      `Te enviamos un correo de verificación a ${target}. Ábrelo y confirma tu cuenta.`
    );
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const outcome = await signInWithEmail(email, password);
      if (outcome.status === 'verify-email') {
        goToVerify(outcome.email);
        return;
      }
      resetAndClose();
    });
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      if (password.length < methods.minPasswordLength) {
        throw new Error(
          `La contraseña debe tener al menos ${methods.minPasswordLength} caracteres.`
        );
      }
      const outcome = await signUpWithEmail(email, password, name);
      if (outcome.status === 'verify-email') {
        goToVerify(outcome.email);
        return;
      }
      resetAndClose();
    });
  };

  // After the user clicks the emailed link, signing in with the same credentials completes it.
  const handleVerifiedSignIn = () => {
    void run(async () => {
      if (!password) {
        setStep('signin');
        setInfo('Ingresa tu contraseña para entrar con tu correo ya verificado.');
        return;
      }
      const outcome = await signInWithEmail(email, password);
      if (outcome.status === 'verify-email') {
        throw new Error(
          'Aún no vemos tu correo verificado. Abre el enlace del correo e inténtalo de nuevo.'
        );
      }
      resetAndClose();
    });
  };

  const handleResend = () => {
    void run(async () => {
      await resendVerificationEmail(email);
      setInfo('Reenviamos el correo de verificación.');
    });
  };

  const handleSendCode = () => {
    void run(async () => {
      await sendEmailCode(email);
      setCodeSent(true);
      setInfo(`Enviamos un código a ${email}.`);
    });
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await signInWithEmailCode(email, code);
      resetAndClose();
    });
  };

  const title =
    step === 'signin'
      ? 'Iniciar sesión'
      : step === 'signup'
        ? 'Crear cuenta'
        : 'Verifica tu correo';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#050507]/85 backdrop-blur-md"
    >
      <div className="w-full sm:max-w-md max-h-[92svh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#111114] border border-[#222227] p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#222227]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[#00D1FF] mb-1">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Cuenta verificada</span>
            </div>
            <h3
              id="login-modal-title"
              className="text-xl font-semibold tracking-tight text-[#F5F5F7]"
            >
              {title}
            </h3>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            className="p-2 rounded-full bg-[#050507] border border-[#222227] text-[#86868B] hover:text-[#F5F5F7] transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {!isBackendReady && (
          <p className="mt-5 text-xs text-[#FF2E5B] bg-[#FF2E5B]/10 border border-[#FF2E5B]/30 rounded-xl px-3.5 py-2.5 leading-relaxed">
            {BACKEND_NOT_CONFIGURED_MESSAGE}
          </p>
        )}

        {step === 'verify' ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#0A0A0D] border border-[#222227]">
              <MailCheck
                className="w-5 h-5 text-[#00D1FF] shrink-0 mt-0.5"
                strokeWidth={1.5}
              />
              <p className="text-xs text-[#86868B] leading-relaxed">
                Abre el enlace que enviamos a{' '}
                <span className="text-[#F5F5F7] font-medium">{email}</span> para
                activar tu cuenta y luego vuelve aquí.
              </p>
            </div>

            {info && (
              <p className="text-xs text-[#00D1FF] bg-[#00D1FF]/10 border border-[#00D1FF]/30 rounded-xl px-3.5 py-2">
                {info}
              </p>
            )}
            {error && (
              <p className="text-xs text-[#FF2E5B] bg-[#FF2E5B]/10 border border-[#FF2E5B]/30 rounded-xl px-3.5 py-2">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={isLoading}
              onClick={handleVerifiedSignIn}
              className="w-full py-3 rounded-xl bg-[#00D1FF] hover:bg-[#1AD6FF] disabled:opacity-50 text-[#050507] text-sm font-semibold tracking-tight transition-colors"
            >
              {isLoading ? 'Verificando...' : 'Ya verifiqué mi correo'}
            </button>

            {methods.hasEmailOtp && (
              <div className="pt-3 border-t border-[#222227] space-y-3">
                {!codeSent ? (
                  <button
                    type="button"
                    onClick={handleSendCode}
                    className="w-full py-2.5 rounded-xl bg-[#18181D] hover:bg-[#202027] border border-[#222227] text-xs font-medium text-[#F5F5F7] transition-colors"
                  >
                    Prefiero entrar con un código por correo
                  </button>
                ) : (
                  <form onSubmit={handleCodeSubmit} className="space-y-3">
                    <div className="relative">
                      <KeyRound
                        className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2"
                        strokeWidth={1.5}
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={8}
                        required
                        value={code}
                        onChange={(e) =>
                          setCode(e.target.value.replace(/\D/g, ''))
                        }
                        placeholder="Código"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050507] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-center font-mono text-lg tracking-[0.3em] text-[#F5F5F7] placeholder:text-[#86868B]/35"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading || code.length < 4}
                      className="w-full py-2.5 rounded-xl bg-[#F5F5F7] hover:bg-white disabled:opacity-50 text-[#050507] text-xs font-semibold transition-colors"
                    >
                      Entrar con código
                    </button>
                  </form>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setStep('signin');
                }}
                className="inline-flex items-center gap-1 text-[#86868B] hover:text-[#F5F5F7]"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Volver</span>
              </button>

              <button
                type="button"
                onClick={handleResend}
                className="text-[#00D1FF] hover:underline"
              >
                Reenviar correo
              </button>
            </div>
          </div>
        ) : (
          <>
            {methods.hasGoogle && (
              <>
                <div className="mt-5">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => void run(signInWithGoogle)}
                    className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-[#F5F5F7] hover:bg-white disabled:opacity-50 text-[#050507] text-sm font-semibold tracking-tight transition-colors"
                  >
                    <span className="p-1 rounded-full bg-[#050507]">
                      <GoogleMarkIcon />
                    </span>
                    <span>Continuar con Google</span>
                  </button>
                </div>

                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#222227]" />
                  <span className="text-[11px] uppercase tracking-wider text-[#86868B]">
                    o con tu correo
                  </span>
                  <div className="h-px flex-1 bg-[#222227]" />
                </div>
              </>
            )}

            <form
              onSubmit={step === 'signin' ? handleSignIn : handleSignUp}
              className={`space-y-3.5 ${methods.hasGoogle ? '' : 'mt-5'}`}
            >
              {step === 'signup' && (
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-medium text-[#86868B] mb-1.5"
                  >
                    Tu nombre o alias
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Sebastián"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050507] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-sm text-[#F5F5F7] placeholder:text-[#86868B]/50"
                  />
                </div>
              )}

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
                    autoComplete="email"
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
                  autoComplete={
                    step === 'signin' ? 'current-password' : 'new-password'
                  }
                  minLength={step === 'signup' ? methods.minPasswordLength : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    step === 'signup'
                      ? `Mínimo ${methods.minPasswordLength} caracteres`
                      : '••••••••'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050507] border border-[#222227] focus:border-[#00D1FF] focus:outline-none text-sm text-[#F5F5F7] placeholder:text-[#86868B]/50"
                />
              </div>

              {info && (
                <p className="text-xs text-[#00D1FF] bg-[#00D1FF]/10 border border-[#00D1FF]/30 rounded-xl px-3.5 py-2">
                  {info}
                </p>
              )}
              {error && (
                <p className="text-xs text-[#FF2E5B] bg-[#FF2E5B]/10 border border-[#FF2E5B]/30 rounded-xl px-3.5 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading || !isBackendReady}
                className="w-full py-3 rounded-xl bg-[#00D1FF] hover:bg-[#1AD6FF] text-sm font-semibold text-[#050507] transition-colors disabled:opacity-50"
              >
                {isLoading
                  ? 'Procesando...'
                  : step === 'signin'
                    ? 'Entrar'
                    : 'Crear cuenta'}
              </button>
            </form>

            <div className="mt-4 text-center text-xs text-[#86868B]">
              {step === 'signin' ? (
                methods.signUpEnabled && (
                  <>
                    ¿Primera vez acá?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        clearMessages();
                        setStep('signup');
                      }}
                      className="text-[#00D1FF] font-medium hover:underline"
                    >
                      Crear cuenta gratis
                    </button>
                  </>
                )
              ) : (
                <>
                  ¿Ya tienes cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      clearMessages();
                      setStep('signin');
                    }}
                    className="text-[#00D1FF] font-medium hover:underline"
                  >
                    Iniciar sesión
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
