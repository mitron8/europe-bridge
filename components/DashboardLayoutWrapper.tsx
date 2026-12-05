"use client";

import React, { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, AlertTriangle, MessageSquare, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useChatNotificationStore } from '@/store/useChatNotificationStore';

interface DashboardLayoutWrapperProps {
  children: React.ReactNode;
  Sidebar: React.ComponentType<{ isOpen: boolean; onClose: () => void }>;
}

export default function DashboardLayoutWrapper({ children, Sidebar }: DashboardLayoutWrapperProps) {
  const sidebarOpen = useAppStore((state) => state.isSidebarOpen);
  const setSidebarOpen = useAppStore((state) => state.setIsSidebarOpen);
  const isDarkMode = useAppStore((state) => state.isDarkMode);
  const toggleDarkMode = useAppStore((state) => state.toggleDarkMode);

  const activeNotification = useChatNotificationStore((state) => state.activeNotification);
  const clearNotification = useChatNotificationStore((state) => state.clearNotification);

  // Initialize socket notification listener
  useEffect(() => {
    useChatNotificationStore.getState().init();
  }, []);

  // Sync document root class with dark mode preference while in dashboard
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', isDarkMode);
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.remove('dark');
      }
    };
  }, [isDarkMode]);

  return (
    <div className="dashboard-container flex h-[100dvh] w-full bg-dashboard-bg overflow-hidden relative">
      {/* Sidebar Component */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <div className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden relative z-10">
        {/* Real-time Floating Notification Toast */}
        {activeNotification && (
          <div className="fixed top-3 inset-x-3 sm:inset-x-auto sm:top-4 sm:right-4 z-50 sm:max-w-sm sm:w-full animate-in slide-in-from-top-3 fade-in duration-300">
            <div className={`p-4 rounded-2xl shadow-xl border backdrop-blur-md ${
              activeNotification.isEscalation || activeNotification.type === 'escalation_alert'
                ? 'bg-red-50/95 dark:bg-[#1A0C0E]/95 border-red-300 dark:border-red-900 text-red-900 dark:text-red-200'
                : 'bg-white/95 dark:bg-[#111622]/95 border-gray-200 dark:border-gray-800 text-germany-black dark:text-white'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className={`p-2 rounded-xl shrink-0 ${
                    activeNotification.isEscalation || activeNotification.type === 'escalation_alert'
                      ? 'bg-red-100 dark:bg-red-900/60 text-germany-red'
                      : 'bg-germany-gold/20 dark:bg-amber-950/40 text-germany-black dark:text-amber-300'
                  }`}>
                    {activeNotification.isEscalation || activeNotification.type === 'escalation_alert' ? (
                      <AlertTriangle className="w-4 h-4 text-germany-red animate-pulse" />
                    ) : (
                      <MessageSquare className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-extrabold font-display">
                        {activeNotification.isEscalation || activeNotification.type === 'escalation_alert'
                          ? 'Escalated to Admin'
                          : 'New Chat Message'}
                      </span>
                      {activeNotification.ticketNumber && (
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/10">
                          {activeNotification.ticketNumber}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold mt-0.5 truncate">
                      {activeNotification.title}
                    </div>
                    <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">
                      {activeNotification.senderName ? `${activeNotification.senderName}: ` : ''}
                      {activeNotification.preview || activeNotification.reason}
                    </div>
                  </div>
                </div>
                <button
                  onClick={clearNotification}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Topbar */}
        <header className="flex lg:hidden items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-white dark:bg-[#111622] border-b border-gray-200/80 dark:border-gray-800/80 shrink-0 shadow-xs">
          <Link href="/" className="inline-flex items-center min-w-0 shrink-0" aria-label="EuropeBridge">
            <Image
              src={isDarkMode ? "/logo-white.png" : "/logo.png"}
              alt="EuropeBridge"
              width={150}
              height={28}
              priority
              className="h-6 w-auto object-contain"
            />
          </Link>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleDarkMode}
              role="switch"
              aria-checked={isDarkMode}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full overflow-hidden cursor-pointer select-none transition-all duration-300 active:translate-y-[2px] ${
                isDarkMode
                  ? 'bg-gradient-to-b from-[#171E2E] to-[#0B0E14] border border-[#28334A] ring-1 ring-inset ring-white/10 shadow-[0_3px_0_0_#05070A,0_6px_14px_rgba(0,0,0,0.45)] active:shadow-[0_1px_0_0_#05070A]'
                  : 'bg-gradient-to-b from-[#FFFFFF] to-[#F7F1E1] border border-[#E5DEC9] ring-1 ring-inset ring-white/80 shadow-[0_3px_0_0_#DFD6BE,0_6px_14px_rgba(22,22,26,0.08)] active:shadow-[0_1px_0_0_#DFD6BE]'
              }`}
            >
              {/* Subtle 3D inner gloss */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent dark:from-white/10"
              />

              {/* Sun: rises in light mode, sets below horizon in dark mode */}
              <span
                className={`absolute inset-0 flex items-center justify-center p-1.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isDarkMode
                    ? 'translate-y-8 scale-75 rotate-45 opacity-0'
                    : 'translate-y-0 scale-100 rotate-0 opacity-100'
                }`}
              >
                <Image
                  src="/images/theme-sun.png"
                  alt="Light theme"
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded-full object-cover"
                />
              </span>

              {/* Moon: sets below horizon in light mode, rises in dark mode */}
              <span
                className={`absolute inset-0 flex items-center justify-center p-1.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isDarkMode
                    ? 'translate-y-0 scale-100 rotate-0 opacity-100'
                    : 'translate-y-8 scale-75 -rotate-45 opacity-0'
                }`}
              >
                <Image
                  src="/images/theme-moon.png"
                  alt="Dark theme"
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded-full object-cover"
                />
              </span>
            </button>
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl bg-white dark:bg-[#0E121A] shadow-xs border border-gray-200/80 dark:border-gray-800/80 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5 text-germany-black dark:text-white" />
            </button>
          </div>
        </header>

        {/* Scrollable Content View */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar relative">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
