"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { logout } from '@/lib/auth';
import {
  ShieldAlert,
  Users,
  UserCheck,
  Building,
  TrendingUp,
  CreditCard,
  FileEdit,
  BarChart3,
  GraduationCap,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  X,
  ChevronsLeft,
  ChevronsRight,
  Sun,
  Moon,
  Package,
  Calendar,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

const navItems = [
  { name: 'Dashboard', path: '/dashboard/super-admin', icon: ShieldAlert },
  { name: 'Students', path: '/dashboard/super-admin/students', icon: Users },
  { name: 'Package Requests', path: '/dashboard/super-admin/package-requests', icon: Package },
  { name: 'Consultations', path: '/dashboard/super-admin/consultations', icon: Calendar },
  { name: 'Counsellors', path: '/dashboard/super-admin/counsellors', icon: UserCheck },
  { name: 'Admins', path: '/dashboard/super-admin/admins', icon: Building },
  { name: 'Help & Issue Audit', path: '/dashboard/super-admin/help', icon: HelpCircle },
  { name: 'Marketing', path: '/dashboard/super-admin/marketing', icon: TrendingUp },
  { name: 'Finance', path: '/dashboard/super-admin/finance', icon: CreditCard },
  { name: 'Content', path: '/dashboard/super-admin/content', icon: FileEdit },
];

interface SuperAdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function SuperAdminSidebar({ isOpen = false, onClose }: SuperAdminSidebarProps) {
  const pathname = usePathname();
  const [user, setUser] = useState<{ firstName?: string; lastName?: string; role?: string } | null>(null);
  const isCollapsed = useAppStore((state) => state.isSidebarCollapsed);
  const toggleCollapse = useAppStore((state) => state.toggleSidebarCollapsed);
  const isDarkMode = useAppStore((state) => state.isDarkMode);
  const toggleDarkMode = useAppStore((state) => state.toggleDarkMode);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api/backend';
        const res = await fetch(`${API_URL}/auth/me`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (err) {
        console.error('Failed to load user', err);
      }
    };
    fetchUser();
  }, []);

  const initials = user 
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() 
    : '';
    
  const fullName = user 
    ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Super Admin'
    : 'Loading...';

  const displayRole = user?.role === 'superadmin' 
    ? 'Super Admin' 
    : (user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Loading...');

  return (
    <aside className={`
      fixed inset-y-0 left-0 z-50 lg:static lg:z-20
      ${isCollapsed ? 'w-[72px]' : 'w-64'} h-[100dvh] flex flex-col bg-white dark:bg-[#111622] shrink-0 overflow-hidden
      transition-all duration-300 ease-in-out
      ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      border-r border-gray-200/80 dark:border-gray-800 shadow-sm lg:shadow-none
    `}>
      {/* German Flag Tricolor Header Accent */}
      <div className="w-full h-[3px] flex shrink-0">
        <div className="flex-1 bg-germany-black"></div>
        <div className="flex-1 bg-germany-red"></div>
        <div className="flex-1 bg-germany-gold"></div>
      </div>

      {/* Brand Header */}
      <div className={`p-4 pb-3 border-b border-gray-200/80 flex items-center ${isCollapsed ? 'justify-center flex-col gap-2' : 'justify-between'}`}>
        <Link
          href="/dashboard/super-admin"
          onClick={() => onClose?.()}
          className="inline-flex items-center group py-0.5"
          title="EuropeBridge Super Admin"
        >
          {!isCollapsed ? (
            <div className="flex flex-col min-w-0">
              <Image
                src={isDarkMode ? "/logo-white.png" : "/logo.png"}
                alt="EuropeBridge"
                width={155}
                height={30}
                priority
                className="h-6 w-auto object-contain transition-transform group-hover:scale-[1.02]"
              />
              <div className="flex items-center gap-1.5 mt-1.5 pl-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-germany-red"></span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-germany-red">Super Admin</span>
              </div>
            </div>
          ) : (
            <Image
              src={isDarkMode ? "/bird-icon-white.png" : "/bird-icon.png"}
              alt="EuropeBridge"
              width={36}
              height={36}
              priority
              className="w-9 h-9 object-contain transition-transform group-hover:scale-105"
            />
          )}
        </Link>

        {/* Desktop Collapse / Expand Button */}
        <button
          onClick={toggleCollapse}
          className="hidden lg:flex p-1.5 rounded-lg text-gray-400 hover:text-germany-black hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
        </button>

        {/* Mobile Close Button */}
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-germany-black transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {!isCollapsed && (
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
            Executive Controls
          </div>
        )}
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={() => onClose?.()}
              title={isCollapsed ? item.name : undefined}
              className={`flex items-center ${isCollapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'} rounded-xl text-xs font-bold transition-colors group ${
                isActive
                  ? 'bg-germany-red text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-germany-black dark:hover:text-white'
              }`}
            >
              <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5 min-w-0'}`}>
                <div className={`p-1 rounded-lg transition-colors shrink-0 ${
                  isActive ? 'text-white' : 'text-gray-500 group-hover:text-germany-red'
                }`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                {!isCollapsed && <span className="truncate">{item.name}</span>}
              </div>
              {!isCollapsed && isActive ? (
                <ChevronRight className="w-3.5 h-3.5 text-white/90 shrink-0" />
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* User Profile Card & Logout */}
      <div className="p-3 border-t border-gray-200/80 dark:border-gray-800/80 bg-white dark:bg-[#111622]">
        {!isCollapsed ? (
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-gray-50 dark:bg-[#0E121A] border border-gray-200/80 dark:border-gray-800/80 mb-2">
            <div className="w-8 h-8 rounded-full bg-germany-red/10 border border-germany-red/30 text-germany-red flex items-center justify-center font-extrabold text-xs shrink-0">
              {initials ? <span>{initials}</span> : <ShieldAlert className="w-4 h-4 text-germany-red" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-xs text-germany-black dark:text-white truncate">{fullName}</p>
              <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 truncate">{displayRole}</p>
              <Link
                href="/dashboard/super-admin/account"
                onClick={() => onClose?.()}
                className="text-[10px] font-bold text-germany-red hover:underline block truncate mt-0.5"
              >
                Account Settings
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex justify-center mb-2" title={`${fullName} (${displayRole})`}>
            <div className="w-8 h-8 rounded-full bg-germany-red/10 border border-germany-red/30 text-germany-red flex items-center justify-center font-extrabold text-xs shrink-0">
              {initials ? <span>{initials}</span> : <ShieldAlert className="w-4 h-4 text-germany-red" />}
            </div>
          </div>
        )}

        <button
          onClick={toggleDarkMode}
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="w-full mb-2 py-1.5 px-3 text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-germany-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl flex items-center justify-between cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2">
            {isDarkMode ? <Sun className="w-3.5 h-3.5 text-germany-gold" /> : <Moon className="w-3.5 h-3.5 text-gray-500" />}
            {!isCollapsed && <span>{isDarkMode ? "Light Mode" : "Dark Mode"}</span>}
          </div>
          {!isCollapsed && (
            <div className={`w-7 h-4 rounded-full p-0.5 transition-colors ${isDarkMode ? 'bg-germany-gold' : 'bg-gray-200 dark:bg-gray-700'}`}>
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-3' : 'translate-x-0'}`} />
            </div>
          )}
        </button>

        <button
          onClick={() => logout()}
          title="Sign Out"
          className="w-full py-2 px-3 text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-germany-red dark:hover:text-[#FF6B7A] hover:bg-red-50 dark:hover:bg-red-500/15 border border-gray-200/80 dark:border-gray-700/70 dark:hover:border-red-500/40 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}

