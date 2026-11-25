/**
 * Master switch for the temporary package-request workaround.
 * Flip TEMP_HIDE_RAZORPAY_PLANS to false (or revert the temp-plan-workaround imports)
 * to immediately restore Razorpay checkout and the old plan selection cards.
 */
export const TEMP_HIDE_RAZORPAY_PLANS = true;

export type TempPlanId = 'PLAN_1' | 'PLAN_2' | 'PLAN_3' | 'NONE';

export const TEMP_ALLOWED_PLAN_OPTIONS: {
  id: TempPlanId;
  label: string;
  shortLabel: string;
}[] = [
  {
    id: 'NONE',
    label: 'No Plan',
    shortLabel: 'No Active Plan',
  },
  {
    id: 'PLAN_1',
    label: 'Plan 1 — Starter Match',
    shortLabel: '5 Show / 3 Shortlist',
  },
  {
    id: 'PLAN_2',
    label: 'Plan 2 — Standard Match',
    shortLabel: '7 Show / 5 Shortlist',
  },
  {
    id: 'PLAN_3',
    label: 'Plan 3 — Comprehensive Match',
    shortLabel: '10 Show / 7 Shortlist',
  },
];

