'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { getRememberedOpsEmail, verifyGradingAdminAuth } from '@/lib/grading/admin-api';
import TurnstileWidget from '@/components/TurnstileWidget';
import { FlatCatsStage } from '@/components/flat-cats';

type Props = {
  onUnlock: () => void;
  title?: string;
  description?: string;
};

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';

export default function AdminOpsAuth({
  onUnlock,
  title = 'Admin',
  description = 'Staff access required.',
}: Props) {
  const [email, setEmail] = useState(() => getRememberedOpsEmail());
  const [password, setPassword] = useState('');
  const [passwordShown, setPasswordShown] = useState(false);
  const [activeField, setActiveField] = useState<'email' | 'password' | null>(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingSignal, setTypingSignal] = useState(0);
  const pathname = usePathname();
  const locale = pathname.startsWith('/zh') ? 'zh' : 'en';

  const resetTurnstile = () => {
    setTurnstileToken('');
    setResetSignal((n) => n + 1);
  };

  const bumpTyping = () => setTypingSignal((n) => n + 1);

  const unlock = async () => {
    setAuthError('');
    if (!SITE_KEY) {
      setAuthError('Turnstile site key not configured (NEXT_PUBLIC_TURNSTILE_SITE_KEY).');
      return;
    }
    if (!email.trim()) {
      setAuthError('Email required.');
      return;
    }
    if (!turnstileToken) {
      setAuthError('Complete the security check first.');
      return;
    }
    setLoading(true);
    try {
      await verifyGradingAdminAuth(email, password, turnstileToken);
      onUnlock();
      setPassword('');
      setPasswordShown(false);
      resetTurnstile();
    } catch (e) {
      resetTurnstile();
      if (passwordShown) setPasswordShown(false);
      const message = e instanceof Error ? e.message : String(e);
      if (message.includes('GRADING_ADMIN_PASS_HASH not configured')) {
        setAuthError('Admin password not configured on backend.');
      } else if (message.includes('TURNSTILE_SECRET_KEY not configured')) {
        setAuthError('Turnstile not configured on backend.');
      } else if (message.includes('Cannot reach grading backend')) {
        setAuthError('Cannot reach grading backend. Is the Worker running on :8787?');
      } else if (message.includes('Auth response missing token')) {
        setAuthError('Login succeeded but no ops token returned. Check POST /grading/auth.');
      } else if (message.includes('Session expired')) {
        setAuthError('Session expired — log in again.');
      } else if (message.includes('Invalid email or password') || message.includes('Invalid password')) {
        setAuthError('Wrong email or password.');
      } else if (message.includes('Account disabled')) {
        setAuthError('Account disabled.');
      } else if (message.includes('Email required')) {
        setAuthError('Email required.');
      } else if (message.includes('Password required')) {
        setAuthError('Password required.');
      } else if (message.includes('Turnstile token required')) {
        setAuthError('Complete the security check first.');
      } else if (message.includes('Turnstile verification failed')) {
        setAuthError('Security check failed. Try again.');
      } else {
        setAuthError(message || 'Unlock failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const hasError = Boolean(authError);

  return (
    <div className="min-h-dvh bg-surface-bg text-text-primary flex items-center justify-center p-4 md:p-6">
      <div className="flat-cats-auth-frame">
        <div className="flat-cats-auth-frame__stage">
          <FlatCatsStage
            locale={locale}
            variant="login"
            showIntro
            activeField={activeField}
            isPasswordShown={passwordShown}
            isError={hasError}
            typingSignal={typingSignal}
          />
        </div>

        <div className="flat-cats-auth-frame__form">
          <div>
            <p className="text-accent-brand text-[10px] uppercase tracking-[0.2em] font-semibold mb-1">
              Operations
            </p>
            <h1 className="text-xl font-semibold">{title}</h1>
            <p className="text-sm text-text-muted mt-1">{description}</p>
          </div>
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (hasError) setAuthError('');
              bumpTyping();
            }}
            onFocus={() => {
              setActiveField('email');
              if (hasError) setAuthError('');
            }}
            onBlur={() => setActiveField((f) => (f === 'email' ? null : f))}
            placeholder="Email"
            className="w-full border border-border-default bg-surface-bg px-3 py-2.5 min-h-[44px]"
            onKeyDown={(e) => {
              if (e.key === 'Enter') void unlock();
            }}
          />
          <div className="flat-cats-auth-frame__password-wrap">
            <input
              type={passwordShown ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (hasError) setAuthError('');
                bumpTyping();
              }}
              onFocus={() => {
                setActiveField('password');
                if (hasError) setAuthError('');
              }}
              onBlur={() => setActiveField((f) => (f === 'password' ? null : f))}
              placeholder="Password"
              className="w-full border border-border-default bg-surface-bg px-3 py-2.5 pr-12 min-h-[44px]"
              onKeyDown={(e) => {
                if (e.key === 'Enter') void unlock();
              }}
            />
            <button
              type="button"
              className="flat-cats-auth-frame__eye"
              aria-label={passwordShown ? 'Hide password' : 'Show password'}
              onClick={() => {
                setPasswordShown((v) => !v);
                if (hasError) setAuthError('');
              }}
            >
              {passwordShown ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M3 10c2.5 4 6 6 9 6s6.5-2 9-6" />
                  <path d="M6 13.5L4 16.5M12 16v3.5M18 13.5l2 3" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {SITE_KEY ? (
            <TurnstileWidget
              siteKey={SITE_KEY}
              onToken={setTurnstileToken}
              onExpire={() => setTurnstileToken('')}
              onError={() => {
                setTurnstileToken('');
                setAuthError('Security check failed to load. Refresh and try again.');
              }}
              resetSignal={resetSignal}
            />
          ) : (
            <p className="text-accent-danger text-sm">
              Turnstile site key missing. Set NEXT_PUBLIC_TURNSTILE_SITE_KEY.
            </p>
          )}
          <button
            type="button"
            className="btn btn-primary w-full min-h-[44px]"
            onClick={() => void unlock()}
            disabled={loading || !SITE_KEY || !turnstileToken}
          >
            {loading ? 'Unlocking…' : 'Unlock'}
          </button>
          {authError ? <p className="text-accent-danger text-sm">{authError}</p> : null}
        </div>
      </div>
    </div>
  );
}
