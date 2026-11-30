import React, { useState, memo } from 'react';
import { SensoryPreferences, UserSession } from '../types';
import { LumiMascot, MascotMood } from './LumiMascot';
import { SpatialBackground } from './SpatialBackground';
import { playSensoryTone } from '../utils/sensoryAudio';

type AuthMode = 'signin' | 'signup' | 'forgot';

interface SignInScreenProps {
  sensoryPrefs: SensoryPreferences;
  onToggleMute: () => void;
  onOpenSensoryModal: () => void;
  onOpenVaultModal: () => void;
  onAuthenticated: (session: UserSession) => void;
}

// Minimal, Focused Mascot Showcase (All unnecessary marketing text removed)
const HeroShowcase = memo(function HeroShowcase({
  mascotMood,
  reducedMotion,
  onInteract,
}: {
  mascotMood: MascotMood;
  reducedMotion: boolean;
  onInteract: () => void;
}) {
  return (
    <section
      aria-label="Lumi Companion"
      className="lg:col-span-6 relative flex flex-col items-center justify-center overflow-hidden rounded-[2.5rem] bg-surface-container-low p-6 lg:p-10 min-h-[480px]"
    >
      {/* Soft Ambient Glow */}
      <div className="absolute -top-16 -left-16 w-80 h-80 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -right-16 w-80 h-80 rounded-full bg-secondary-container/30 blur-3xl pointer-events-none" />

      {/* Mascot Spotlight */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <LumiMascot
          mood={mascotMood}
          reducedMotion={reducedMotion}
          onInteract={onInteract}
          className="w-64 h-64 sm:w-72 sm:h-72"
        />
      </div>
    </section>
  );
});

export const SignInScreen: React.FC<SignInScreenProps> = ({
  sensoryPrefs,
  onAuthenticated,
}) => {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('Alex Rivera');
  const [email, setEmail] = useState('alex.rivera@designflow.studio');
  const [password, setPassword] = useState('lumi-vault-2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [forgotSent, setForgotSent] = useState(false);
  const [mascotMood, setMascotMood] = useState<MascotMood>('happy');

  const handleMascotPoke = () => {
    setMascotMood('celebrate');
    playSensoryTone('chime', sensoryPrefs);
    window.setTimeout(() => setMascotMood('happy'), 1500);
  };

  const handleDirectAuth = (
    userEmail: string,
    userName: string,
    provider: UserSession['provider']
  ) => {
    setIsSubmitting(true);
    setFormError(null);
    playSensoryTone('success', sensoryPrefs);

    window.setTimeout(() => {
      onAuthenticated({
        email: userEmail,
        name: userName,
        provider,
        rememberFor30Days: rememberMe,
        signedInAt: new Date().toISOString(),
        sessionId: `lumi_${Math.random().toString(36).slice(2, 9)}`,
      });
    }, 250);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (authMode === 'forgot') {
      playSensoryTone('chime', sensoryPrefs);
      setForgotSent(true);
      return;
    }

    if (password.trim().length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    if (authMode === 'signup' && fullName.trim().length < 2) {
      setFormError('Please enter your name.');
      return;
    }

    const displayName =
      authMode === 'signup'
        ? fullName.trim()
        : trimmedEmail
          .split('@')[0]
          .split(/[._-]/)
          .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
          .join(' ');

    handleDirectAuth(trimmedEmail, displayName, authMode === 'signup' ? 'trial' : 'email');
  };

  return (
    <main className="w-full min-h-screen bg-surface flex items-center justify-center p-4 lg:p-8 relative overflow-hidden">
      <SpatialBackground reducedMotion={sensoryPrefs.reducedMotion} />
      <div className="relative z-10 w-full max-w-[960px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch py-2">
        {/* Clean Hero Showcase */}
        <HeroShowcase
          mascotMood={mascotMood}
          reducedMotion={sensoryPrefs.reducedMotion}
          onInteract={handleMascotPoke}
        />

        {/* Clean Auth Form */}
        <section
          aria-label="Sign in"
          className="lg:col-span-6 flex flex-col justify-center bg-surface-container-lowest rounded-[2.5rem] p-6 lg:p-10 shadow-sm relative"
        >
          <div className="max-w-[360px] w-full mx-auto flex flex-col">
            {/* Title */}
            <h1 className="text-2xl font-bold text-on-surface tracking-tight mb-5">
              {authMode === 'signin' && 'Sign in'}
              {authMode === 'signup' && 'Create account'}
              {authMode === 'forgot' && 'Reset password'}
            </h1>

            {/* Fast Social Auth */}
            {authMode !== 'forgot' && (
              <>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleDirectAuth('alex.rivera@designflow.studio', 'Alex Rivera', 'google')
                    }
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-surface-container hover:bg-surface-container-high transition font-semibold text-xs text-on-surface cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        fill="#4285F4"
                      />
                      <path
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        fill="#34A853"
                      />
                      <path
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        fill="#FBBC05"
                      />
                      <path
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        fill="#EA4335"
                      />
                    </svg>
                    <span>Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDirectAuth('arivera-dev@github.com', 'Alex Rivera', 'github')
                    }
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-surface-container hover:bg-surface-container-high transition font-semibold text-xs text-on-surface cursor-pointer"
                  >
                    <svg className="w-4 h-4 fill-on-surface" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        clipRule="evenodd"
                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                        fillRule="evenodd"
                      />
                    </svg>
                    <span>GitHub</span>
                  </button>
                </div>

                <div className="relative flex items-center justify-center my-3">
                  <div className="w-full h-px bg-surface-container-high" />
                  <span className="absolute px-3 bg-surface-container-lowest text-[11px] text-outline">
                    or
                  </span>
                </div>
              </>
            )}

            {/* Error Message Alert */}
            {formError && (
              <div
                role="alert"
                className="mb-3 px-3 py-2 rounded-xl bg-error-container text-on-error-container text-xs font-medium flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">error</span>
                <span>{formError}</span>
              </div>
            )}

            {/* Forgot Password Feedback */}
            {forgotSent && authMode === 'forgot' ? (
              <div className="p-4 rounded-2xl bg-secondary-container/40 text-on-secondary-fixed space-y-2 my-2 text-center">
                <p className="text-xs font-medium">
                  Recovery link sent to <span className="font-semibold">{email}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setForgotSent(false);
                    setAuthMode('signin');
                  }}
                  className="w-full py-2 rounded-full bg-secondary text-on-secondary text-xs font-semibold hover:brightness-105 transition cursor-pointer"
                >
                  Return to sign in
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
                {authMode === 'signup' && (
                  <div>
                    <label
                      htmlFor="nameInput"
                      className="text-xs font-medium text-on-surface-variant mb-1 block"
                    >
                      Name
                    </label>
                    <input
                      id="nameInput"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-surface-container-low rounded-xl px-3.5 py-2.5 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="emailInput"
                    className="text-xs font-medium text-on-surface-variant mb-1 block"
                  >
                    Email
                  </label>
                  <input
                    id="emailInput"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@email.com"
                    className="w-full bg-surface-container-low rounded-xl px-3.5 py-2.5 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {authMode !== 'forgot' && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="passInput"
                        className="text-xs font-medium text-on-surface-variant"
                      >
                        Password
                      </label>
                      {authMode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setFormError(null);
                            setAuthMode('forgot');
                          }}
                          className="text-xs text-primary hover:underline cursor-pointer"
                        >
                          Forgot?
                        </button>
                      )}
                    </div>
                    <div className="relative flex items-center">
                      <input
                        id="passInput"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-surface-container-low rounded-xl pl-3.5 pr-9 py-2.5 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 text-outline hover:text-on-surface cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {authMode !== 'forgot' && (
                  <div className="flex items-center py-0.5">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-3.5 h-3.5 rounded text-primary accent-primary"
                      />
                      <span className="text-xs text-on-surface-variant">Remember me</span>
                    </label>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-1 py-2.5 px-4 rounded-full bg-primary hover:bg-primary-container text-on-primary font-semibold text-xs shadow-sm transition disabled:opacity-75 cursor-pointer"
                >
                  {isSubmitting
                    ? 'Signing in...'
                    : authMode === 'signin'
                      ? 'Sign in'
                      : authMode === 'signup'
                        ? 'Create account'
                        : 'Send reset link'}
                </button>
              </form>
            )}

            {/* Switch Mode / Quick Demo */}
            <div className="mt-4 text-center space-y-2">
              {authMode === 'signin' ? (
                <p className="text-xs text-on-surface-variant">
                  No account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setAuthMode('signup');
                    }}
                    className="font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Sign up
                  </button>
                </p>
              ) : (
                <p className="text-xs text-on-surface-variant">
                  Have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setForgotSent(false);
                      setAuthMode('signin');
                    }}
                    className="font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Sign in
                  </button>
                </p>
              )}

              {/* Instant Guest / Demo Link */}
              <button
                type="button"
                onClick={() =>
                  handleDirectAuth('alex.rivera@designflow.studio', 'Alex Rivera', 'google')
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-on-surface-variant hover:text-primary transition cursor-pointer"
              >
                <span>Demo access as Alex</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
