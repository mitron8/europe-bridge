import { useAppStore } from '@/store/useAppStore';
import { useChatNotificationStore } from '@/store/useChatNotificationStore';
import { disconnectChatSocket } from './socket';

const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || '/api/backend';

export class ApiError extends Error {
  status: number;
  retryAfter?: number;

  constructor(message: string, status: number, retryAfter?: number) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

async function parseApiError(response: Response, fallback: string): Promise<ApiError> {
  const data = await response.json().catch(() => ({}));
  let msg = data?.message;
  if (Array.isArray(msg)) {
    msg = msg.join(', ');
  }
  const retryHeader = response.headers.get('Retry-After');
  const retryAfter =
    typeof data?.retryAfter === 'number'
      ? data.retryAfter
      : retryHeader && Number.isFinite(Number(retryHeader))
        ? Number(retryHeader)
        : undefined;

  return new ApiError(msg || fallback, response.status, retryAfter);
}

export async function login(email: string, password: string) {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    credentials: 'include', // so the browser stores the cookie from response
  });

  if (!response.ok) {
    throw await parseApiError(response, 'Login failed');
  }
  const data = await response.json();
  if (data.user) {
    useAppStore.getState().setUser(data.user);
  }
  return data; // { message, user } — token is in the cookie not here
}

export async function googleAuth(idToken: string) {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
    credentials: 'include',
  });

  if (!response.ok) {
    throw await parseApiError(response, 'Google authentication failed');
  }
  const data = await response.json();
  if (data.user) {
    useAppStore.getState().setUser(data.user);
  }
  return data;
}

export type PublicOtpPurpose = 'REGISTER_VERIFICATION' | 'PASSWORD_RESET';

export async function sendPublicOtp(email: string, purpose: PublicOtpPurpose) {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim(), purpose }),
    credentials: 'include',
  });
  if (!response.ok) {
    throw await parseApiError(response, 'Failed to send verification code');
  }
  return response.json() as Promise<{
    success: boolean;
    message: string;
    expiresInSeconds: number;
    cooldownSeconds: number;
  }>;
}

export async function verifyPublicOtp(
  email: string,
  purpose: PublicOtpPurpose,
  otp: string,
) {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim(), purpose, otp: otp.trim() }),
    credentials: 'include',
  });
  if (!response.ok) {
    throw await parseApiError(response, 'Verification failed');
  }
  return response.json() as Promise<{
    success: boolean;
    message: string;
    verificationToken: string;
  }>;
}

export async function resetPasswordWithOtp(
  verificationToken: string,
  newPassword: string,
) {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/forgot-password/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ verificationToken, newPassword }),
    credentials: 'include',
  });
  if (!response.ok) {
    throw await parseApiError(response, 'Failed to reset password');
  }
  return response.json() as Promise<{ message: string }>;
}

export async function sendDashboardPasswordOtp() {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/account/password-otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  if (!response.ok) {
    throw await parseApiError(response, 'Failed to send verification code');
  }
  return response.json() as Promise<{
    success: boolean;
    message: string;
    expiresInSeconds: number;
    cooldownSeconds: number;
    email: string;
  }>;
}

export async function verifyDashboardPasswordOtp(otp: string) {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/account/password-otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ otp: otp.trim() }),
    credentials: 'include',
  });
  if (!response.ok) {
    throw await parseApiError(response, 'Verification failed');
  }
  return response.json() as Promise<{
    success: boolean;
    message: string;
    verificationToken: string;
  }>;
}

export async function sendAccountEmailOtp(newEmail: string) {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/account/email-otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ newEmail: newEmail.trim().toLowerCase() }),
    credentials: 'include',
  });
  if (!response.ok) {
    throw await parseApiError(response, 'Failed to send verification code');
  }
  return response.json() as Promise<{
    success: boolean;
    message: string;
    expiresInSeconds: number;
    cooldownSeconds: number;
  }>;
}

export async function verifyAccountEmailOtp(newEmail: string, otp: string) {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/account/email-otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      newEmail: newEmail.trim().toLowerCase(),
      otp: otp.trim(),
    }),
    credentials: 'include',
  });
  if (!response.ok) {
    throw await parseApiError(response, 'Verification failed');
  }
  return response.json() as Promise<{
    success: boolean;
    message: string;
    verificationToken: string;
  }>;
}

export async function resetDashboardPasswordWithOtp(
  verificationToken: string,
  newPassword: string,
) {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ verificationToken, newPassword }),
    credentials: 'include',
  });
  if (!response.ok) {
    throw await parseApiError(response, 'Failed to reset password');
  }
  return response.json() as Promise<{ message: string; hasPassword: boolean }>;
}

export async function signup(
  firstName: string,
  lastName: string,
  email: string,
  password: string,
  verificationToken: string,
) {
  const response = await fetch(`${NEXT_PUBLIC_API_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName, lastName, email, password, verificationToken }),
    credentials: 'include',
  });

  if (!response.ok) {
    throw await parseApiError(response, 'Signup failed');
  }
  return response.json();
}

export async function logout() {
  try {
    disconnectChatSocket();
    useChatNotificationStore.getState().reset();
  } catch {}

  try {
    useAppStore.getState().setUser(null);
  } catch {}
  
  try {
    // backend clears the cookie, we cant do it from js since its httponly
    await fetch(`${NEXT_PUBLIC_API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } catch {}
  
  window.location.href = '/login';
}
