"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import {
  resetPasswordWithOtp,
  sendPublicOtp,
  verifyPublicOtp,
} from '@/lib/auth';
import { useOtpCountdown } from '@/lib/useOtpCountdown';
import "@/app/components/landing/landing.css";
import { playfair, madisonSauvage, celinda } from "@/app/components/landing/fonts";

type Step = 'email' | 'otp' | 'reset' | 'done';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { secondsLeft, isCoolingDown, startCountdown, resetCountdown } = useOtpCountdown();

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setInfoMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your registered email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await sendPublicOtp(trimmedEmail, 'PASSWORD_RESET');
      setInfoMessage(res.message);
      startCountdown(res.cooldownSeconds);
      setStep('otp');
    } catch (err: any) {
      if (err?.retryAfter) {
        startCountdown(err.retryAfter);
      }
      setError(err?.message || 'Unable to send verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    setLoading(true);
    try {
      const res = await verifyPublicOtp(email.trim(), 'PASSWORD_RESET', otp.trim());
      setVerificationToken(res.verificationToken);
      setStep('reset');
    } catch (err: any) {
      if (err?.retryAfter) {
        startCountdown(err.retryAfter);
      }
      setError(err?.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setLoading(true);
    try {
      await resetPasswordWithOtp(verificationToken, newPassword);
      setVerificationToken('');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      resetCountdown();
      setStep('done');
    } catch (err: any) {
      setError(err?.message || 'Unable to reset password. Your verification may have expired.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetFlow = () => {
    setError('');
    setInfoMessage('');
    setOtp('');
    setVerificationToken('');
    resetCountdown();
    setStep('email');
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between bg-[#f4f1ea] text-[#16161a] selection:bg-[#e63946] selection:text-white px-4 py-8 sm:py-12 relative overflow-hidden lp ${playfair.variable} ${madisonSauvage.variable} ${celinda.variable}`}>
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-20 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-[#e63946]/10 to-transparent blur-3xl select-none"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -right-20 w-[500px] h-[500px] rounded-full bg-gradient-to-tl from-[#c9a35b]/15 to-transparent blur-3xl select-none"
      />

      <header className="max-w-md w-full mx-auto flex items-center justify-between relative z-10 mb-6">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#5e5b54] hover:text-[#9e2a2b] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Login</span>
        </Link>

        <Link href="/" className="inline-flex items-center group" aria-label="EuropeBridge Home">
          <Image
            src="/logo.png"
            alt="EuropeBridge"
            width={160}
            height={32}
            priority
            className="h-7 w-auto object-contain"
          />
        </Link>
      </header>

      <main className="max-w-md w-full mx-auto my-auto relative z-10">
        <div className="bg-white rounded-3xl border border-[#16161a]/10 shadow-[0_24px_60px_-15px_rgba(22,22,26,0.12)] p-6 sm:p-9 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 flex">
            <div className="flex-1 bg-[#16161a]"></div>
            <div className="flex-1 bg-[#9e2a2b]"></div>
            <div className="flex-1 bg-[#d4a373]"></div>
          </div>
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fdf2f2] border border-[#9e2a2b]/20 px-3 py-1 mb-3">
              <KeyRound className="w-3.5 h-3.5 text-[#9e2a2b]" />
              <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#9e2a2b]">
                Password Recovery
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#16161a] leading-tight">
              {step === 'email' && 'Reset your password'}
              {step === 'otp' && 'Enter verification code'}
              {step === 'reset' && 'Choose a new password'}
              {step === 'done' && 'Password updated'}
            </h1>
            <p className="text-sm text-[#5e5b54] mt-1.5">
              {step === 'email' && 'Enter your email address and we will send a 6-digit verification code.'}
              {step === 'otp' && 'Verify the 6-digit code sent to your inbox to unlock password reset.'}
              {step === 'reset' && 'Email verified. Set a strong new password without needing your old one.'}
              {step === 'done' && 'Your password has been updated securely.'}
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-red-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && step === 'otp' && (
            <div className="mb-5 p-3.5 rounded-xl bg-amber-50/70 border border-[#c9a35b]/30 text-[#5e5b54] text-xs font-medium">
              {infoMessage}
            </div>
          )}

          {step === 'email' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5e5b54] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5e5b54]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-[#f4f1ea]/60 border border-[#16161a]/15 rounded-xl text-sm font-medium text-[#16161a] focus:outline-none focus:border-[#9e2a2b] focus:ring-2 focus:ring-[#9e2a2b]/10 transition-all placeholder:text-[#5e5b54]/40"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || isCoolingDown}
                className="w-full py-3.5 rounded-full bg-[#16161a] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#9e2a2b] transition-all shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? 'Sending Code...' : isCoolingDown ? `Wait ${secondsLeft}s` : 'Go — Send OTP'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5e5b54]">
                    6-Digit OTP Code
                  </label>
                  <button
                    type="button"
                    onClick={handleResetFlow}
                    className="text-[11px] font-bold text-[#9e2a2b] hover:underline cursor-pointer"
                  >
                    Change email
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full px-4 py-3 bg-[#f4f1ea]/60 border border-[#16161a]/15 rounded-xl text-center font-mono text-xl font-bold tracking-[0.4em] text-[#16161a] focus:outline-none focus:border-[#9e2a2b] focus:ring-2 focus:ring-[#9e2a2b]/10 transition-all placeholder:text-[#5e5b54]/30"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-3.5 rounded-full bg-[#16161a] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#9e2a2b] transition-all shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#16161a]/10 text-xs">
                <span className="text-[#5e5b54]">Didn&apos;t receive the code?</span>
                <button
                  type="button"
                  disabled={loading || isCoolingDown}
                  onClick={() => handleSendOtp()}
                  className="inline-flex items-center gap-1.5 font-bold text-[#9e2a2b] hover:underline disabled:text-[#5e5b54]/60 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {isCoolingDown ? `Resend in ${secondsLeft}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-emerald-800 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="min-w-0 break-all">Verified email: {email.trim()}</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5e5b54] mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#5e5b54]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-11 py-3 bg-[#f4f1ea]/60 border border-[#16161a]/15 rounded-xl text-sm font-medium text-[#16161a] focus:outline-none focus:border-[#9e2a2b] focus:ring-2 focus:ring-[#9e2a2b]/10 transition-all placeholder:text-[#5e5b54]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5e5b54]/60 hover:text-[#16161a] transition-colors cursor-pointer"
                    aria-label={showNew ? 'Hide password' : 'Show password'}
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5e5b54] mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#5e5b54]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full pl-10 pr-11 py-3 bg-[#f4f1ea]/60 border border-[#16161a]/15 rounded-xl text-sm font-medium text-[#16161a] focus:outline-none focus:border-[#9e2a2b] focus:ring-2 focus:ring-[#9e2a2b]/10 transition-all placeholder:text-[#5e5b54]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5e5b54]/60 hover:text-[#16161a] transition-colors cursor-pointer"
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-[#16161a] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#9e2a2b] transition-all shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? 'Updating Password...' : 'Set New Password'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          )}

          {step === 'done' && (
            <div className="space-y-5 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <p className="text-sm text-[#5e5b54]">
                You can now sign in using your new password.
              </p>
              <Link
                href="/login"
                className="w-full py-3.5 rounded-full bg-[#16161a] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#9e2a2b] transition-all shadow-md"
              >
                <span>Return to Login</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </main>

      <footer className="max-w-md w-full mx-auto mt-8 text-center relative z-10">
        <div className="inline-flex items-center gap-2 text-[11px] font-medium text-[#5e5b54]/80">
          <ShieldCheck className="w-3.5 h-3.5 text-[#c9a35b]" />
          <span>Protected by cryptographically signed OTP sessions.</span>
        </div>
      </footer>
    </div>
  );
}
