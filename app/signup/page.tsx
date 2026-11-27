"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import {
  signup,
  googleAuth,
  sendPublicOtp,
  verifyPublicOtp,
} from '@/lib/auth';
import { useOtpCountdown } from '@/lib/useOtpCountdown';
import { flushPendingToolScore } from '@/lib/toolScores';
import { getSafeRedirectUrl, isSafeRedirectUrl } from '@/lib/safeRedirect';
import "@/app/components/landing/landing.css";
import { playfair, madisonSauvage, celinda } from "@/app/components/landing/fonts";

export default function Signup() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { secondsLeft, isCoolingDown, startCountdown, resetCountdown } = useOtpCountdown();

  const isEmailVerified = Boolean(verificationToken);

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (otpSent || verificationToken || otpCode) {
      setOtpSent(false);
      setOtpCode('');
      setVerificationToken('');
      setOtpMessage('');
      resetCountdown();
    }
  };

  const handleChangeVerifiedEmail = () => {
    setOtpSent(false);
    setOtpCode('');
    setVerificationToken('');
    setOtpMessage('');
    setError('');
    resetCountdown();
  };

  const handleGetOtp = async () => {
    setError('');
    setOtpMessage('');
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address first.');
      return;
    }

    setOtpSending(true);
    try {
      const res = await sendPublicOtp(trimmedEmail, 'REGISTER_VERIFICATION');
      setOtpSent(true);
      setOtpMessage(res.message || 'Verification code sent to your email.');
      startCountdown(res.cooldownSeconds);
    } catch (err: any) {
      if (err?.retryAfter) {
        setOtpSent(true);
        startCountdown(err.retryAfter);
      }
      setError(err?.message || 'Failed to send verification code.');
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    setOtpMessage('');
    const cleanedOtp = otpCode.trim();
    if (!/^\d{6}$/.test(cleanedOtp)) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    setOtpVerifying(true);
    try {
      const res = await verifyPublicOtp(
        email.trim(),
        'REGISTER_VERIFICATION',
        cleanedOtp,
      );
      setVerificationToken(res.verificationToken);
      setOtpMessage('Email verified successfully.');
      resetCountdown();
    } catch (err: any) {
      if (err?.retryAfter) {
        startCountdown(err.retryAfter);
      }
      setError(err?.message || 'Invalid or expired verification code.');
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!verificationToken) {
      setError('Please verify your email address with the 6-digit OTP before registering.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      // fire off the verified signup request
      await signup(firstName, lastName, email.trim(), password, verificationToken);

      const rawRedirect = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('redirect') : null;
      const safeRedirect = isSafeRedirectUrl(rawRedirect) ? rawRedirect.trim() : null;
      router.push(safeRedirect ? `/login?redirect=${encodeURIComponent(safeRedirect)}` : '/login');
    } catch (err: any) {
      // just echo whatever the backend complained about
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    if (!credentialResponse.credential) return;
    
    setError('');
    setLoading(true);
    
    try {
      const data = await googleAuth(credentialResponse.credential);
      if (data.user?.role === 'student') {
        await flushPendingToolScore();
      }
      const defaultDashboard = data.user.role === 'student'
        ? '/dashboard/student'
        : `/dashboard/${data.user.role === 'superadmin' ? 'super-admin' : data.user.role}`;
      const rawRedirect = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('redirect') : null;
      router.push(getSafeRedirectUrl(rawRedirect, defaultDashboard));
    } catch (err: any) {
      setError(err.message || 'Google signup failed.');
    } finally {
      setLoading(false);
    }
  };

  const rawRedirectParam =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('redirect')
      : null;
  const loginHref = isSafeRedirectUrl(rawRedirectParam)
    ? `/login?redirect=${encodeURIComponent(rawRedirectParam!.trim())}`
    : '/login';

  return (
    <div className={`min-h-screen flex flex-col justify-between bg-[#f4f1ea] text-[#16161a] selection:bg-[#e63946] selection:text-white px-4 py-8 sm:py-12 relative overflow-hidden lp ${playfair.variable} ${madisonSauvage.variable} ${celinda.variable}`}>
      {/* Ambient background glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-20 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-[#e63946]/10 to-transparent blur-3xl select-none"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -right-20 w-[500px] h-[500px] rounded-full bg-gradient-to-tl from-[#c9a35b]/15 to-transparent blur-3xl select-none"
      />

      {/* Top Bar */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between relative z-10 mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#5e5b54] hover:text-[#9e2a2b] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <Link href="/" className="inline-flex items-center gap-2 group" aria-label="EuropeBridge Home">
          <span aria-hidden className="flex h-4 w-1 flex-col overflow-hidden rounded-[1px]">
            <span className="flex-1 bg-[#16161a]" />
            <span className="flex-1 bg-[#9e2a2b]" />
            <span className="flex-1 bg-[#d4af37]" />
          </span>
          <span className="text-lg font-serif font-bold text-[#16161a] tracking-tight">
            Europe<span className="text-[#9e2a2b]">Bridge</span>
          </span>
        </Link>
      </header>

      {/* Main Signup Card */}
      <main className="max-w-md w-full mx-auto my-auto relative z-10">
        <div className="bg-white rounded-3xl border border-[#e5e0d3] p-6 sm:p-9 shadow-[0_20px_50px_rgba(22,22,26,0.06)] relative overflow-hidden">
          {/* Subtle German Tricolor Accent Ribbon */}
          <div className="absolute top-0 left-0 right-0 h-1.5 flex">
            <div className="flex-1 bg-[#16161a]" />
            <div className="flex-1 bg-[#9e2a2b]" />
            <div className="flex-1 bg-[#d4af37]" />
          </div>

          <div className="text-center mt-2 mb-6">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#16161a]">
              Create Account
            </h1>
            <p className="text-xs sm:text-[13px] text-[#5e5b54] mt-1.5 font-medium">
              Start your German education journey today
            </p>
          </div>

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-[#9e2a2b] px-4 py-3 rounded-2xl text-xs font-semibold flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#9e2a2b]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#4a4740] mb-1.5 ml-0.5">
                  First Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#787369] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    placeholder="First Name"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dcd7cb] bg-[#faf8f3] focus:bg-white focus:border-[#16161a] focus:outline-none text-xs sm:text-sm text-[#16161a] font-medium placeholder-[#9a958c] transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4a4740] mb-1.5 ml-0.5">
                  Last Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#787369] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    placeholder="Last Name"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dcd7cb] bg-[#faf8f3] focus:bg-white focus:border-[#16161a] focus:outline-none text-xs sm:text-sm text-[#16161a] font-medium placeholder-[#9a958c] transition-all"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4a4740] mb-1.5 ml-0.5">
                Email Address
              </label>
              <div className="flex flex-col sm:flex-row gap-2 items-stretch">
                <div className="relative flex-1 min-w-0">
                  <Mail className="w-4 h-4 text-[#787369] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    readOnly={isEmailVerified}
                    required
                    placeholder="you@example.com"
                    className={`w-full pl-10 py-2.5 rounded-xl border text-xs sm:text-sm font-medium placeholder-[#9a958c] focus:outline-none transition-all ${
                      isEmailVerified
                        ? 'bg-emerald-50/70 border-emerald-300 text-[#16161a] pr-20'
                        : 'border-[#dcd7cb] bg-[#faf8f3] focus:bg-white focus:border-[#16161a] text-[#16161a] pr-3.5'
                    }`}
                  />
                  {isEmailVerified && (
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  )}
                </div>

                {isEmailVerified ? (
                  <button
                    type="button"
                    onClick={handleChangeVerifiedEmail}
                    className="px-3.5 py-2.5 rounded-xl border border-[#dcd7cb] text-xs font-bold text-[#5e5b54] hover:text-[#16161a] hover:bg-[#faf8f3] transition-colors shrink-0 cursor-pointer"
                  >
                    Change
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleGetOtp}
                    disabled={otpSending || isCoolingDown || !email.trim()}
                    className="px-3.5 py-2.5 rounded-xl bg-[#16161a] hover:bg-[#9e2a2b] text-white text-xs font-bold transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    {otpSent ? <RefreshCw className="w-3.5 h-3.5" /> : <Mail className="w-3.5 h-3.5" />}
                    <span>
                      {otpSending
                        ? 'Sending...'
                        : otpSent
                          ? isCoolingDown
                            ? `Resend (${secondsLeft}s)`
                            : 'Resend OTP'
                          : 'Get OTP'}
                    </span>
                  </button>
                )}
              </div>

              {otpSent && !isEmailVerified && (
                <div className="mt-2.5 p-3 rounded-2xl bg-[#fbf8f3] border border-[#e5e0d3] space-y-2">
                  {otpMessage && (
                    <p className="text-[11px] font-semibold text-[#5e5b54]">{otpMessage}</p>
                  )}
                  <div className="flex flex-col xs:flex-row gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit OTP"
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#dcd7cb] bg-white focus:border-[#16161a] focus:outline-none font-mono text-sm font-bold tracking-[0.25em] text-center text-[#16161a] placeholder-[#9a958c] placeholder:tracking-normal placeholder:font-sans"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={otpVerifying || otpCode.length !== 6}
                      className="px-4 py-2 rounded-xl bg-[#9e2a2b] hover:bg-[#821f20] text-white text-xs font-bold transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{otpVerifying ? 'Verifying...' : 'Verify'}</span>
                    </button>
                  </div>
                </div>
              )}

              {isEmailVerified && (
                <p className="mt-1.5 ml-0.5 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Email verified. Complete your registration below.</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4a4740] mb-1.5 ml-0.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#787369] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-[#dcd7cb] bg-[#faf8f3] focus:bg-white focus:border-[#16161a] focus:outline-none text-xs sm:text-sm text-[#16161a] font-medium placeholder-[#9a958c] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-3 text-[#787369] hover:text-[#16161a] transition-colors cursor-pointer p-0.5"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4a4740] mb-1.5 ml-0.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#787369] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Re-enter your password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-[#dcd7cb] bg-[#faf8f3] focus:bg-white focus:border-[#16161a] focus:outline-none text-xs sm:text-sm text-[#16161a] font-medium placeholder-[#9a958c] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3.5 top-3 text-[#787369] hover:text-[#16161a] transition-colors cursor-pointer p-0.5"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !isEmailVerified}
              className="w-full py-3.5 px-4 rounded-xl bg-[#9e2a2b] hover:bg-[#821f20] text-white font-bold text-xs sm:text-sm transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{loading ? 'Creating Account...' : 'Create Student Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {!isEmailVerified && (
              <p className="text-center text-[11px] font-medium text-[#787369]">
                Verify your email with OTP first, or continue with Google below.
              </p>
            )}
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#ece7dd]" />
            </div>
            <div className="relative flex justify-center text-xs font-semibold">
              <span className="px-3 bg-white text-[#9a958c]">Or continue with</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex justify-center w-full [&>div]:w-full [&>div]:flex [&>div]:justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google Signup Failed')}
                theme="outline"
                size="large"
                width="100%"
                text="continue_with"
                shape="pill"
              />
            </div>
          </div>

          <p className="text-center text-xs font-semibold text-[#5e5b54] mt-6 pt-2 border-t border-[#f4f1ea]">
            Already have an account yet?{' '}
            <Link href={loginHref} className="text-[#9e2a2b] font-bold hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        {/* Security Assurance */}
        <div className="mt-5 text-center flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#787369]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2e7d46]" />
          <span>256-bit bank-grade SSL encrypted connection</span>
        </div>
      </main>

      <footer className="max-w-md w-full mx-auto text-center mt-6 relative z-10">
        <p className="text-[11px] font-medium text-[#9a958c]">
          &copy; {new Date().getFullYear()} EuropeBridge Education. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
