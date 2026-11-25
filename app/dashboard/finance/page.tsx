"use client";

import React from 'react';
import Link from 'next/link';
import { Briefcase, Package, ArrowRight } from 'lucide-react';

export default function FinanceOverviewPage() {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-[2px_2px_8px_rgba(71,85,105,0.04)] p-6 md:p-7 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] flex">
          <div className="flex-1 bg-germany-black" />
          <div className="flex-1 bg-germany-red" />
          <div className="flex-1 bg-germany-gold" />
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 mt-1">
          <div className="space-y-1.5 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-germany-gold/20 text-germany-black dark:text-amber-300 rounded-full font-bold text-[11px] border border-germany-gold/30">
              <Briefcase className="w-3.5 h-3.5" />
              <span>Sales &amp; Finance Portal</span>
            </div>
            <h1 className="text-xl md:text-2xl lg:text-3xl font-display font-bold text-germany-black dark:text-white">
              Sales &amp; Finance Dashboard
            </h1>
            <p className="text-xs md:text-sm font-medium text-gray-500 dark:text-gray-400 max-w-xl">
              Review incoming student admission package &amp; catalogue inquiries and inspect linked Student IDs.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/dashboard/finance/package-requests"
              className="bg-germany-red hover:bg-[#D62839] text-white py-2.5 px-4 text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2"
            >
              <Package className="w-4 h-4" />
              <span>View Package Requests</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

