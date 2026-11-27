"use client";

import React, { useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Loader2, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { sendAccountEmailOtp, verifyAccountEmailOtp } from '@/lib/auth';
import { useOtpCountdown } from '@/lib/useOtpCountdown';

interface AccountProfileTabProps {
  firstName: string;
  lastName: string;
  email: string;
  originalEmail: string;
  emailVerificationToken: string;
  phone: string;
  profileSuccess: string | null;
  profileError: string | null;
  profileSaving: boolean;
  onFirstNameChange: (val: string) => void;
  onLastNameChange: (val: string) => void;
  onEmailChange: (val: string) => void;
  onEmailVerified: (token: string) => void;
  onPhoneChange: (val: string) => void;
  onSave: (e: React.FormEvent) => void;
}

export function AccountProfileTab({
  firstName,
  lastName,
  email,
  originalEmail,
  emailVerificationToken,
  phone,
  profileSuccess,
  profileError,
  profileSaving,
  onFirstNameChange,
  onLastNameChange,
  onEmailChange,
  onEmailVerified,
  onPhoneChange,
  onSave,
}: AccountProfileTabProps) {
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const { secondsLeft, isCoolingDown, startCountdown, resetCountdown } = useOtpCountdown();

  const emailChanged =
    email.trim().toLowerCase() !== (originalEmail || '').trim().toLowerCase();
  const isEmailVerified = !emailChanged || Boolean(emailVerificationToken);

  const handleEmailInput = (val: string) => {
    onEmailChange(val);
    onEmailVerified('');
    setOtpSent(false);
    setOtpCode('');
    setOtpMessage(null);
    setOtpError(null);
    resetCountdown();
  };

  const handleSendEmailOtp = async () => {
    setOtpError(null);
    setOtpMessage(null);
    setOtpSending(true);
    try {
      const res = await sendAccountEmailOtp(email);
      setOtpSent(true);
      setOtpMessage(res.message || 'Verification code sent to your new email.');
      startCountdown(res.cooldownSeconds || 60);
    } catch (err: any) {
      setOtpError(err.message || 'Failed to send verification code.');
      if (err.retryAfter) startCountdown(err.retryAfter);
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setOtpError('Please enter the 6-digit verification code.');
      return;
    }
    setOtpError(null);
    setOtpMessage(null);
    setOtpVerifying(true);
    try {
      const res = await verifyAccountEmailOtp(email, otpCode);
      onEmailVerified(res.verificationToken);
      setOtpMessage('New email verified. Click "Save Profile Details" to apply.');
    } catch (err: any) {
      setOtpError(err.message || 'Invalid verification code.');
    } finally {
      setOtpVerifying(false);
    }
  };
  return (
    <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8 space-y-6 shadow-2xs">
      <div>
        <h2 className="text-base font-bold text-germany-black dark:text-white flex items-center gap-2">
          <User className="w-4 h-4 text-germany-red" />
          <span>Personal &amp; Contact Details</span>
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Updates made here automatically synchronize across your profile, counsellor review documents, and student records.
        </p>
      </div>

      {profileSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{profileSuccess}</span>
        </div>
      )}

      {profileError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-germany-red shrink-0" />
          <span>{profileError}</span>
        </div>
      )}

      <form onSubmit={onSave} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
              First Name
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => onFirstNameChange(e.target.value)}
              placeholder="e.g. Rahul"
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 rounded-xl text-xs sm:text-sm font-semibold text-germany-black dark:text-white focus:outline-none focus:border-germany-red focus:bg-white dark:focus:bg-[#111622] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
              Last Name
            </label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => onLastNameChange(e.target.value)}
              placeholder="e.g. Sharma"
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 rounded-xl text-xs sm:text-sm font-semibold text-germany-black dark:text-white focus:outline-none focus:border-germany-red focus:bg-white dark:focus:bg-[#111622] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center justify-between">
              <span>Email Address</span>
              <span className="text-[10px] text-gray-400 font-medium">Used for login</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => handleEmailInput(e.target.value)}
                placeholder="student@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 rounded-xl text-xs sm:text-sm font-semibold text-germany-black dark:text-white focus:outline-none focus:border-germany-red focus:bg-white dark:focus:bg-[#111622] transition-colors"
              />
            </div>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
              Changing your email address immediately updates your EuroBridge authentication credential.
            </p>

            {emailChanged && (
              <div className="mt-3 p-3.5 rounded-xl bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-germany-red" />
                    <span>Verify New Email</span>
                  </span>
                  {emailVerificationToken ? (
                    <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verified</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendEmailOtp}
                      disabled={otpSending || isCoolingDown || !email.trim()}
                      className="px-3 py-1 rounded-lg bg-germany-black dark:bg-white text-white dark:text-germany-black text-[11px] font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer transition-opacity"
                    >
                      {otpSending
                        ? 'Sending...'
                        : isCoolingDown
                          ? `Resend in ${secondsLeft}s`
                          : otpSent
                            ? 'Resend OTP'
                            : 'Get OTP'}
                    </button>
                  )}
                </div>

                {otpSent && !emailVerificationToken && (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit OTP"
                      className="flex-1 px-3 py-2 bg-white dark:bg-[#111622] border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-mono font-bold tracking-widest text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyEmailOtp}
                      disabled={otpVerifying || otpCode.length !== 6}
                      className="px-3.5 py-2 rounded-lg bg-germany-red hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer transition-colors"
                    >
                      {otpVerifying ? 'Verifying...' : 'Verify'}
                    </button>
                  </div>
                )}

                {otpMessage && (
                  <p className="text-[11px] font-semibold text-emerald-600">{otpMessage}</p>
                )}
                {otpError && (
                  <p className="text-[11px] font-semibold text-germany-red">{otpError}</p>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center justify-between">
              <span>Phone Number</span>
              <span className="text-[10px] text-gray-400 font-medium">Synced with profile</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => onPhoneChange(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-[#151B27] border border-gray-200 dark:border-gray-800 rounded-xl text-xs sm:text-sm font-semibold text-germany-black dark:text-white focus:outline-none focus:border-germany-red focus:bg-white dark:focus:bg-[#111622] transition-colors"
              />
            </div>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
              Your assigned advisor contacts you on this number for application &amp; visa coordination.
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end">
          <button
            type="submit"
            disabled={profileSaving || !isEmailVerified}
            className="px-6 py-2.5 rounded-xl bg-germany-red hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition-all shadow-xs cursor-pointer flex items-center gap-2 disabled:opacity-60"
          >
            {profileSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Save Profile Details</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
