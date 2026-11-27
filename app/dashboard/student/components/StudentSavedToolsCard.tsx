"use client";

import React from 'react';
import Link from 'next/link';
import {
  Calculator,
  GraduationCap,
  Wallet,
  Building2,
  Briefcase,
  Trophy,
  Trash2,
  ExternalLink,
  BookmarkCheck,
} from 'lucide-react';
import type { SavedToolScore } from '@/lib/toolScores';

const TOOL_META: Record<string, { href: string; icon: React.ReactNode }> = {
  'german-grade': {
    href: '/tools/german-grade-calculator',
    icon: <Calculator className="w-4 h-4 text-[#EF2D48]" />,
  },
  'ects-credits': {
    href: '/tools/ects-credit-calculator',
    icon: <GraduationCap className="w-4 h-4 text-[#EF2D48]" />,
  },
  'blocked-account': {
    href: '/tools/blocked-account-calculator',
    icon: <Wallet className="w-4 h-4 text-[#EF2D48]" />,
  },
  'cost-of-living': {
    href: '/tools/cost-of-living-estimator',
    icon: <Building2 className="w-4 h-4 text-[#EF2D48]" />,
  },
  'net-salary': {
    href: '/tools/net-salary-calculator',
    icon: <Briefcase className="w-4 h-4 text-[#EF2D48]" />,
  },
  'admission-chance': {
    href: '/tools/admission-chance',
    icon: <Trophy className="w-4 h-4 text-[#EF2D48]" />,
  },
};

interface StudentSavedToolsCardProps {
  scores: SavedToolScore[];
  onDelete: (toolKey: string) => void;
}

export function StudentSavedToolsCard({ scores, onDelete }: StudentSavedToolsCardProps) {
  return (
    <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/90 dark:border-gray-800 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center">
            <BookmarkCheck className="w-4 h-4 text-[#EF2D48]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              Saved Calculator Scores
            </h3>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Results saved from EuropeBridge planning tools
            </p>
          </div>
        </div>
        <Link
          href="/tools"
          className="text-[11.5px] font-bold text-[#EF2D48] hover:underline shrink-0"
        >
          Open Tools →
        </Link>
      </div>

      {scores.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-800 p-4 text-center space-y-2">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            No saved calculator results yet. Use our German Grade, Blocked Account, or Admission Chance tools and save them to your profile.
          </p>
          <Link
            href="/tools/german-grade-calculator"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EF2D48] hover:underline"
          >
            <span>Try German Grade Calculator</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {scores.map((item) => {
            const meta = TOOL_META[item.toolKey] || {
              href: '/tools',
              icon: <Calculator className="w-4 h-4 text-[#EF2D48]" />,
            };
            return (
              <div
                key={item.id || item.toolKey}
                className="rounded-xl border border-gray-200/80 dark:border-gray-800 bg-gray-50/70 dark:bg-[#0d111a] p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0">{meta.icon}</span>
                    <span className="text-[11.5px] font-bold text-gray-700 dark:text-gray-200 truncate">
                      {item.toolName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(item.toolKey)}
                    title="Remove saved score"
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-xl font-bold text-gray-900 dark:text-white">
                      {item.headlineValue}
                    </span>
                    {item.headlineLabel && (
                      <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-[#EF2D48]">
                        {item.headlineLabel}
                      </span>
                    )}
                  </div>
                  {item.summary && (
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                      {item.summary}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-gray-200/60 dark:border-gray-800/80 text-[10.5px] text-gray-400">
                  <span>
                    Saved {new Date(item.updatedAt).toLocaleDateString()}
                  </span>
                  <Link
                    href={meta.href}
                    className="font-bold text-gray-600 dark:text-gray-300 hover:text-[#EF2D48] inline-flex items-center gap-1"
                  >
                    <span>Recalculate</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
