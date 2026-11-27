export type ToolKey =
  | 'german-grade'
  | 'ects-credits'
  | 'blocked-account'
  | 'cost-of-living'
  | 'net-salary'
  | 'admission-chance';

export interface SaveToolScoreInput {
  toolKey: ToolKey;
  toolName: string;
  headlineValue: string;
  headlineLabel?: string;
  summary?: string;
  payload?: Record<string, unknown>;
}

export interface SavedToolScore extends SaveToolScoreInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

const PENDING_TOOL_SCORE_KEY = 'eb_pending_tool_score';
const MAX_PENDING_AGE_MS = 24 * 60 * 60 * 1000;

function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || '/api/backend';
}

function getAuthHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function setPendingToolScore(input: SaveToolScoreInput): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      PENDING_TOOL_SCORE_KEY,
      JSON.stringify({ ...input, savedAt: Date.now() }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function getPendingToolScore(): SaveToolScoreInput | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PENDING_TOOL_SCORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.toolKey || !parsed?.headlineValue) return null;
    if (typeof parsed.savedAt === 'number' && Date.now() - parsed.savedAt > MAX_PENDING_AGE_MS) {
      localStorage.removeItem(PENDING_TOOL_SCORE_KEY);
      return null;
    }
    return {
      toolKey: parsed.toolKey,
      toolName: parsed.toolName,
      headlineValue: parsed.headlineValue,
      headlineLabel: parsed.headlineLabel,
      summary: parsed.summary,
      payload: parsed.payload,
    };
  } catch {
    return null;
  }
}

export function clearPendingToolScore(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PENDING_TOOL_SCORE_KEY);
  } catch {
    // Ignore
  }
}

export async function saveToolScore(input: SaveToolScoreInput): Promise<SavedToolScore> {
  const res = await fetch(`${getApiUrl()}/student/tool-scores`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to save score to your profile');
  }
  const data = await res.json();
  return data.score;
}

export async function fetchSavedToolScores(): Promise<SavedToolScore[]> {
  const res = await fetch(`${getApiUrl()}/student/tool-scores`, {
    credentials: 'include',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    return [];
  }
  const data = await res.json();
  return Array.isArray(data.scores) ? data.scores : [];
}

export async function deleteSavedToolScore(toolKey: string): Promise<boolean> {
  const res = await fetch(`${getApiUrl()}/student/tool-scores/${encodeURIComponent(toolKey)}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: getAuthHeaders(),
  });
  return res.ok;
}

/**
 * If a user calculated a tool score while logged out and just logged in,
 * persist it to their student profile and clear the pending localStorage entry.
 */
export async function flushPendingToolScore(): Promise<SavedToolScore | null> {
  const pending = getPendingToolScore();
  if (!pending) return null;
  try {
    const saved = await saveToolScore(pending);
    clearPendingToolScore();
    return saved;
  } catch {
    return null;
  }
}
