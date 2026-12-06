import { Eye, EyeOff, Lock, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { AuthMode, AuthStatusResponse } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface OwnerAuthModalProps {
  open: boolean;
  t: TranslationDictionary;
  onClose: () => void;
  onAuthenticated: (token: string) => void;
}

export function OwnerAuthModal({ open, t, onClose, onAuthenticated }: OwnerAuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('env');
  const [loadingMode, setLoadingMode] = useState(true);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPasscode('');
    setConfirmPasscode('');
    setError(null);
    setShowPasscode(false);
    setLoadingMode(true);

    let cancelled = false;
    fetch('/api/auth/status')
      .then((res) => res.json() as Promise<AuthStatusResponse>)
      .then((data) => {
        if (!cancelled) {
          setMode(data.mode);
          setLoadingMode(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMode('env');
          setLoadingMode(false);
        }
      });

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === 'unclaimed') {
      if (passcode.trim().length < 6) {
        setError(t.passcodeTooShort);
        return;
      }
      if (passcode !== confirmPasscode) {
        setError(t.passcodeMismatch);
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch('/api/auth/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: passcode.trim() }),
        });
        const data = (await res.json()) as { token?: string; error?: string };
        if (!res.ok || !data.token) {
          setError(t.errorGeneric);
          return;
        }
        onAuthenticated(data.token);
      } catch {
        setError(t.errorGeneric);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!passcode.trim()) {
      setError(t.invalidPasscode);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error === 'invalid_passcode' ? t.invalidPasscode : t.errorGeneric);
        return;
      }
      onAuthenticated(data.token);
    } catch {
      setError(t.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EFF4FF] text-[#1348C4] flex items-center justify-center">
              {mode === 'unclaimed' ? (
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Lock className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <h2 id="owner-auth-title" className="text-lg font-bold text-slate-900">
              {mode === 'unclaimed' ? t.ownerClaimTitle : t.ownerAuthTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-slate-700 leading-relaxed">
            {mode === 'unclaimed' ? t.ownerClaimPrompt : t.ownerAuthPrompt}
          </p>

          {mode === 'unclaimed' && (
            <p className="text-xs text-[#0F3A9E] bg-[#EFF4FF] border border-[#1348C4]/20 rounded-xl px-3.5 py-2.5 leading-relaxed">
              {t.ownerClaimHint}
            </p>
          )}

          {loadingMode ? (
            <div className="h-24 flex items-center justify-center text-sm text-slate-500">
              {t.loggingIn}
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor="owner-passcode-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.passcodeLabel}
                </label>
                <div className="relative">
                  <input
                    id="owner-passcode-input"
                    type={showPasscode ? 'text' : 'password'}
                    autoFocus
                    autoComplete={mode === 'unclaimed' ? 'new-password' : 'current-password'}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder={t.passcodePlaceholder}
                    className="w-full h-11 ps-3.5 pe-11 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1348C4] focus:ring-2 focus:ring-[#1348C4]/15"
                  />
                  <button
                    type="button"
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                    onClick={() => setShowPasscode((prev) => !prev)}
                    className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 inline-flex items-center justify-center cursor-pointer"
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'unclaimed' && (
                <div>
                  <label
                    htmlFor="owner-passcode-confirm-input"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.confirmPasscodeLabel}
                  </label>
                  <input
                    id="owner-passcode-confirm-input"
                    type={showPasscode ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder={t.confirmPasscodePlaceholder}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1348C4] focus:ring-2 focus:ring-[#1348C4]/15"
                  />
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="text-xs sm:text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-5 rounded-xl bg-[#1348C4] hover:bg-[#0F3A9E] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  {submitting
                    ? t.loggingIn
                    : mode === 'unclaimed'
                      ? t.claimButton
                      : t.loginButton}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
