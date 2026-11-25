"use client";

import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { TEMP_ALLOWED_PLAN_OPTIONS, type TempPlanId } from './config';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api/backend';

interface TempAssignPlanControlProps {
  studentId: string;
  currentPlanId?: string | null;
  onAssigned: () => void;
}

export function TempAssignPlanControl({
  studentId,
  currentPlanId,
  onAssigned,
}: TempAssignPlanControlProps) {
  const normalizedCurrent: TempPlanId =
    currentPlanId === 'PLAN_1' || currentPlanId === 'PLAN_2' || currentPlanId === 'PLAN_3'
      ? currentPlanId
      : 'NONE';

  const [value, setValue] = useState<TempPlanId>(normalizedCurrent);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync if parent row reloads with a fresh planId
  React.useEffect(() => {
    setValue(normalizedCurrent);
  }, [normalizedCurrent]);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextPlanId = e.target.value as TempPlanId;
    const prevValue = value;
    setValue(nextPlanId);
    setSaving(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/temp-plans/assign-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          studentId,
          planId: nextPlanId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update plan');
      }
      onAssigned();
    } catch (err: any) {
      setValue(prevValue);
      setError(err.message || 'Could not update plan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="inline-flex items-center gap-1.5">
        <select
          value={value}
          onChange={handleChange}
          disabled={saving}
          aria-label="Assign student matching plan"
          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-germany-red disabled:opacity-60 ${
            value !== 'NONE'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
              : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700'
          }`}
        >
          {TEMP_ALLOWED_PLAN_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.id === 'NONE' ? 'No Plan' : `${opt.id.replace('_', ' ')} (${opt.shortLabel})`}
            </option>
          ))}
        </select>
        {saving && <Loader2 className="w-3.5 h-3.5 animate-spin text-germany-red shrink-0" />}
      </div>
      {error && <span className="text-[10px] font-semibold text-red-600">{error}</span>}
    </div>
  );
}

