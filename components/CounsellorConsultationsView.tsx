"use client";

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  PauseCircle,
  Phone,
  PlayCircle,
  RefreshCw,
  Search,
  Send,
  UserCheck,
  X,
} from 'lucide-react';
import { ClaySelect } from '@/components/ClaySelect';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api/backend';

interface ConsultationItem {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  intake: string | null;
  source: string;
  message: string | null;
  status: string;
  assignmentMode: string;
  reassignmentRequested: boolean;
  reassignmentReason: string | null;
  counsellorNotes: string | null;
  createdAt: string;
}

interface AvailabilityInfo {
  isAcceptingLeads: boolean;
  maxActiveLeads: number;
  unavailableReason: string;
  activeCount: number;
  newCount: number;
  completedCount: number;
}

const STATUS_OPTIONS = [
  { value: 'NEW', label: 'New' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'ARCHIVED', label: 'Archived' },
];

export function CounsellorConsultationsView() {
  const [consultations, setConsultations] = useState<ConsultationItem[]>([]);
  const [availability, setAvailability] = useState<AvailabilityInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Availability toggle state
  const [togglingAvailability, setTogglingAvailability] = useState(false);
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [pauseReason, setPauseReason] = useState('');

  // Reassignment modal state
  const [reassignTarget, setReassignTarget] = useState<ConsultationItem | null>(null);
  const [reassignReason, setReassignReason] = useState('');
  const [pauseOnReassign, setPauseOnReassign] = useState(false);
  const [reassignSubmitting, setReassignSubmitting] = useState(false);

  // Notes editing state
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/consultations/counsellor/my-requests`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to load consultation requests');
      const data = await res.json();
      setConsultations(data.consultations || []);
      setAvailability(data.availability || null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to load consultations.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return consultations.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.intake || '').toLowerCase().includes(q)
      );
    });
  }, [consultations, statusFilter, searchQuery]);

  const handleStatusUpdate = async (id: string, nextStatus: string, notes?: string) => {
    setSavingId(id);
    setFeedback(null);
    try {
      const res = await fetch(`${API_URL}/consultations/counsellor/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          status: nextStatus,
          ...(notes !== undefined ? { counsellorNotes: notes } : {}),
        }),
      });
      if (!res.ok) throw new Error('Failed to update consultation');
      setEditingNotesId(null);
      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not update status.' });
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleAvailability = async (accepting: boolean, reason?: string) => {
    setTogglingAvailability(true);
    setFeedback(null);
    try {
      const res = await fetch(`${API_URL}/consultations/counsellor/availability`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          isAcceptingLeads: accepting,
          unavailableReason: reason,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to update availability');
      setPauseModalOpen(false);
      setPauseReason('');
      setFeedback({ type: 'success', text: data.message });
      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not update availability.' });
    } finally {
      setTogglingAvailability(false);
    }
  };

  const handleSubmitReassignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassignTarget || !reassignReason.trim()) return;
    setReassignSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `${API_URL}/consultations/counsellor/${reassignTarget.id}/request-reassignment`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            reason: reassignReason.trim(),
            pauseMyQueue: pauseOnReassign,
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to request reassignment');
      setReassignTarget(null);
      setReassignReason('');
      setPauseOnReassign(false);
      setFeedback({
        type: 'success',
        text: 'Reassignment request sent to Admin. They can move it to another available counsellor.',
      });
      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to request reassignment.' });
    } finally {
      setReassignSubmitting(false);
    }
  };

  const isAccepting = availability?.isAcceptingLeads ?? true;

  return (
    <div className="space-y-6">
      {/* Header & Availability Bar */}
      <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl font-black text-germany-black dark:text-white flex items-center gap-2">
            <Phone className="w-5 h-5 text-germany-red" />
            <span>Consultation Requests (Auto Load-Balanced)</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Incoming landing page &amp; booking leads are automatically balanced by active workload. If you are not free, pause your queue or request Admin reassignment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {availability && (
            <span className="px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200">
              Active Load: {availability.activeCount} / {availability.maxActiveLeads}
            </span>
          )}

          {isAccepting ? (
            <button
              type="button"
              disabled={togglingAvailability}
              onClick={() => setPauseModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Accepting New Leads (Click to Pause)</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={togglingAvailability}
              onClick={() => handleToggleAvailability(true)}
              className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
            >
              <PauseCircle className="w-4 h-4" />
              <span>Queue Paused (Resume)</span>
            </button>
          )}

          <button
            type="button"
            onClick={loadData}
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

      {/* Filters & Search */}
      <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {['ALL', 'NEW', 'CONTACTED', 'SCHEDULED', 'COMPLETED', 'ARCHIVED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-germany-black text-white dark:bg-white dark:text-germany-black'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {st === 'ALL' ? `All (${consultations.length})` : st}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, intake..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0A0D14] text-xs font-medium text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin text-germany-red" />
            <span>Loading assigned consultations...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 space-y-1.5">
            <UserCheck className="w-7 h-7 mx-auto text-gray-300 dark:text-gray-600" />
            <p className="text-xs font-bold text-gray-500 dark:text-gray-400">
              No consultation requests match this filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-[#FAF9F6] dark:bg-[#0D111A] p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-germany-black dark:text-white truncate">
                        {item.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                        <a
                          href={`tel:${item.phone}`}
                          className="inline-flex items-center gap-1 font-semibold text-germany-black dark:text-gray-200 hover:text-germany-red"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{item.phone}</span>
                        </a>
                        {item.email && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <Mail className="w-3 h-3" />
                            <span>{item.email}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 shrink-0">
                      {item.assignmentMode === 'MANUAL_ADMIN' ? 'Admin Assigned' : 'Auto-Balanced'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {item.intake && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-germany-red dark:text-rose-300 font-semibold">
                        <Calendar className="w-3 h-3" />
                        <span>{item.intake}</span>
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 font-medium">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {item.reassignmentRequested && (
                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-[11px] font-semibold flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        Reassignment requested to Admin: &ldquo;{item.reassignmentReason}&rdquo;
                      </span>
                    </div>
                  )}

                  {/* Notes */}
                  {editingNotesId === item.id ? (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add call notes..."
                        className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111622] text-xs text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingNotesId(null)}
                          className="px-2.5 py-1 text-[11px] font-bold text-gray-500 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={savingId === item.id}
                          onClick={() => handleStatusUpdate(item.id, item.status, notesDraft)}
                          className="px-3 py-1 rounded-lg bg-germany-red text-white text-[11px] font-bold cursor-pointer"
                        >
                          Save Note
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-gray-600 dark:text-gray-400">
                      {item.counsellorNotes ? (
                        <p className="italic bg-white dark:bg-[#111622] p-2 rounded-lg border border-gray-200/70 dark:border-gray-800">
                          {item.counsellorNotes}
                        </p>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNotesId(item.id);
                          setNotesDraft(item.counsellorNotes || '');
                        }}
                        className="mt-1 text-[11px] font-bold text-germany-red hover:underline cursor-pointer"
                      >
                        {item.counsellorNotes ? 'Edit call note' : '+ Add call note'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="pt-2 border-t border-gray-200/70 dark:border-gray-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="w-36">
                    <ClaySelect
                      value={item.status}
                      disabled={savingId === item.id}
                      onChange={(val) => handleStatusUpdate(item.id, String(val))}
                      options={STATUS_OPTIONS}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`https://api.whatsapp.com/send?phone=${encodeURIComponent(
                        item.phone.replace(/[^\d]/g, ''),
                      )}&text=${encodeURIComponent(
                        `Hi ${item.name}, I'm your EuropeBridge advisor reaching out regarding your Germany consultation request.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    {!item.reassignmentRequested &&
                      ['NEW', 'CONTACTED', 'SCHEDULED'].includes(item.status) && (
                        <button
                          type="button"
                          onClick={() => {
                            setReassignTarget(item);
                            setReassignReason('');
                          }}
                          className="px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-[11px] font-bold hover:opacity-90 cursor-pointer"
                        >
                          Not Free? Reassign
                        </button>
                      )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pause Queue Modal */}
      {pauseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="my-auto w-full max-w-md max-h-[92vh] overflow-y-auto bg-white dark:bg-[#111622] rounded-3xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-germany-black dark:text-white">
                Pause Incoming Consultations
              </h3>
              <button
                onClick={() => setPauseModalOpen(false)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              While paused, new leads will automatically skip your queue and route to other free counsellors. Admin will see your reason.
            </p>
            <input
              type="text"
              value={pauseReason}
              onChange={(e) => setPauseReason(e.target.value)}
              placeholder="e.g. In student calls until 4 PM / On leave today"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#0A0D14] text-xs font-medium text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPauseModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={togglingAvailability}
                onClick={() => handleToggleAvailability(false, pauseReason)}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
              >
                {togglingAvailability ? 'Saving...' : 'Pause My Queue'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Reassignment Modal */}
      {reassignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="my-auto w-full max-w-md max-h-[92vh] overflow-y-auto bg-white dark:bg-[#111622] rounded-3xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-germany-black dark:text-white">
                Request Admin Reassignment
              </h3>
              <button
                onClick={() => setReassignTarget(null)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Flagging <strong className="text-germany-black dark:text-white">{reassignTarget.name}</strong> ({reassignTarget.phone}) for Admin to reassign to another counsellor.
            </p>
            <form onSubmit={handleSubmitReassignment} className="space-y-3">
              <textarea
                required
                rows={3}
                value={reassignReason}
                onChange={(e) => setReassignReason(e.target.value)}
                placeholder="Reason (e.g. Not free for the next 3 hours, please move to Counsellor 1)"
                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#0A0D14] text-xs text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pauseOnReassign}
                  onChange={(e) => setPauseOnReassign(e.target.checked)}
                  className="rounded border-gray-300 text-germany-red"
                />
                <span>Also pause my incoming leads until I&apos;m free</span>
              </label>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setReassignTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reassignSubmitting}
                  className="px-4 py-2 rounded-xl bg-germany-red hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{reassignSubmitting ? 'Sending...' : 'Notify Admin'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
