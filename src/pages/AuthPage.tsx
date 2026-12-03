import React, { useState } from 'react';
import { ArrowLeft, Compass, Loader2 } from 'lucide-react';
import { BrandMark } from '../components/Logo';
import { authApi } from '../services/api';
import { useCareer } from '../context/CareerContext';

type AuthMode = 'login' | 'signup' | 'forgot';

export function AuthPage({
  initialMode = 'login',
  onBack,
}: {
  initialMode?: AuthMode;
  onBack: () => void;
}) {
  const { login, signup, loginDemo, busyAction } = useCareer();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStage, setResetStage] = useState<'request' | 'confirm'>('request');
  const [previewCodeNote, setPreviewCodeNote] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalSuccess(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else if (mode === 'signup') {
        await signup(name, email, password);
      } else if (mode === 'forgot') {
        if (resetStage === 'request') {
          const res = await authApi.forgotPassword(email);
          setLocalSuccess(res.message);
          if (res.previewResetCode) {
            setPreviewCodeNote(res.previewResetCode);
            setResetCode(res.previewResetCode);
          }
          setResetStage('confirm');
        } else {
          const res = await authApi.resetPassword({
            email,
            code: resetCode,
            newPassword,
          });
          setLocalSuccess(res.message);
          setMode('login');
          setResetStage('request');
          setPreviewCodeNote(null);
        }
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex flex-col justify-between p-6">
      <div className="max-w-md w-full mx-auto pt-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      </div>

      <div className="max-w-md w-full mx-auto my-8 bg-white border border-slate-200/90 rounded-2xl p-8 shadow-sm">
        <BrandMark />

        <h1 className="font-display text-2xl font-bold text-slate-900 mt-6">
          {mode === 'login'
            ? 'Welcome back'
            : mode === 'signup'
            ? 'Create your student account'
            : 'Reset your password'}
        </h1>
        <p className="text-sm text-slate-600 mt-1.5">
          {mode === 'login'
            ? 'Sign in to continue your career roadmap and weekly action plan.'
            : mode === 'signup'
            ? 'Build your personalised CareerOS profile in under 2 minutes.'
            : 'Enter your email to generate a temporary reset code.'}
        </p>

        {/* Demo Quick Access */}
        <div className="mt-5 p-4 rounded-xl bg-[#F5F2FF] border border-violet-200/80">
          <p className="text-xs font-medium text-violet-900">
            Hackathon Evaluator or Exploring?
          </p>
          <p className="text-xs text-violet-700 mt-1">
            Launch Rahul’s preloaded B.Tech 2nd-Year Full Stack Developer journey.
          </p>
          <button
            type="button"
            disabled={Boolean(busyAction) || submitting}
            onClick={() => loginDemo()}
            className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2 px-4 bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>{busyAction ? busyAction : 'Continue as Demo Student (Rahul)'}</span>
          </button>
        </div>

        {localError && (
          <div
            role="alert"
            className="mt-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
          >
            {localError}
          </div>
        )}

        {localSuccess && (
          <div className="mt-5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
            {localSuccess}
            {previewCodeNote && (
              <p className="mt-1 font-mono font-bold text-emerald-950">
                Preview Reset Code: {previewCodeNote}
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Priya Nair"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@university.edu"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setLocalError(null);
                      setLocalSuccess(null);
                    }}
                    className="text-xs font-medium text-violet-700 hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>
          )}

          {mode === 'forgot' && resetStage === 'confirm' && (
            <>
              <div>
                <label htmlFor="reset-code" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Reset Code
                </label>
                <input
                  id="reset-code"
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="6-character code"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                />
              </div>
              <div>
                <label htmlFor="new-pw" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  New Password
                </label>
                <input
                  id="new-pw"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting || Boolean(busyAction)}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {mode === 'login'
                ? 'Log In'
                : mode === 'signup'
                ? 'Create Account'
                : resetStage === 'request'
                ? 'Send Reset Code'
                : 'Update Password'}
            </span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
          {mode === 'login' ? (
            <>
              New to CareerOS AI?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setLocalError(null);
                  setLocalSuccess(null);
                }}
                className="font-semibold text-violet-700 hover:underline cursor-pointer"
              >
                Sign up free
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setResetStage('request');
                  setLocalError(null);
                  setLocalSuccess(null);
                }}
                className="font-semibold text-violet-700 hover:underline cursor-pointer"
              >
                Log in
              </button>
            </>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">CareerOS AI · Discover. Learn. Build. Achieve.</p>
    </div>
  );
}
