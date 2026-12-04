"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookmarkCheck,
  CheckCircle2,
  Loader2,
  Lock,
  LogIn,
  UserPlus,
  X,
  ArrowRight,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import {
  SaveToolScoreInput,
  saveToolScore,
  setPendingToolScore,
} from '@/lib/toolScores';

interface SaveToolScoreCardProps {
  score: SaveToolScoreInput | null;
  className?: string;
}

export function SaveToolScoreCard({ score, className = '' }: SaveToolScoreCardProps) {
  const user = useAppStore((s) => s.user);
  const checkAuth = useAppStore((s) => s.checkAuth);

  const [saving, setSaving] = useState(false);
  const [savedSignature, setSavedSignature] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Sync cookie-based session on mount if store doesn't have user yet
  useEffect(() => {
    if (!user) {
      checkAuth();
    }
  }, [user, checkAuth]);

  const currentSignature = score
    ? `${score.toolKey}:${score.headlineValue}:${score.summary || ''}`
    : null;
  const isSaved = Boolean(currentSignature && savedSignature === currentSignature);

  if (!score) return null;

  const isStudent = user?.role === 'student';
  const isNonStudent = Boolean(user && user.role !== 'student');

  const handleSaveClick = async () => {
    setError(null);

    if (!user) {
      setPendingToolScore(score);
      setShowAuthModal(true);
      return;
    }

    if (!isStudent) {
      setError('Score saving is only available for student accounts.');
      return;
    }

    setSaving(true);
    try {
      await saveToolScore(score);
      setSavedSignature(currentSignature);
    } catch (err: any) {
      setError(err?.message || 'Could not save your score. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const redirectTarget = encodeURIComponent('/dashboard/student');

  return (
    <>
      <div
        className={`rounded-2xl border border-[#e2dcd0] bg-white p-4 sm:p-5 shadow-2xs space-y-3 ${className}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#9e2a2b]">
              <BookmarkCheck className="w-3.5 h-3.5" />
              <span>Save to Your Profile</span>
            </div>
            <p className="text-[12px] text-[#5e5b54] leading-relaxed">
              {user
                ? 'Store this calculated result in your student dashboard so your advisor can review it with you.'
                : 'Log in or create a free student account to save this score to your EuropeBridge dashboard.'}
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11.5px] font-semibold text-red-700">
            {error}
          </div>
        )}

        {isSaved ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-[12px] font-bold text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Saved to your student profile!</span>
            </div>
            <Link
              href="/dashboard/student"
              className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#9e2a2b] hover:underline shrink-0"
            >
              <span>View on Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleSaveClick}
            disabled={saving || isNonStudent}
            className="w-full py-2.5 px-4 rounded-xl bg-[#9e2a2b] hover:bg-[#821f20] disabled:opacity-60 text-white text-[12px] font-bold transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving to Dashboard...</span>
              </>
            ) : user ? (
              <>
                <BookmarkCheck className="w-4 h-4" />
                <span>Save Score to Dashboard</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Save Score to Profile (Login / Register)</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Login / Register Prompt Modal */}
      {showAuthModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Log in or register to save your score"
          className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
        >
          <div
            className="fixed inset-0 -z-10"
            onClick={() => setShowAuthModal(false)}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-md rounded-3xl border border-[#e5e0d3] bg-[#fbf8f3] p-6 sm:p-7 shadow-2xl text-[#16161a] space-y-5">
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#eee9df] text-[#5e5b54] hover:bg-[#e2dcd0] hover:text-[#16161a] transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-2 pr-6">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#f0ded6] bg-[#fbf0ec] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#9e2a2b]">
                <Lock className="w-3 h-3" />
                <span>Student Account Required</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#16161a]">
                Save Your Result to Your Dashboard
              </h3>
              <p className="text-xs sm:text-[13px] text-[#5e5b54] leading-relaxed">
                Log in or register for free. Your calculated result will be saved automatically to your profile right after you sign in.
              </p>
            </div>

            {/* Preview of score to be saved */}
            <div className="rounded-2xl border border-[#e5e0d3] bg-white p-4 space-y-1">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#787369] block">
                {score.toolName}
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-2xl font-serif font-bold text-[#9e2a2b]">
                  {score.headlineValue}
                </span>
                {score.headlineLabel && (
                  <span className="text-[11px] font-semibold text-[#4a4740]">
                    {score.headlineLabel}
                  </span>
                )}
              </div>
              {score.summary && (
                <p className="text-[11.5px] text-[#5e5b54] pt-1">{score.summary}</p>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              <Link
                href={`/login?redirect=${redirectTarget}`}
                onClick={() => setPendingToolScore(score)}
                className="w-full py-3 px-4 rounded-xl bg-[#9e2a2b] hover:bg-[#821f20] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition"
              >
                <LogIn className="w-4 h-4" />
                <span>Log In &amp; Save Score</span>
              </Link>
              <Link
                href={`/signup?redirect=${redirectTarget}`}
                onClick={() => setPendingToolScore(score)}
                className="w-full py-3 px-4 rounded-xl border border-[#dcd7cb] bg-white hover:bg-[#f3efe6] text-[#16161a] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition"
              >
                <UserPlus className="w-4 h-4 text-[#9e2a2b]" />
                <span>Create Free Student Account</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
