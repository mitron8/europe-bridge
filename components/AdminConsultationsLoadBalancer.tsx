"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { DashboardTableSkeleton } from '@/components/ui/DashboardSkeleton';
import {
  AlertTriangle,
  ArrowRightLeft,
  Calendar,
  CheckCircle2,
  Loader2,
  PauseCircle,
  Phone,
  PlayCircle,
  RefreshCw,
  Search,
  Sliders,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ClaySelect } from '@/components/ClaySelect';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api/backend';

interface CounsellorLoad {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  isAcceptingLeads: boolean;
  maxActiveLeads: number;
  unavailableReason: string;
  activeCount: number;
  completedCount: number;
  reassignmentCount: number;
}

interface AdminConsultation {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  intake: string | null;
  source: string;
  status: string;
  assignedCounsellorId: string | null;
  assignedCounsellorName: string | null;
  assignmentMode: string;
  reassignmentRequested: boolean;
  reassignmentReason: string | null;
  createdAt: string;
}

export function AdminConsultationsLoadBalancer() {
  const [autoBalanceEnabled, setAutoBalanceEnabled] = useState(true);
  const [counsellors, setCounsellors] = useState<CounsellorLoad[]>([]);
  const [consultations, setConsultations] = useState<AdminConsultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'REASSIGN' | 'UNASSIGNED' | 'ACTIVE' | 'COMPLETED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Reassign Modal State
  const [assignModalItem, setAssignModalItem] = useState<AdminConsultation | null>(null);
  const [selectedCounsellorId, setSelectedCounsellorId] = useState('');
  const [assignNote, setAssignNote] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Capacity Edit State
  const [busyActionId, setBusyActionId] = useState<string | null>(null);

  const loadOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/consultations/admin/overview`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to load consultation load balancer');
      const data = await res.json();
      setAutoBalanceEnabled(Boolean(data.autoBalanceEnabled));
      setCounsellors(data.counsellors || []);
      setConsultations(data.consultations || []);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to load overview.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const unassignedCount = useMemo(
    () =>
      consultations.filter(
        (c) => !c.assignedCounsellorId && ['NEW', 'CONTACTED', 'SCHEDULED'].includes(c.status),
      ).length,
    [consultations],
  );

  const reassignCount = useMemo(
    () => consultations.filter((c) => c.reassignmentRequested).length,
    [consultations],
  );

  const filteredConsultations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return consultations.filter((c) => {
      if (filter === 'REASSIGN' && !c.reassignmentRequested) return false;
      if (filter === 'UNASSIGNED' && c.assignedCounsellorId) return false;
      if (filter === 'ACTIVE' && !['NEW', 'CONTACTED', 'SCHEDULED'].includes(c.status)) return false;
      if (filter === 'COMPLETED' && !['COMPLETED', 'ARCHIVED'].includes(c.status)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.assignedCounsellorName || '').toLowerCase().includes(q)
      );
    });
  }, [consultations, filter, searchQuery]);

  const handleToggleRoutingMode = async () => {
    setBusyActionId('routing');
    try {
      const next = !autoBalanceEnabled;
      const res = await fetch(`${API_URL}/consultations/admin/routing-settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ autoBalanceEnabled: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to update routing mode');
      setAutoBalanceEnabled(next);
      setFeedback({ type: 'success', text: data.message });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to update routing mode.' });
    } finally {
      setBusyActionId(null);
    }
  };

  const handleAutoBalanceUnassigned = async () => {
    setBusyActionId('autobalance');
    try {
      const res = await fetch(`${API_URL}/consultations/admin/auto-balance-unassigned`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to auto-balance');
      setFeedback({
        type: 'success',
        text: `Auto-balanced ${data.assignedCount} request(s). Remaining unassigned: ${data.remainingUnassigned}.`,
      });
      await loadOverview();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Auto-balance failed.' });
    } finally {
      setBusyActionId(null);
    }
  };

  const handleUpdateCounsellorLoad = async (
    counsellorId: string,
    patch: { isAcceptingLeads?: boolean; maxActiveLeads?: number },
  ) => {
    setBusyActionId(counsellorId);
    try {
      const res = await fetch(`${API_URL}/consultations/admin/counsellors/${counsellorId}/load`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error('Failed to update counsellor load settings');
      await loadOverview();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Update failed.' });
    } finally {
      setBusyActionId(null);
    }
  };

  const handleManualAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalItem || !selectedCounsellorId) return;
    setAssigning(true);
    try {
      const res = await fetch(`${API_URL}/consultations/admin/${assignModalItem.id}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          counsellorId: selectedCounsellorId,
          note: assignNote.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to assign consultation');
      setFeedback({ type: 'success', text: data.message });
      setAssignModalItem(null);
      setAssignNote('');
      await loadOverview();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Assignment failed.' });
    } finally {
      setAssigning(false);
    }
  };

  const activeCounsellorOptions = useMemo(
    () =>
      counsellors
        .filter((c) => c.isActive)
        .map((c) => ({
          value: c.id,
          label: `${c.firstName} ${c.lastName} (${c.activeCount}/${c.maxActiveLeads} active${
            c.isAcceptingLeads ? '' : ' · Paused'
          })`,
        })),
    [counsellors],
  );

  return (
    <div className="space-y-6">
      {/* Header & Global Mode Switch */}
      <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl font-black text-germany-black dark:text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-germany-red" />
            <span>Consultation Load Balancer &amp; Routing</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Automatically balance incoming consultations across free counsellors or manually assign &amp; override queues at any time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={busyActionId === 'routing'}
            onClick={handleToggleRoutingMode}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
              autoBalanceEnabled
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
            }`}
          >
            {autoBalanceEnabled ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
            <span>{autoBalanceEnabled ? 'Auto Load-Balance: ON' : 'Manual Queue Mode: ON'}</span>
          </button>

          {unassignedCount > 0 && (
            <button
              type="button"
              disabled={busyActionId === 'autobalance'}
              onClick={handleAutoBalanceUnassigned}
              className="px-3.5 py-2 rounded-xl bg-germany-red hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Auto-Balance Unassigned ({unassignedCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={loadOverview}
            className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Counsellor Load Overview Grid */}
      <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-germany-black dark:text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-germany-red" />
            <span>Counsellor Live Capacity &amp; Queue Controls</span>
          </h2>
          <span className="text-[11px] font-semibold text-gray-400">
            Least active load receives next lead
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {counsellors.map((c) => {
            const pct = Math.min(100, Math.round((c.activeCount / Math.max(1, c.maxActiveLeads)) * 100));
            return (
              <div
                key={c.id}
                className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-[#FAF9F6] dark:bg-[#0D111A] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-xs font-extrabold text-germany-black dark:text-white truncate">
                      {c.firstName} {c.lastName}
                    </h3>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">{c.email}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busyActionId === c.id || !c.isActive}
                    onClick={() =>
                      handleUpdateCounsellorLoad(c.id, {
                        isAcceptingLeads: !c.isAcceptingLeads,
                      })
                    }
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold cursor-pointer shrink-0 ${
                      !c.isActive
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : c.isAcceptingLeads
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {!c.isActive ? 'Inactive' : c.isAcceptingLeads ? 'Accepting' : 'Paused'}
                  </button>
                </div>

                {!c.isAcceptingLeads && c.unavailableReason && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800">
                    Reason: {c.unavailableReason}
                  </p>
                )}

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-gray-600 dark:text-gray-300">
                    <span>Active: {c.activeCount} / {c.maxActiveLeads}</span>
                    <span>Done: {c.completedCount}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct >= 90 ? 'bg-red-500' : pct >= 65 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="text-gray-500 dark:text-gray-400 font-semibold">Max Active Cap:</span>
                  <div className="flex items-center gap-1">
                    {[10, 25, 50].map((cap) => (
                      <button
                        key={cap}
                        type="button"
                        disabled={busyActionId === c.id}
                        onClick={() => handleUpdateCounsellorLoad(c.id, { maxActiveLeads: cap })}
                        className={`px-2 py-0.5 rounded-md font-bold cursor-pointer ${
                          c.maxActiveLeads === cap
                            ? 'bg-germany-black text-white dark:bg-white dark:text-germany-black'
                            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        {cap}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Consultations Table */}
      <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: 'ALL', label: `All (${consultations.length})` },
              { id: 'REASSIGN', label: `Needs Reassignment (${reassignCount})` },
              { id: 'UNASSIGNED', label: `Unassigned (${unassignedCount})` },
              { id: 'ACTIVE', label: 'Active' },
              { id: 'COMPLETED', label: 'Completed' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer transition ${
                  filter === tab.id
                    ? 'bg-germany-black text-white dark:bg-white dark:text-germany-black'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lead or counsellor..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0A0D14] text-xs font-medium text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
            />
          </div>
        </div>

        {loading ? (
          <DashboardTableSkeleton rows={5} cols={5} withHeader={false} />
        ) : filteredConsultations.length === 0 ? (
          <div className="py-12 text-center text-xs font-bold text-gray-400 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
            No consultation requests found for this view.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-400 font-extrabold uppercase text-[10px]">
                  <th className="pb-3 pr-3">Lead &amp; Contact</th>
                  <th className="pb-3 pr-3">Intake / Source</th>
                  <th className="pb-3 pr-3">Assigned Counsellor</th>
                  <th className="pb-3 pr-3">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200/70 dark:divide-gray-800">
                {filteredConsultations.map((item) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-[#FAF9F6] dark:hover:bg-white/5 ${
                      item.reassignmentRequested ? 'bg-amber-50/50 dark:bg-amber-950/10' : ''
                    }`}
                  >
                    <td className="py-3.5 pr-3">
                      <div className="font-extrabold text-germany-black dark:text-white">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mt-0.5">
                        <Phone className="w-3 h-3" />
                        <span>{item.phone}</span>
                        {item.email ? <span>· {item.email}</span> : null}
                      </div>
                      {item.reassignmentRequested && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-bold text-amber-700 dark:text-amber-300">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Reassign requested: {item.reassignmentReason}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 pr-3">
                      <div className="font-semibold text-gray-700 dark:text-gray-200">
                        {item.intake || 'Not specified'}
                      </div>
                      <div className="text-[10.5px] text-gray-400">
                        {new Date(item.createdAt).toLocaleString()}
                      </div>
                    </td>

                    <td className="py-3.5 pr-3">
                      {item.assignedCounsellorName ? (
                        <div>
                          <span className="font-bold text-germany-black dark:text-white">
                            {item.assignedCounsellorName}
                          </span>
                          <span className="block text-[10px] text-gray-400">
                            {item.assignmentMode === 'MANUAL_ADMIN' ? 'Manual by Admin' : 'Auto Load-Balanced'}
                          </span>
                        </div>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300">
                          Unassigned
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 pr-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                        {item.status}
                      </span>
                    </td>

                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setAssignModalItem(item);
                          setSelectedCounsellorId(item.assignedCounsellorId || '');
                          setAssignNote('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-germany-black dark:bg-white text-white dark:text-germany-black text-[11px] font-bold hover:opacity-90 cursor-pointer inline-flex items-center gap-1"
                      >
                        <ArrowRightLeft className="w-3 h-3" />
                        <span>{item.assignedCounsellorId ? 'Reassign' : 'Assign'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Assign / Reassign Modal */}
      {assignModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="my-auto w-full max-w-md max-h-[92vh] overflow-y-auto bg-white dark:bg-[#111622] rounded-3xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-germany-black dark:text-white">
                Assign / Reassign Consultation
              </h3>
              <button
                onClick={() => setAssignModalItem(null)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-[#FAF9F6] dark:bg-[#0D111A] border border-gray-200/80 dark:border-gray-800 text-xs space-y-0.5">
              <div className="font-extrabold text-germany-black dark:text-white">
                {assignModalItem.name}
              </div>
              <div className="text-gray-500 dark:text-gray-400">{assignModalItem.phone}</div>
              {assignModalItem.reassignmentReason && (
                <div className="text-amber-700 dark:text-amber-300 font-semibold pt-1">
                  Requested reason: {assignModalItem.reassignmentReason}
                </div>
              )}
            </div>

            <form onSubmit={handleManualAssign} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Select Counsellor
                </label>
                <ClaySelect
                  searchable
                  value={selectedCounsellorId}
                  onChange={(val) => setSelectedCounsellorId(String(val))}
                  options={activeCounsellorOptions}
                  placeholder="Choose an active counsellor..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Admin Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="e.g. Counsellor 2 unavailable, reassigned to Counsellor 1"
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#0A0D14] text-xs text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAssignModalItem(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assigning || !selectedCounsellorId}
                  className="px-5 py-2 rounded-xl bg-germany-red hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {assigning ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
