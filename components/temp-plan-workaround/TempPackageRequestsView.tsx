"use client";

import React, { useState } from 'react';
import {
  Search,
  Eye,
  Copy,
  Check,
  X,
  Mail,
  Phone,
  GraduationCap,
  Calendar,
  BookOpen,
  UserCheck,
  Loader2,
  AlertCircle,
  Package,
} from 'lucide-react';
import { usePaginatedList } from '@/hooks/usePaginatedList';

export type TempPlanRequestItem = {
  id: string;
  studentUserId: string | null;
  isRegistered?: boolean;
  fullName: string;
  email: string;
  phone: string;
  targetDegree: string | null;
  targetIntake: string | null;
  fieldOfStudy: string | null;
  source: string;
  requestStatus: string;
  createdAt: string;
  updatedAt: string;
  accountFirstName?: string | null;
  accountLastName?: string | null;
  accountEmail?: string | null;
  activePlanId?: string | null;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api/backend';

function RegistrationStatusBadge({ isRegistered }: { isRegistered: boolean }) {
  return isRegistered ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      Registered
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
      <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
      Not Registered
    </span>
  );
}

function CopyStudentIdButton({
  studentId,
  isRegistered,
}: {
  studentId: string | null;
  isRegistered?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const registered = isRegistered ?? Boolean(studentId);

  if (!registered || !studentId) {
    return (
      <div className="inline-flex flex-col items-start gap-1">
        <RegistrationStatusBadge isRegistered={false} />
        <span className="text-[11px] font-medium text-gray-400">
          No Student ID
        </span>
      </div>
    );
  }

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(studentId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-1 max-w-full">
      <RegistrationStatusBadge isRegistered={true} />
      <div className="inline-flex items-center gap-1.5 max-w-full">
        <code className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-[11px] font-mono text-germany-black dark:text-gray-200 select-all break-all">
          {studentId}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          title="Copy full Student ID"
          className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-germany-red transition-colors cursor-pointer shrink-0"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}

export function TempPackageRequestsView({
  portalLabel = 'Operations Portal',
}: {
  portalLabel?: string;
}) {
  const {
    data: requests,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    bottomSentinelRef,
    hasMore,
  } = usePaginatedList<TempPlanRequestItem>('/temp-plans/requests', 25);

  const [selectedRequest, setSelectedRequest] = useState<TempPlanRequestItem | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const handleViewDetail = async (item: TempPlanRequestItem) => {
    setSelectedRequest(item);
    setDetailLoading(true);
    try {
      const res = await fetch(`${API_URL}/temp-plans/requests/${item.id}`, {
        credentials: 'include',
      });
      if (res.ok) {
        const fresh = await res.json();
        setSelectedRequest(fresh);
      }
    } catch {
      // Keep row data if detail refresh fails
    } finally {
      setDetailLoading(false);
    }
  };

  const formatPlanBadge = (planId?: string | null) => {
    if (!planId) return null;
    if (planId === 'PLAN_1') return 'Plan 1 (5/3)';
    if (planId === 'PLAN_2') return 'Plan 2 (7/5)';
    if (planId === 'PLAN_3') return 'Plan 3 (10/7)';
    return planId;
  };

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 mb-1.5">
            <Package className="w-3 h-3" />
            <span>{portalLabel}</span>
          </span>
          <h1 className="text-2xl font-display font-extrabold text-germany-black dark:text-white tracking-tight">
            Package &amp; Catalogue Requests
          </h1>
          <p className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 mt-0.5">
            Incoming admission package inquiries from the pricing page and student portal, with copyable Student IDs.
          </p>
        </div>

        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search name, email, phone, Student ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-[#151B27] border border-gray-200/80 dark:border-gray-800 rounded-xl text-xs font-bold text-germany-black dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-germany-red focus:ring-1 focus:ring-germany-red/20 shadow-xs"
          />
        </div>
      </div>

      {/* Table Card */}
      <div className="neu-card p-6 bg-white dark:bg-[#111622] border border-gray-200/80 dark:border-gray-800 shadow-sm space-y-4">
        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="p-12 border-2 border-dashed border-[#EBE7E0] dark:border-gray-800 rounded-3xl text-center text-gray-400 text-xs font-bold space-y-2">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-germany-red" />
            <p>Loading package requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-12 border-2 border-dashed border-[#EBE7E0] dark:border-gray-800 rounded-3xl text-center text-gray-400 text-xs font-bold flex flex-col items-center gap-2">
            <Package className="w-8 h-8 text-gray-300" />
            <span>No package requests recorded yet.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#EBE7E0] dark:border-gray-800">
                  <th className="px-4 py-3 text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Requester
                  </th>
                  <th className="px-4 py-3 text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-4 py-3 text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Student ID (Full)
                  </th>
                  <th className="px-4 py-3 text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Target Study
                  </th>
                  <th className="px-4 py-3 text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status &amp; Plan
                  </th>
                  <th className="px-4 py-3 text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {requests.map((item) => {
                  const planLabel = formatPlanBadge(item.activePlanId);
                  return (
                    <tr
                      key={item.id}
                      onClick={() => handleViewDetail(item)}
                      className="border-b border-[#EBE7E0] dark:border-gray-800/80 hover:bg-[#FDFBF7] dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3.5">
                        <div className="text-sm font-bold text-germany-black dark:text-white">
                          {item.fullName}
                        </div>
                        <div className="text-[10px] font-medium text-gray-400 mt-0.5">
                          {new Date(item.createdAt).toLocaleString()} · {item.source}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-gray-600 dark:text-gray-300 font-medium">
                        <div>{item.email}</div>
                        <div className="text-[11px] text-gray-500 dark:text-gray-400 font-mono mt-0.5">
                          {item.phone}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 max-w-[260px]">
                        <CopyStudentIdButton
                          studentId={item.studentUserId}
                          isRegistered={item.isRegistered}
                        />
                      </td>

                      <td className="px-4 py-3.5 text-xs text-gray-600 dark:text-gray-300">
                        <div className="font-bold text-germany-black dark:text-white truncate max-w-[180px]">
                          {item.targetDegree || '—'}
                        </div>
                        <div className="text-[11px] text-gray-500 dark:text-gray-400 truncate max-w-[180px]">
                          {item.fieldOfStudy || '—'}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              item.requestStatus === 'PLAN_ASSIGNED'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                            }`}
                          >
                            {item.requestStatus === 'PLAN_ASSIGNED' ? 'Plan Assigned' : 'Pending Review'}
                          </span>
                          {planLabel && (
                            <span className="text-[10px] font-extrabold text-germany-red bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 px-2 py-0.5 rounded-md">
                              {planLabel}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewDetail(item);
                          }}
                          className="py-1.5 px-3 text-xs font-extrabold text-germany-black dark:text-white hover:text-germany-red bg-white dark:bg-[#151B27] border border-gray-200/80 dark:border-gray-800 rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                        >
                          <Eye className="w-3.5 h-3.5 text-germany-red" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {hasMore && (
              <div ref={bottomSentinelRef} className="py-6 flex justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Individual Request Detail Modal */}
      {selectedRequest && (
        <div
          onClick={() => setSelectedRequest(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FDFBF7] dark:bg-[#111622] rounded-3xl w-full max-w-xl max-h-[90dvh] overflow-y-auto p-5 sm:p-7 relative border border-gray-200/80 dark:border-gray-800 shadow-2xl space-y-5"
          >
            <button
              type="button"
              onClick={() => setSelectedRequest(null)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-germany-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-germany-red bg-red-50 dark:bg-red-950/40 px-2.5 py-0.5 rounded-full border border-red-200 dark:border-red-900/40">
                Individual Package Request
              </span>
              <h2 className="text-xl font-display font-black text-germany-black dark:text-white mt-2 flex items-center gap-2">
                <span>{selectedRequest.fullName}</span>
                {detailLoading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Submitted {new Date(selectedRequest.createdAt).toLocaleString()} · Source: {selectedRequest.source}
              </p>
            </div>

            {/* Highlighted Full Copiable Student ID */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#151B27] border border-gray-200/80 dark:border-gray-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-germany-red" />
                  <span>Linked Student User ID</span>
                </span>
                {selectedRequest.activePlanId && (
                  <span className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    Active: {formatPlanBadge(selectedRequest.activePlanId)}
                  </span>
                )}
              </div>
              <div className="pt-1">
                <CopyStudentIdButton
                  studentId={selectedRequest.studentUserId}
                  isRegistered={selectedRequest.isRegistered}
                />
              </div>
              {selectedRequest.accountEmail && (
                <p className="text-[11px] text-gray-500 dark:text-gray-400 pt-1">
                  Account: <strong className="text-germany-black dark:text-white">{selectedRequest.accountFirstName} {selectedRequest.accountLastName}</strong> ({selectedRequest.accountEmail})
                </p>
              )}
            </div>

            {/* Inquiry Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#151B27] border border-gray-200/70 dark:border-gray-800">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-germany-red" />
                  <span>Email</span>
                </span>
                <a
                  href={`mailto:${encodeURIComponent(selectedRequest.email.replace(/[?&\r\n]/g, ''))}`}
                  className="font-bold text-germany-black dark:text-white hover:text-germany-red mt-1 block break-all"
                >
                  {selectedRequest.email}
                </a>
              </div>

              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#151B27] border border-gray-200/70 dark:border-gray-800">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <Phone className="w-3 h-3 text-germany-red" />
                  <span>WhatsApp / Phone</span>
                </span>
                <a
                  href={`https://wa.me/${selectedRequest.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold font-mono text-emerald-700 dark:text-emerald-400 hover:underline mt-1 block"
                >
                  {selectedRequest.phone}
                </a>
              </div>

              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#151B27] border border-gray-200/70 dark:border-gray-800">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <GraduationCap className="w-3 h-3 text-germany-red" />
                  <span>Target Degree</span>
                </span>
                <p className="font-bold text-germany-black dark:text-white mt-1">
                  {selectedRequest.targetDegree || '—'}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#151B27] border border-gray-200/70 dark:border-gray-800">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 text-germany-red" />
                  <span>Target Intake</span>
                </span>
                <p className="font-bold text-germany-black dark:text-white mt-1">
                  {selectedRequest.targetIntake || '—'}
                </p>
              </div>

              <div className="sm:col-span-2 p-3.5 rounded-2xl bg-white dark:bg-[#151B27] border border-gray-200/70 dark:border-gray-800">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <BookOpen className="w-3 h-3 text-germany-red" />
                  <span>Field of Study</span>
                </span>
                <p className="font-bold text-germany-black dark:text-white mt-1">
                  {selectedRequest.fieldOfStudy || '—'}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="px-5 py-2 rounded-xl bg-germany-black dark:bg-white text-white dark:text-germany-black text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

