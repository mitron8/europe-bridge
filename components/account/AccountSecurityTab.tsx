"use client";

import React, { useState } from 'react';
import { Skeleton } from '@/components/ui/DashboardSkeleton';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  resetDashboardPasswordWithOtp,
  sendDashboardPasswordOtp,
  verifyDashboardPasswordOtp,
} from '@/lib/auth';
import { useOtpCountdown } from '@/lib/useOtpCountdown';

interface AccountSecurityTabProps {
  loadingSecurity: boolean;
  hasPassword: boolean;
  securitySuccess: string | null;
  securityError: string | null;
  securitySaving: boolean;
  showCurrentPass: boolean;
  showNewPass: boolean;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  onToggleShowCurrentPass: () => void;
  onToggleShowNewPass: () => void;
  onCurrentPasswordChange: (val: string) => void;
  onNewPasswordChange: (val: string) => void;
  onConfirmPasswordChange: (val: string) => void;
  onSave: (e: React.FormEvent) => void;
  onPasswordSetViaOtp?: () => void;
}

export function AccountSecurityTab({
  loadingSecurity,
  hasPassword,
  securitySuccess,
  securityError,
  securitySaving,
  showCurrentPass,
  showNewPass,
  currentPassword,
  newPassword,
  confirmPassword,
  onToggleShowCurrentPass,
  onToggleShowNewPass,
  onCurrentPasswordChange,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onSave,
  onPasswordSetViaOtp,
}: AccountSecurityTabProps) {
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotStep, setForgotStep] = useState<'send' | 'verify' | 'reset'>('send');
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showForgotNew, setShowForgotNew] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotInfo, setForgotInfo] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);
  const { secondsLeft, isCoolingDown, startCountdown, resetCountdown } = useOtpCountdown();

  const openForgotMode = () => {
    setForgotMode(true);
    setForgotStep('send');
    setOtpCode('');
    setVerificationToken('');
    setForgotNewPassword('');
    setForgotConfirmPassword('');
    setForgotError(null);
    setForgotInfo(null);
    setLocalSuccess(null);
  };

  const closeForgotMode = () => {
    setForgotMode(false);
    setForgotStep('send');
    setOtpCode('');
    setVerificationToken('');
    setForgotError(null);
    setForgotInfo(null);
    resetCountdown();
  };

  const handleSendDashboardOtp = async () => {
    setForgotError(null);
    setForgotInfo(null);
    setForgotLoading(true);
    try {
      const res = await sendDashboardPasswordOtp();
      setOtpEmail(res.email);
      setForgotInfo(res.message || 'Verification code sent to your email.');
      startCountdown(res.cooldownSeconds);
      setForgotStep('verify');
    } catch (err: any) {
      if (err?.retryAfter) {
        startCountdown(err.retryAfter);
      }
      setForgotError(err?.message || 'Failed to send verification code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleVerifyDashboardOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotInfo(null);
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setForgotError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await verifyDashboardPasswordOtp(otpCode.trim());
      setVerificationToken(res.verificationToken);
      setForgotStep('reset');
      resetCountdown();
    } catch (err: any) {
      if (err?.retryAfter) {
        startCountdown(err.retryAfter);
      }
      setForgotError(err?.message || 'Invalid or expired verification code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetDashboardPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    if (forgotNewPassword.length < 6) {
      setForgotError('New password must be at least 6 characters long.');
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setForgotError('New password and confirmation do not match.');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await resetDashboardPasswordWithOtp(
        verificationToken,
        forgotNewPassword,
      );
      closeForgotMode();
      onPasswordSetViaOtp?.();
      setLocalSuccess(res.message || 'Password set successfully via email OTP.');
    } catch (err: any) {
      setForgotError(err?.message || 'Failed to reset password.');
    } finally {
      setForgotLoading(false);
    }
  };

  const activeSuccess = localSuccess || securitySuccess;

  return (
    <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8 space-y-6 shadow-2xs">
      <div>
        <h2 className="text-base font-bold text-germany-black dark:text-white flex items-center gap-2">
          <Lock className="w-4 h-4 text-germany-red" />
          <span>Password &amp; Authentication</span>
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Secure your account credentials and enable direct email &amp; password authentication.
        </p>
      </div>

      {loadingSecurity ? (
        <div className="max-w-xl space-y-4">
          <Skeleton className="h-4 w-48 rounded-md" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      ) : forgotMode ? (
        <div className="max-w-xl space-y-4">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-germany-black dark:text-white">
              <KeyRound className="w-4 h-4 text-germany-red" />
              <span>{hasPassword ? 'Reset Password via Email OTP' : 'Set Password via Email OTP'}</span>
            </div>
            <button
              type="button"
              onClick={closeForgotMode}
              className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-germany-red cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>

          {forgotError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-germany-red shrink-0" />
              <span>{forgotError}</span>
            </div>
          )}

          {forgotInfo && (
            <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs font-medium">
              {forgotInfo}
              {otpEmail ? ` (${otpEmail})` : ''}
            </div>
          )}

          {forgotStep === 'send' && (
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 space-y-3">
              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                We will send a 6-digit verification code to your registered account email. Once verified, you can set a new password without entering your current password.
              </p>
              <button
                type="button"
                disabled={forgotLoading || isCoolingDown}
                onClick={handleSendDashboardOtp}
                className="px-5 py-2.5 rounded-xl bg-germany-red hover:bg-red-700 text-white font-bold text-xs transition-all cursor-pointer inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {forgotLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending OTP...</span>
                  </>
                ) : isCoolingDown ? (
                  <span>Wait {secondsLeft}s before retry</span>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    <span>Send OTP to My Email</span>
                  </>
                )}
              </button>
            </div>
          )}

          {forgotStep === 'verify' && (
            <form onSubmit={handleVerifyDashboardOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Enter 6-Digit Verification Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 rounded-xl text-center font-mono text-lg font-bold tracking-[0.35em] text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
                />
              </div>

              <div className="flex items-center justify-between gap-3 flex-wrap">
                <button
                  type="submit"
                  disabled={forgotLoading || otpCode.length !== 6}
                  className="px-5 py-2.5 rounded-xl bg-germany-red hover:bg-red-700 text-white font-bold text-xs transition-all cursor-pointer inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {forgotLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Verify OTP</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={forgotLoading || isCoolingDown}
                  onClick={handleSendDashboardOtp}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-germany-red hover:underline disabled:text-gray-400 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{isCoolingDown ? `Resend OTP in ${secondsLeft}s` : 'Resend OTP'}</span>
                </button>
              </div>
            </form>
          )}

          {forgotStep === 'reset' && (
            <form onSubmit={handleResetDashboardPassword} className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>OTP verified for {otpEmail}. Choose your new password below.</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center justify-between">
                  <span>New Password</span>
                  <span className="text-[10px] text-gray-400 font-medium">Minimum 6 characters</span>
                </label>
                <div className="relative">
                  <input
                    type={showForgotNew ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={forgotNewPassword}
                    onChange={(e) => setForgotNewPassword(e.target.value)}
                    placeholder="Enter strong new password"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 rounded-xl text-xs sm:text-sm font-semibold text-germany-black dark:text-white focus:outline-none focus:border-germany-red pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowForgotNew(!showForgotNew)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                  >
                    {showForgotNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={forgotConfirmPassword}
                  onChange={(e) => setForgotConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 rounded-xl text-xs sm:text-sm font-semibold text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
                />
              </div>

              <button
                type="submit"
                disabled={forgotLoading}
                className="px-6 py-2.5 rounded-xl bg-germany-red hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition-all shadow-xs cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
              >
                {forgotLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Password...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Reset Password</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      ) : !hasPassword ? (
            <div className="p-5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs space-y-3 max-w-xl">
              <div className="flex items-center gap-2 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Email OTP Verification Required (Google Account)</span>
              </div>
              <p className="leading-relaxed font-medium">
                You signed in with Google and do not have a password yet. Verify your registered email with a 6-digit OTP to set a password and enable direct email &amp; password sign-in.
              </p>
              <button
                type="button"
                onClick={openForgotMode}
                className="px-5 py-2.5 rounded-xl bg-germany-red hover:bg-red-700 text-white font-bold text-xs transition-all shadow-xs cursor-pointer inline-flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                <span>Verify Email &amp; Set Password</span>
              </button>
            </div>
          ) : (
            <>
              <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Password protection is active on your account.</span>
                </div>
                <button
                  type="button"
                  onClick={openForgotMode}
                  className="text-germany-red hover:underline font-bold text-[11px] cursor-pointer"
                >
                  Forgot current password? Reset via OTP &rarr;
                </button>
              </div>

              {activeSuccess && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{activeSuccess}</span>
                </div>
              )}

              {securityError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-germany-red shrink-0" />
                  <span>{securityError}</span>
                </div>
              )}

              <form onSubmit={onSave} className="space-y-4 max-w-xl">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center justify-between">
                    <span>Current Password</span>
                    <button
                      type="button"
                      onClick={openForgotMode}
                      className="text-[10px] text-germany-red hover:underline font-medium cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPass ? 'text' : 'password'}
                      required
                      value={currentPassword}
                      onChange={(e) => onCurrentPasswordChange(e.target.value)}
                      placeholder="Enter your current password"
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 rounded-xl text-xs sm:text-sm font-semibold text-germany-black dark:text-white focus:outline-none focus:border-germany-red focus:bg-white dark:focus:bg-[#111622] transition-colors pr-10"
                    />
                    <button
                      type="button"
                      onClick={onToggleShowCurrentPass}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    >
                      {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center justify-between">
                    <span>New Password</span>
                    <span className="text-[10px] text-gray-400 font-medium">Minimum 6 characters</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => onNewPasswordChange(e.target.value)}
                      placeholder="Enter strong new password"
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 rounded-xl text-xs sm:text-sm font-semibold text-germany-black dark:text-white focus:outline-none focus:border-germany-red focus:bg-white dark:focus:bg-[#111622] transition-colors pr-10"
                    />
                    <button
                      type="button"
                      onClick={onToggleShowNewPass}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    >
                      {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => onConfirmPasswordChange(e.target.value)}
                    placeholder="Confirm your new password"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 rounded-xl text-xs sm:text-sm font-semibold text-germany-black dark:text-white focus:outline-none focus:border-germany-red focus:bg-white dark:focus:bg-[#111622] transition-colors"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={securitySaving}
                    className="px-6 py-2.5 rounded-xl bg-germany-red hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition-all shadow-xs cursor-pointer flex items-center gap-2 disabled:opacity-60"
                  >
                    {securitySaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Update Password</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
    </div>
  );
}
