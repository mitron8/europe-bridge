"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import {
  signup,
  googleAuth,
  sendPublicOtp,
  verifyPublicOtp,
} from '@/lib/auth';
import { useOtpCountdown } from '@/lib/useOtpCountdown';
import { getSafeRedirectUrl, isSafeRedirectUrl } from '@/lib/safeRedirect';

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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center neu-bg px-4 py-12 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-germany-red/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-germany-gold/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Back to Home Link */}
      <div className="max-w-md w-full mb-6 flex items-center justify-between z-10">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-germany-red transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <Link href="/" className="inline-flex items-center gap-2 font-display text-xl text-germany-black">
          <span>Europe<span className="text-germany-red">Bridge</span></span>
        </Link>
      </div>

      {/* Main Signup Card */}
      <div className="max-w-md w-full bg-white neu-card p-8 relative z-10 overflow-hidden shadow-[12px_12px_30px_rgba(210,205,195,0.6)]">
        {/* Tricolor Header Strip */}
        <div className="absolute top-0 left-0 w-full h-2 flex">
          <div className="flex-1 bg-germany-black"></div>
          <div className="flex-1 bg-germany-red"></div>
          <div className="flex-1 bg-germany-gold"></div>
        </div>

        <div className="text-center mt-2 mb-6">
          <h1 className="text-3xl font-display text-germany-black">Create Account</h1>
          <p className="text-gray-500 font-bold text-xs mt-1">Start your German education journey today</p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border-2 border-germany-red text-red-700 px-4 py-2.5 rounded-xl font-bold text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold text-germany-black mb-1 ml-1">First Name</label>
              <input 
                type="text" 
                value={firstName} 
                onChange={(e) => setFirstName(e.target.value)} 
                required 
                placeholder="First Name" 
                className="w-full px-4 py-2.5 neu-input font-bold text-germany-black text-sm placeholder-gray-400" 
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-germany-black mb-1 ml-1">Last Name</label>
              <input 
                type="text" 
                value={lastName} 
                onChange={(e) => setLastName(e.target.value)} 
                required 
                placeholder="Last Name" 
                className="w-full px-4 py-2.5 neu-input font-bold text-germany-black text-sm placeholder-gray-400" 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-germany-black mb-1 ml-1">Email Address</label>
            <div className="flex gap-2 items-stretch">
              <div className="relative flex-1">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  readOnly={isEmailVerified}
                  required
                  placeholder="you@example.com"
                  className={`w-full px-4 py-2.5 neu-input font-bold text-germany-black text-sm placeholder-gray-400 ${
                    isEmailVerified ? 'bg-emerald-50/60 border-emerald-300 pr-20' : ''
                  }`}
                />
                {isEmailVerified && (
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified
                  </span>
                )}
              </div>

              {isEmailVerified ? (
                <button
                  type="button"
                  onClick={handleChangeVerifiedEmail}
                  className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-extrabold text-gray-600 hover:text-germany-black hover:border-gray-400 transition-colors shrink-0 cursor-pointer"
                >
                  Change
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleGetOtp}
                  disabled={otpSending || isCoolingDown || !email.trim()}
                  className="px-3.5 py-2 rounded-xl bg-germany-black hover:bg-germany-red text-white text-xs font-extrabold transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1.5"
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
              <div className="mt-2.5 p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                {otpMessage && (
                  <p className="text-[11px] font-bold text-gray-700">{otpMessage}</p>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    className="flex-1 px-3 py-2 neu-input font-mono text-sm font-bold tracking-[0.25em] text-germany-black placeholder-gray-400 placeholder:tracking-normal placeholder:font-sans"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={otpVerifying || otpCode.length !== 6}
                    className="px-4 py-2 rounded-xl bg-germany-red hover:bg-red-700 text-white text-xs font-extrabold transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{otpVerifying ? 'Verifying...' : 'Verify'}</span>
                  </button>
                </div>
              </div>
            )}

            {isEmailVerified && (
              <p className="mt-1.5 ml-1 text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Email verified. Complete your registration below.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-extrabold text-germany-black mb-1 ml-1">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              placeholder="••••••••" 
              className="w-full px-4 py-2.5 neu-input font-bold text-germany-black text-sm placeholder-gray-400" 
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-germany-black mb-1 ml-1">Confirm Password</label>
            <input 
              type="password" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              required 
              placeholder="••••••••" 
              className="w-full px-4 py-2.5 neu-input font-bold text-germany-black text-sm placeholder-gray-400" 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading || !isEmailVerified}
            className="w-full neu-btn-primary py-3 px-4 font-bold text-base cursor-pointer flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>{loading ? 'Creating Account...' : 'Register'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          {!isEmailVerified && (
            <p className="text-center text-[11px] font-semibold text-gray-500">
              Verify your email with OTP first, or continue with Google below.
            </p>
          )}
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
          <div className="relative flex justify-center text-xs font-bold"><span className="px-3 bg-white text-gray-400">Or continue with</span></div>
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
            />
          </div>
        </div>

        <p className="text-center text-xs font-bold text-gray-500 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-germany-red font-extrabold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
