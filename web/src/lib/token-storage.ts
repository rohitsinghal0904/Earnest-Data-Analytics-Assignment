import type { User } from "./types";

const ACCESS = "taskapp_access_token";
const REFRESH = "taskapp_refresh_token";
const USER = "taskapp_user";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getAccessToken(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(ACCESS);
}

export function getRefreshToken(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(REFRESH);
}

export function setTokens(accessToken: string, refreshToken: string): void {
  if (!isBrowser()) return;
  localStorage.setItem(ACCESS, accessToken);
  localStorage.setItem(REFRESH, refreshToken);
}

export function setStoredUser(user: User): void {
  if (!isBrowser()) return;
  localStorage.setItem(USER, JSON.stringify(user));
}

export function readStoredUser(): User | null {
  if (!isBrowser()) return null;
  const at = localStorage.getItem(ACCESS);
  const raw = localStorage.getItem(USER);
  if (!at || !raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function clearAuthStorage(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(ACCESS);
  localStorage.removeItem(REFRESH);
  localStorage.removeItem(USER);
  window.dispatchEvent(new Event("auth:changed"));
}
