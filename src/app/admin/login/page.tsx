'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  Lock,
  User,
  KeyRound,
  AlertCircle,
  Eye,
  EyeOff,
  Store,
  CheckCircle2,
  Mail,
  ArrowLeft,
} from 'lucide-react';

type PortalMode = 'setup' | 'login' | 'forgot_request' | 'forgot_verify';

export default function AdminLoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<PortalMode>('login');
  const [gmailRecoveryEnabled, setGmailRecoveryEnabled] = useState(false);

  // Login Form
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // First-Time Setup Fields
  const [setupKey, setSetupKey] = useState('');
  const [fullName, setFullName] = useState('Shop Owner');
  const [setupEmail, setSetupEmail] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Forgot-Password OTP Fields
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [smtpHelp, setSmtpHelp] = useState(false);

  useEffect(() => {
    fetch('/api/admin/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          router.replace('/admin');
        } else {
          setMode(data.needsSetup ? 'setup' : 'login');
          setGmailRecoveryEnabled(Boolean(data.gmailRecoveryEnabled));
          setChecking(false);
        }
      })
      .catch(() => setChecking(false));
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSmtpHelp(false);
    setSubmitting(true);

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.needsSetup) setMode('setup');
        throw new Error(data.message || 'Authentication failed');
      }
      router.replace('/admin');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          setupKey,
          username,
          full_name: fullName,
          email: setupEmail.trim() || undefined,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Setup failed');
      }
      router.replace('/admin');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Setup failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSmtpHelp(false);

    if (!resetIdentifier.trim()) {
      setError('Please enter your registered Gmail address or username.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: resetIdentifier.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.smtpUnconfigured) setSmtpHelp(true);
        throw new Error(data.message || 'Could not send reset code.');
      }

      setSuccessMsg(data.message);
      setOtpCode('');
      setNewPassword('');
      setConfirmNewPassword('');
      setMode('forgot_verify');
    } catch (err: any) {
      setError(err.message || 'Could not send reset code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAndReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Please enter the 6-digit numeric code sent to your Gmail.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: resetIdentifier.trim(),
          otp: otpCode.trim(),
          new_password: newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Code verification failed.');
      }

      setUsername(resetIdentifier.trim());
      setPassword('');
      setSuccessMsg(data.message || 'Password updated! Sign in with your new password.');
      setMode('login');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-300 flex items-center justify-center p-4 text-xs">
        Verifying security session...
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#0c1a14] flex flex-col items-center justify-center p-4 text-stone-100"
      style={{
        backgroundColor: '#0c1a14',
        backgroundImage: 'linear-gradient(135deg, #062c1c 0%, #0f172a 55%, #0c0a09 100%)',
      }}
    >
      <div className="w-full max-w-md bg-white text-stone-900 border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-800 flex items-center justify-center mx-auto">
            {mode === 'forgot_request' || mode === 'forgot_verify' ? (
              <Mail className="w-6 h-6" />
            ) : (
              <ShieldCheck className="w-6 h-6" />
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-stone-900">
            {mode === 'setup'
              ? 'Owner First-Time Security Setup'
              : mode === 'forgot_request'
              ? 'Reset Password via Gmail Code'
              : mode === 'forgot_verify'
              ? 'Enter 6-Digit Gmail Code'
              : 'NKP Staff & Owner Portal'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 font-medium">
            New Kharel Kirana Pasal • Protected Administration Panel
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-900 p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <p>{successMsg}</p>
          </div>
        )}

        {smtpHelp && (
          <div className="bg-amber-50 border border-amber-300 text-amber-950 p-3.5 rounded-xl text-xs space-y-1.5">
            <p className="font-bold">How to activate live Gmail One-Time Codes:</p>
            <p className="leading-relaxed">
              Add <code className="bg-amber-100 px-1 rounded font-bold">SMTP_GMAIL_USER</code> and{' '}
              <code className="bg-amber-100 px-1 rounded font-bold">SMTP_GMAIL_APP_PASSWORD</code> (16-char Google App Password) to{' '}
              <code className="bg-amber-100 px-1 rounded">.env.local</code>, or run{' '}
              <code className="bg-amber-100 px-1 rounded font-bold">npm run reset-owner</code> in PowerShell on this PC.
            </p>
          </div>
        )}

        {mode === 'setup' && (
          <form onSubmit={handleSetup} className="space-y-4 text-sm">
            <div className="bg-amber-50 border border-amber-300 text-amber-950 p-3.5 rounded-xl space-y-1">
              <p className="font-bold text-xs flex items-center gap-1.5 text-amber-900">
                <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                One-Time Setup Required
              </p>
              <p className="text-xs leading-relaxed text-amber-900">
                Copy the one-time setup key from{' '}
                <code className="bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded font-bold text-amber-950">
                  data/.setup-key.txt
                </code>{' '}
                (or <code className="bg-amber-100 px-1 rounded font-bold">ADMIN_SETUP_KEY</code>) to create your private Owner account.
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 block">One-Time Setup Key *</label>
              <input
                type="text"
                required
                placeholder="Paste setup key from data/.setup-key.txt"
                value={setupKey}
                onChange={(e) => setSetupKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 font-mono text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-800 block">Owner Username *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. kharelowner"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-800 block">Display Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 block">
                Recovery Gmail Address (Recommended for Sign-In &amp; Password Reset)
              </label>
              <input
                type="email"
                placeholder="e.g. yourshop@gmail.com"
                value={setupEmail}
                onChange={(e) => setSetupEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 block">Strong Password (min 8 chars) *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  placeholder="Create a strong private password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-900"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 block">Confirm Password *</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow-md transition-all disabled:opacity-50"
            >
              {submitting ? 'Securing Owner Account...' : 'Complete Setup & Enter Admin Panel'}
            </button>
          </form>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4 text-sm">
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 block">
                Username or Gmail Address
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="Enter username or registered Gmail"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-stone-800 block">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setSuccessMsg('');
                    setSmtpHelp(false);
                    if (username.trim()) setResetIdentifier(username.trim());
                    setMode('forgot_request');
                  }}
                  className="text-xs font-bold text-emerald-800 hover:text-emerald-900 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-900"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow-md transition-all disabled:opacity-50"
            >
              {submitting ? 'Signing In...' : 'Sign In to Admin Panel'}
            </button>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-950 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                Protected by scrypt hashing, HMAC-signed HttpOnly session cookies, brute-force lockout, and security audit logging.
              </span>
            </div>
          </form>
        )}

        {mode === 'forgot_request' && (
          <form onSubmit={handleSendResetCode} className="space-y-4 text-sm">
            <p className="text-xs text-stone-700 leading-relaxed">
              Enter the Gmail address (or username) linked to your shop account. We will send a <strong>6-digit one-time code</strong> valid for 10 minutes.
            </p>

            {!gmailRecoveryEnabled && (
              <div className="bg-stone-100 border border-stone-300 text-stone-800 p-3 rounded-xl text-xs leading-relaxed">
                <strong>Note:</strong> Gmail SMTP is not yet configured in <code className="font-mono">.env.local</code>. Add <code className="font-mono">SMTP_GMAIL_USER</code> &amp; <code className="font-mono">SMTP_GMAIL_APP_PASSWORD</code> to enable sending live codes, or run <code className="font-mono font-bold">npm run reset-owner</code> locally.
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 block">
                Registered Gmail Address or Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="yourshop@gmail.com or username"
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow-md transition-all disabled:opacity-50"
            >
              {submitting ? 'Sending 6-Digit Code...' : 'Send 6-Digit Gmail Code'}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setSuccessMsg('');
                  setSmtpHelp(false);
                  setMode('login');
                }}
                className="inline-flex items-center gap-1 font-bold text-stone-700 hover:text-stone-950"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('forgot_verify');
                }}
                className="font-bold text-emerald-800 hover:underline"
              >
                Already have a code?
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot_verify' && (
          <form onSubmit={handleVerifyAndReset} className="space-y-4 text-sm">
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 block">Account (Gmail / Username)</label>
              <input
                type="text"
                required
                value={resetIdentifier}
                onChange={(e) => setResetIdentifier(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 block">6-Digit Gmail Verification Code</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                placeholder="123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 font-mono text-center text-lg tracking-widest font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 block">New Password (min 8 chars)</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                placeholder="Enter new strong password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 block">Confirm New Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                placeholder="Re-enter new password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow-md transition-all disabled:opacity-50"
            >
              {submitting ? 'Verifying Code...' : 'Verify Code & Reset Password'}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('forgot_request');
                }}
                className="inline-flex items-center gap-1 font-bold text-stone-700 hover:text-stone-950"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Request New Code
              </button>

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('login');
                }}
                className="font-bold text-emerald-800 hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-xs text-stone-600 font-medium">
          <Link href="/" className="hover:text-emerald-700 inline-flex items-center gap-1">
            <Store className="w-3.5 h-3.5" />
            Return to Customer Storefront
          </Link>
          <span>Tulsipur-9, Beluwa</span>
        </div>
      </div>
    </div>
  );
}
